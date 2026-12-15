import {
  SIMULATION_LIMITS,
  type ValidationIssue,
  type InputValidationResult,
  isIntegerInRange,
  createValidationResult,
} from './simulationValidator';

export const WORKLOAD_LIMITS = Object.freeze({
  MAX_INTERACTION_CHECKS: 20_000_000,
  MAX_POPULATION_RECORDS: 2_000_000,
});

export function validateSimulationConfig(
  years: unknown,
  monteCarloRuns: unknown,
  seed: unknown,
  speciesCount: unknown
): InputValidationResult {
  const issues: ValidationIssue[] = [];

  const validYears = isIntegerInRange(
    years,
    SIMULATION_LIMITS.MIN_YEARS,
    SIMULATION_LIMITS.MAX_YEARS
  );

  const validRuns = isIntegerInRange(
    monteCarloRuns,
    SIMULATION_LIMITS.MIN_MONTE_CARLO_RUNS,
    SIMULATION_LIMITS.MAX_MONTE_CARLO_RUNS
  );

  const validSeed = isIntegerInRange(
    seed,
    SIMULATION_LIMITS.MIN_SEED,
    SIMULATION_LIMITS.MAX_SEED
  );

  const validSpeciesCount = isIntegerInRange(
    speciesCount,
    SIMULATION_LIMITS.MIN_SPECIES,
    SIMULATION_LIMITS.MAX_SPECIES
  );

  if (!validYears) {
    issues.push({
      field: 'years',
      message: `Duration must be an integer between ${SIMULATION_LIMITS.MIN_YEARS} and ${SIMULATION_LIMITS.MAX_YEARS}.`,
    });
  }

  if (!validRuns) {
    issues.push({
      field: 'monteCarloRuns',
      message: `Monte Carlo runs must be an integer between ${SIMULATION_LIMITS.MIN_MONTE_CARLO_RUNS} and ${SIMULATION_LIMITS.MAX_MONTE_CARLO_RUNS}.`,
    });
  }

  if (!validSeed) {
    issues.push({
      field: 'seed',
      message: 'Seed must be an unsigned 32-bit integer.',
    });
  }

  if (!validSpeciesCount) {
    issues.push({
      field: 'speciesCount',
      message: 'Species count is outside supported limits.',
    });
  }

  if (validYears && validRuns && validSpeciesCount) {
    const interactionChecks =
      (years + 1) *
      monteCarloRuns *
      speciesCount *
      speciesCount;

    const populationRecords =
      (years + 1) *
      monteCarloRuns *
      speciesCount;

    if (
      interactionChecks >
      WORKLOAD_LIMITS.MAX_INTERACTION_CHECKS
    ) {
      issues.push({
        field: 'workload.interactions',
        message:
          'Simulation workload is too large. Reduce species, years or Monte Carlo runs.',
      });
    }

    if (
      populationRecords >
      WORKLOAD_LIMITS.MAX_POPULATION_RECORDS
    ) {
      issues.push({
        field: 'workload.populationRecords',
        message:
          'Simulation exceeds the supported population record limit.',
      });
    }
  }

  return createValidationResult(issues);
}
