
/**
 * Centralized simulation input validation.
 *
 * Engineering limits protect the simulation from invalid
 * numerical inputs and excessive computational workloads.
 *
 * These limits do not constitute scientific validation.
 */

export const SIMULATION_LIMITS = Object.freeze({
  MIN_SPECIES: 1,
  MAX_SPECIES: 50,

  MIN_YEARS: 1,
  MAX_YEARS: 500,

  MIN_MONTE_CARLO_RUNS: 1,
  MAX_MONTE_CARLO_RUNS: 1000,

  MIN_POPULATION: 0,
  MAX_POPULATION: 1_000_000_000,

  MIN_CARRYING_CAPACITY: 1,
  MAX_CARRYING_CAPACITY: 1_000_000_000,

  MIN_SEED: 0,
  MAX_SEED: 0xffffffff,
});

export interface ValidationIssue {
  field: string;
  message: string;
}

export interface InputValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export class SimulationValidationError extends Error {
  readonly issues: ValidationIssue[];

  constructor(issues: ValidationIssue[]) {
    super(
      issues
        .map(issue => `${issue.field}: ${issue.message}`)
        .join('; ')
    );

    this.name = 'SimulationValidationError';
    this.issues = [...issues];
  }
}

export function isFiniteNumber(
  value: unknown
): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value)
  );
}

export function isNumberInRange(
  value: unknown,
  min: number,
  max: number
): value is number {
  return (
    isFiniteNumber(value) &&
    value >= min &&
    value <= max
  );
}

export function isIntegerInRange(
  value: unknown,
  min: number,
  max: number
): value is number {
  return (
    isNumberInRange(value, min, max) &&
    Number.isInteger(value)
  );
}

export function isNonEmptyString(
  value: unknown
): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0
  );
}

export function createValidationResult(
  issues: ValidationIssue[]
): InputValidationResult {
  return {
    valid: issues.length === 0,
    issues: [...issues],
  };
}
