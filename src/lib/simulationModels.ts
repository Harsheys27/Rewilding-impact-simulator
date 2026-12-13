import type {
  ClimateParams,
  SpeciesAgent,
  SimulationStep,
} from './types';

export function annualEventProbability(
  eventsPerDecade: number,
): number {
  return -Math.expm1(-eventsPerDecade / 10);
}

export function climateResponse(
  agent: SpeciesAgent,
  climate: ClimateParams,
  temperature: number,
): number {
  const tolerance =
    agent.species.climateTolerance *
    (0.5 + 0.5 * agent.geneticFitness.climateResilience);

  const deviation =
    Math.abs(temperature - agent.species.climateOptimalTemp);

  const thermalResponse =
    Math.exp(-0.5 * Math.pow(deviation / tolerance, 2));

  const precipitation = climate.precipitationChange;

  const precipitationResponse = precipitation === 0
    ? 0
    : Math.exp(
        -0.5 * Math.pow(Math.log(precipitation) / 0.5, 2),
      );

  return thermalResponse * precipitationResponse;
}

export function isExtinct(population: number): boolean {
  return population < 1;
}

export function quantile(
  values: readonly number[],
  probability: number,
): number {
  if (
    values.length === 0 ||
    values.some(value => !Number.isFinite(value)) ||
    !Number.isFinite(probability) ||
    probability < 0 ||
    probability > 1
  ) {
    throw new RangeError('Invalid quantile inputs.');
  }

  const sorted = [...values].sort((a, b) => a - b);

  const index = (sorted.length - 1) * probability;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const weight = index - lower;

  return sorted[lower] * (1 - weight) +
    sorted[upper] * weight;
}

export function selectRepresentativeRun(
  runs: readonly SimulationStep[][],
  speciesNames: readonly string[],
): SimulationStep[] {
  if (runs.length === 0) {
    throw new RangeError('No simulation runs available.');
  }

  const medians = speciesNames.map(name =>
    quantile(
      runs.map(run =>
        run[run.length - 1].populations[name] ?? 0,
      ),
      0.5,
    ),
  );

  let bestIndex = 0;
  let bestScore = Infinity;

  runs.forEach((run, index) => {
    const finalStep = run[run.length - 1];

    const score = speciesNames.reduce((total, name, i) => {
      const population = finalStep.populations[name] ?? 0;

      const distance =
        Math.log1p(population) - Math.log1p(medians[i]);

      return total + distance * distance;
    }, 0);

    if (score < bestScore) {
      bestScore = score;
      bestIndex = index;
    }
  });

  return runs[bestIndex];
}
