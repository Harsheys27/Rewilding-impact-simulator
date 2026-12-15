import {
  type ValidationIssue,
  type InputValidationResult,
  isFiniteNumber,
  createValidationResult,
} from './simulationValidator';

const VALID_CLIMATE_SCENARIOS = [
  'current',
  'rcp45',
  'rcp85',
];

export function validateClimate(
  climate: unknown,
  path = 'climate'
): InputValidationResult {
  const issues: ValidationIssue[] = [];

  const addIssue = (
    field: string,
    message: string
  ) => {
    issues.push({
      field: `${path}.${field}`,
      message,
    });
  };

  if (
    typeof climate !== 'object' ||
    climate === null ||
    Array.isArray(climate)
  ) {
    issues.push({
      field: path,
      message: 'Climate parameters must be an object.',
    });

    return createValidationResult(issues);
  }

  const values = climate as Record<string, unknown>;

  if (
    typeof values.scenario !== 'string' ||
    !VALID_CLIMATE_SCENARIOS.includes(values.scenario)
  ) {
    addIssue(
      'scenario',
      'Unsupported climate scenario.'
    );
  }

  if (!isFiniteNumber(values.baseTemp)) {
    addIssue(
      'baseTemp',
      'Base temperature must be finite.'
    );
  }

  if (!isFiniteNumber(values.tempChangePerYear)) {
    addIssue(
      'tempChangePerYear',
      'Annual temperature change must be finite.'
    );
  }

  if (
    !isFiniteNumber(values.precipitationChange) ||
    values.precipitationChange < 0
  ) {
    addIssue(
      'precipitationChange',
      'Precipitation multiplier must be finite and nonnegative.'
    );
  }

  if (
    !isFiniteNumber(values.extremeEventFrequency) ||
    values.extremeEventFrequency < 0
  ) {
    addIssue(
      'extremeEventFrequency',
      'Extreme event frequency must be finite and nonnegative.'
    );
  }

  return createValidationResult(issues);
}