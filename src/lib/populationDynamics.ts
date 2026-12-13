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
