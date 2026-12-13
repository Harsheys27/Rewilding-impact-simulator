import { isFiniteNumber } from './simulationValidator';

/**
 * Parameters for deterministic population dynamics.
 * Demographic rates are expressed per year.
 */
export interface PopulationDynamicsParams {
  population: number;
  birthRate: number;
  deathRate: number;
  carryingCapacity: number;
}

/**
 * Instantaneous demographic changes.
 * All rates are expressed in individuals per year.
 */
export interface PopulationRates {
  births: number;
  deaths: number;
  netChange: number;
}

/**
 * Error raised when population dynamics cannot
 * be evaluated safely.
 */
export class PopulationDynamicsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PopulationDynamicsError';
  }
}

/**
 * Validate standalone population dynamics parameters.
 */
export function validatePopulationDynamicsParams(
  params: PopulationDynamicsParams,
): void {
  if (
    typeof params !== 'object' ||
    params === null ||
    Array.isArray(params)
  ) {
    throw new PopulationDynamicsError(
      'Population dynamics parameters must be an object.',
    );
  }

  const {
    population,
    birthRate,
    deathRate,
    carryingCapacity,
  } = params;

  if (!isFiniteNumber(population) || population < 0) {
    throw new PopulationDynamicsError(
      'Population must be finite and nonnegative.',
    );
  }

  if (!isFiniteNumber(birthRate) || birthRate < 0) {
    throw new PopulationDynamicsError(
      'Birth rate must be finite and nonnegative.',
    );
  }

  if (!isFiniteNumber(deathRate) || deathRate < 0) {
    throw new PopulationDynamicsError(
      'Death rate must be finite and nonnegative.',
    );
  }

  if (
    !isFiniteNumber(carryingCapacity) ||
    carryingCapacity <= 0
  ) {
    throw new PopulationDynamicsError(
      'Carrying capacity must be finite and positive.',
    );
  }
}

/**
 * Validate a numerical integration interval.
 */
export function validateTimeStep(
  timeStep: number,
): void {
  if (!isFiniteNumber(timeStep) || timeStep <= 0) {
    throw new PopulationDynamicsError(
      'Time step must be finite and positive.',
    );
  }
}

/**
 * Reject numerical overflow and invalid results.
 */
export function assertFinitePopulationValue(
  value: number,
  field: string,
): number {
  if (!isFiniteNumber(value)) {
    throw new PopulationDynamicsError(
      `Numerical overflow or invalid value in ${field}.`,
    );
  }

  return value;
}

/**
 * Calculate instantaneous density-dependent demographic rates.
 *
 * Births = b * N * max(0, 1 - N/K)
 * Deaths = d * N
 * Net change = Births - Deaths
 *
 * Outputs are expressed in individuals per year.
 */
export function calculatePopulationRates(
  params: PopulationDynamicsParams,
): PopulationRates {
  validatePopulationDynamicsParams(params);

  const {
    population,
    birthRate,
    deathRate,
    carryingCapacity,
  } = params;

  if (population === 0) {
    return {
      births: 0,
      deaths: 0,
      netChange: 0,
    };
  }

  const densityModifier =
    population >= carryingCapacity
      ? 0
      : 1 - population / carryingCapacity;

  const births = assertFinitePopulationValue(
    (birthRate * densityModifier) * population,
    'births',
  );

  const deaths = assertFinitePopulationValue(
    deathRate * population,
    'deaths',
  );

  const netChange = assertFinitePopulationValue(
    births - deaths,
    'net population change',
  );

  return {
    births,
    deaths,
    netChange,
  };
}

/**
 * Numerical integration limits.
 * These are provisional computational safeguards,
 * not biological parameter limits.
 */
export const POPULATION_INTEGRATION_LIMITS = Object.freeze({
  MAX_STEP_YEARS: 0.1,
  MAX_RATE_STEP: 0.1,
  MAX_SUBSTEPS: 10_000,
});

/**
 * Calculate the instantaneous per-capita growth rate.
 */
function calculatePerCapitaGrowth(
  population: number,
  birthRate: number,
  deathRate: number,
  carryingCapacity: number,
): number {
  const densityModifier =
    population >= carryingCapacity
      ? 0
      : 1 - population / carryingCapacity;

  return assertFinitePopulationValue(
    birthRate * densityModifier - deathRate,
    'per-capita growth rate',
  );
}

/**
 * Advance a deterministic population through time
 * using exponential midpoint integration.
 *
 * Population abundance remains nonnegative.
 * No arbitrary carrying-capacity cap is applied.
 */
export function advancePopulation(
  params: PopulationDynamicsParams,
  timeStep: number = 1,
): number {
  validatePopulationDynamicsParams(params);
  validateTimeStep(timeStep);

  const {
    population,
    birthRate,
    deathRate,
    carryingCapacity,
  } = params;

  if (population === 0) {
    return 0;
  }

  if (birthRate === 0 && deathRate === 0) {
    return population;
  }

  const maximumRate = Math.max(birthRate, deathRate);

  const timeBasedSteps =
    timeStep / POPULATION_INTEGRATION_LIMITS.MAX_STEP_YEARS;

  const rateBasedSteps =
    (maximumRate * timeStep) /
    POPULATION_INTEGRATION_LIMITS.MAX_RATE_STEP;

  const substeps = Math.max(
    1,
    Math.ceil(timeBasedSteps),
    Math.ceil(rateBasedSteps),
  );

  if (
    !Number.isFinite(substeps) ||
    substeps > POPULATION_INTEGRATION_LIMITS.MAX_SUBSTEPS
  ) {
    throw new PopulationDynamicsError(
      'Population integration exceeds the supported numerical workload.',
    );
  }

  const dt = timeStep / substeps;

  if (!Number.isFinite(dt) || dt <= 0) {
    throw new PopulationDynamicsError(
      'Invalid numerical integration interval.',
    );
  }

  let currentPopulation = population;

  for (let step = 0; step < substeps; step++) {
    const initialGrowth = calculatePerCapitaGrowth(
      currentPopulation,
      birthRate,
      deathRate,
      carryingCapacity,
    );

    const midpointPopulation = assertFinitePopulationValue(
      currentPopulation * Math.exp(initialGrowth * dt / 2),
      'midpoint population',
    );

    const midpointGrowth = calculatePerCapitaGrowth(
      midpointPopulation,
      birthRate,
      deathRate,
      carryingCapacity,
    );

    currentPopulation = assertFinitePopulationValue(
      currentPopulation * Math.exp(midpointGrowth * dt),
      'integrated population',
    );
  }

  return currentPopulation;
}
