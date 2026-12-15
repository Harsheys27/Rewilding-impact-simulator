import {
  type ValidationIssue,
  type InputValidationResult,
  isNumberInRange,
  createValidationResult,
} from './simulationValidator';

const FITNESS_FIELDS = [
  'climateResilience',
  'diseaseResistance',
  'reproductiveSuccess',
  'overall',
] as const;

export function validateGeneticFitness(
  fitness: unknown,
  path = 'geneticFitness'
): InputValidationResult {
  const issues: ValidationIssue[] = [];

  if (
    typeof fitness !== 'object' ||
    fitness === null ||
    Array.isArray(fitness)
  ) {
    issues.push({
      field: path,
      message: 'Genetic fitness must be an object.',
    });

    return createValidationResult(issues);
  }

  const values = fitness as Record<string, unknown>;

  for (const field of FITNESS_FIELDS) {
    if (!isNumberInRange(values[field], 0, 1)) {
      issues.push({
        field: `${path}.${field}`,
        message: 'Fitness must be a finite number between 0 and 1.',
      });
    }
  }

  return createValidationResult(issues);
}