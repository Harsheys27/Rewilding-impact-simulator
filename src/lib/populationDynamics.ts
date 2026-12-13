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
