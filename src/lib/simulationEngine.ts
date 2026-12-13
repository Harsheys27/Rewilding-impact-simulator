import { assertValidSimulationInputs } from './simulationInputValidator';
import { createSeededRandom, type RandomGenerator } from './random';
import type { SpeciesAgent, ClimateParams, SimulationStep, SimulationResult, UncertaintyBand } from './types';
import {
  calculateEcologicalEffects,
  describeEcologicalInteractions,
  ECOLOGICAL_PARAMETERS,
} from './ecologicalInteractions';
import { generateRecommendations } from './recommendationEngine';
import {
  advancePopulation,
  assertFinitePopulationValue,
  POPULATION_INTEGRATION_LIMITS,
  PopulationDynamicsError,
} from './populationDynamics';

function getClimateTemp(climate: ClimateParams, year: number): number {
  return climate.baseTemp + climate.tempChangePerYear * year;
}

function climateSurvivalModifier(agent: SpeciesAgent, temp: number): number {
  const diff = Math.abs(temp - agent.species.climateOptimalTemp);
  const tolerance = agent.species.climateTolerance * (0.5 + 0.5 * agent.geneticFitness.climateResilience);
  if (diff <= tolerance * 0.5) return 1.0;
  if (diff >= tolerance) return 0.3;
  return 1.0 - 0.7 * ((diff - tolerance * 0.5) / (tolerance * 0.5));
}

function simulateOneRun(
  agents: SpeciesAgent[],
  climate: ClimateParams,
  years: number,
  random: RandomGenerator
): SimulationStep[] {
  // Deep clone agents
  const state = agents.map(a => ({
    ...a,
    population: a.population,
    species: { ...a.species },
    geneticFitness: { ...a.geneticFitness },
    interactionCoefficients: { ...a.interactionCoefficients },
  }));

  const steps: SimulationStep[] = [];

  for (let y = 0; y <= years; y++) {
    const temp = assertFinitePopulationValue(
      getClimateTemp(climate, y),
      'simulation temperature',
    );
    const pops: Record<string, number> = {};
    const extinctions: string[] = [];

    for (const agent of state) {
      pops[agent.species.name] = Math.round(agent.population);
      if (agent.population < 1) extinctions.push(agent.species.name);
    }

    // Ecosystem health: diversity + stability
    const totalPop = assertFinitePopulationValue(
      Object.values(pops).reduce((a, b) => a + b, 0),
      'total ecosystem population',
    );
    const speciesAlive = state.filter(a => a.population >= 1).length;
    const diversity = speciesAlive / state.length;
    const popBalance = totalPop > 0
      ? 1 - (Math.max(...Object.values(pops)) - Math.min(...Object.values(pops))) / (totalPop + 1)
      : 0;
    const ecosystemHealth = Math.max(0, Math.min(1, diversity * 0.6 + popBalance * 0.4));

    steps.push({ year: y, populations: { ...pops }, ecosystemHealth, temperature: temp, extinctions });

    // The final recorded year requires no further update.
    if (y === years) break;

    // All calculations read the same annual state.
    const snapshot = Object.freeze(
      state.map(agent => Object.freeze({ ...agent })),
    );

    const effects = calculateEcologicalEffects(snapshot);

    const nextPopulations = snapshot.map((agent, index) => {
      if (agent.population < 1) return 0;

      const climateMod = climateSurvivalModifier(agent, temp);
      const effect = effects[index];

      const effectiveBirthRate =
        agent.species.birthRate *
        agent.geneticFitness.reproductiveSuccess *
        climateMod *
        effect.birthMultiplier;

      const effectiveDeathRate =
        agent.species.deathRate *
        (1 - agent.geneticFitness.diseaseResistance * 0.3) +
        effect.additionalMortality;

      const demographicPopulation = advancePopulation({
        population: agent.population,
        birthRate: effectiveBirthRate,
        deathRate: effectiveDeathRate,
        carryingCapacity: agent.species.carryingCapacity,
      }, 1);

      const noise = 1 + (random() - 0.5) * 0.15;

      const extremeEvent =
        random() < climate.extremeEventFrequency / 100
          ? 0.85 : 1.0;

      const newPop = assertFinitePopulationValue(
        demographicPopulation * noise * extremeEvent,
        'population after ecological and stochastic effects',
      );

      return newPop < 20 && newPop > 0
        ? newPop * 0.95
        : newPop;
    });

    // Commit every population only after all calculations.
    state.forEach((agent, index) => {
      agent.population = nextPopulations[index];
    });
  }

  return steps;
}

export function runSimulation(
  agents: SpeciesAgent[],
  climate: ClimateParams,
  years: number,
  monteCarloRuns: number,
  seed: number = 42
): SimulationResult {

  assertValidSimulationInputs(
  agents,
  climate,
  years,
  monteCarloRuns,
  seed
);

agents = agents
  .map(agent => ({
    ...agent,
    interactionCoefficients: {},
  }))
  .sort((a, b) =>
    a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
  );

const random = createSeededRandom(seed);



  // Conservative upper bound on demographic integration work.
  // Include upper bounds on ecological rate modifiers.
  const estimatedSubstepsPerYear = agents.reduce((total, agent) => {
    const maximumRate = Math.max(
      agent.species.birthRate *
        (1 + ECOLOGICAL_PARAMETERS.MAX_PREDATOR_BIRTH_BENEFIT),
      agent.species.deathRate +
        ECOLOGICAL_PARAMETERS.MAX_PREDATION_MORTALITY +
        ECOLOGICAL_PARAMETERS.MAX_COMPETITION_MORTALITY,
    );

    const substeps = Math.max(
      1,
      Math.ceil(1 / POPULATION_INTEGRATION_LIMITS.MAX_STEP_YEARS),
      Math.ceil(
        maximumRate / POPULATION_INTEGRATION_LIMITS.MAX_RATE_STEP,
      ),
    );

    if (
      !Number.isFinite(substeps) ||
      substeps > POPULATION_INTEGRATION_LIMITS.MAX_SUBSTEPS
    ) {
      throw new PopulationDynamicsError(
        'Demographic rates exceed supported integration limits.',
      );
    }

    return total + substeps;
  }, 0);

  const estimatedIntegrationWork =
    estimatedSubstepsPerYear * years * monteCarloRuns;

  // Provisional computational budget, pending benchmarking.
  if (estimatedIntegrationWork > 20_000_000) {
    throw new PopulationDynamicsError(
      'Population integration workload is too large. Reduce years, species or Monte Carlo runs.',
    );
  }

  const allRuns: SimulationStep[][] = [];

  for (let i = 0; i < monteCarloRuns; i++) {
    allRuns.push(simulateOneRun(agents, climate, years, random));
  }



  // Aggregate: median run
  const medianRun = allRuns[Math.floor(allRuns.length / 2)];

  // Compute uncertainty bands
  const speciesNames = agents.map(a => a.species.name);
  const uncertaintyBands: UncertaintyBand[] = [];

  for (let y = 0; y <= years; y++) {
    for (const sp of speciesNames) {
      const values = allRuns.map(run => run[y]?.populations[sp] ?? 0).sort((a, b) => a - b);
      const n = values.length;
      uncertaintyBands.push({
        year: y,
        species: sp,
        mean: assertFinitePopulationValue(
          values.reduce((a, b) => a + b / n, 0),
          'mean population',
        ),
        lower5: values[Math.floor(n * 0.05)] ?? 0,
        upper95: values[Math.floor(n * 0.95)] ?? 0,
        lower25: values[Math.floor(n * 0.25)] ?? 0,
        upper75: values[Math.floor(n * 0.75)] ?? 0,
      });
    }
  }

  // Survival probabilities
  const survivalProbabilities: Record<string, number> = {};
  for (const sp of speciesNames) {
    const survived = allRuns.filter(run => {
      const lastStep = run[run.length - 1];
      return (lastStep?.populations[sp] ?? 0) > 10;
    }).length;
    survivalProbabilities[sp] = survived / allRuns.length;
  }

  const lastStep = medianRun[medianRun.length - 1];
  const finalPopulations = lastStep?.populations ?? {};

  // Ecosystem stability: average health over last 10 years
  const last10 = medianRun.slice(-10);
  const ecosystemStability = last10.reduce((a, s) => a + s.ecosystemHealth, 0) / last10.length;

  const trophicInteractions = describeEcologicalInteractions(agents);
  const recommendations = generateRecommendations(agents, survivalProbabilities, ecosystemStability, climate);


  return {
    seed,
    steps: medianRun,
    finalPopulations,
    survivalProbabilities,
    ecosystemStability,
    recommendations,
    uncertaintyBands,
    trophicInteractions,
  };
}
