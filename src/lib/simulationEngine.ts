import {
  calculatePersistence,
  calculateEcosystemStability,
} from './ecosystemMetrics';
import {
  annualEventProbability,
  climateResponse,
  isExtinct,
  quantile,
  selectRepresentativeRun,
} from './simulationModels';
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

export interface AnnualClimateForcing {
  temperatureC: number;
  precipitationRatio: number;
}

function getClimateTemp(climate: ClimateParams, year: number): number {
  return climate.baseTemp + climate.tempChangePerYear * year;
}

function simulateOneRun(
  agents: SpeciesAgent[],
  climate: ClimateParams,
  years: number,
  random: RandomGenerator,
  forcing?: readonly AnnualClimateForcing[]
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
      forcing?.[y]?.temperatureC ?? getClimateTemp(climate, y),
      'simulation temperature',
    );
    const pops: Record<string, number> = {};
    const extinctions: string[] = [];

    for (const agent of state) {
      pops[agent.species.name] = isExtinct(agent.population)
        ? 0
        : Math.round(agent.population);
      if (isExtinct(agent.population)) extinctions.push(agent.species.name);
    }

    // Legacy output field: species persistence proxy.
    const ecosystemHealth = calculatePersistence(
      Object.values(pops),
    );

    steps.push({ year: y, populations: { ...pops }, ecosystemHealth, temperature: temp, extinctions });

    // The final recorded year requires no further update.
    if (y === years) break;

    // All calculations read the same annual state.
    const snapshot = Object.freeze(
      state.map(agent => Object.freeze({ ...agent })),
    );

    const effects = calculateEcologicalEffects(snapshot);

    const annualClimate = forcing
      ? {
          ...climate,
          precipitationChange: forcing[y + 1].precipitationRatio,
        }
      : climate;

    const transitionTemperature = forcing
      ? forcing[y + 1].temperatureC
      : temp;

    const nextPopulations = snapshot.map((agent, index) => {
      if (isExtinct(agent.population)) return 0;

      const climateMod = climateResponse(agent, annualClimate, transitionTemperature);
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
        random() < annualEventProbability(climate.extremeEventFrequency)
          ? 0.85 : 1.0;

      const newPop = assertFinitePopulationValue(
        demographicPopulation * noise * extremeEvent,
        'population after ecological and stochastic effects',
      );

      return isExtinct(newPop) ? 0 : newPop;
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
  seed: number = 42,
  forcing?: readonly AnnualClimateForcing[]
): SimulationResult {

  assertValidSimulationInputs(
  agents,
  climate,
  years,
  monteCarloRuns,
  seed
);

if (forcing !== undefined) {
  if (
    !Array.isArray(forcing) ||
    forcing.length !== years + 1
  ) {
    throw new RangeError('Historical forcing must cover every recorded year.');
  }

  for (const record of forcing) {
    if (
      !record ||
      !Number.isFinite(record.temperatureC) ||
      !Number.isFinite(record.precipitationRatio) ||
      record.precipitationRatio < 0
    ) {
      throw new RangeError('Invalid historical climate forcing.');
    }
  }
}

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
    allRuns.push(simulateOneRun(agents, climate, years, random, forcing));
  }



  // Select an actual run nearest to median final abundances.
  const representativeRun = selectRepresentativeRun(
    allRuns,
    agents.map(agent => agent.species.name),
  );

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
        lower5: quantile(values, 0.05),
        upper95: quantile(values, 0.95),
        lower25: quantile(values, 0.25),
        upper75: quantile(values, 0.75),
      });
    }
  }

  // Survival probabilities
  const survivalProbabilities: Record<string, number> = {};
  for (const sp of speciesNames) {
    const survived = allRuns.filter(run => {
      const lastStep = run[run.length - 1];
      return !isExtinct(lastStep?.populations[sp] ?? 0);
    }).length;
    survivalProbabilities[sp] = survived / allRuns.length;
  }

  const lastStep = representativeRun[representativeRun.length - 1];
  const finalPopulations = lastStep?.populations ?? {};

  // Recent-window persistence and temporal stability proxy.
  const ecosystemStability = calculateEcosystemStability(
    representativeRun,
    speciesNames,
    10,
  );

  const trophicInteractions = describeEcologicalInteractions(agents);
  const recommendations = generateRecommendations(agents, survivalProbabilities, ecosystemStability, climate);


  return {
    seed,
    steps: representativeRun,
    finalPopulations,
    survivalProbabilities,
    ecosystemStability,
    recommendations,
    uncertaintyBands,
    trophicInteractions,
  };
}
