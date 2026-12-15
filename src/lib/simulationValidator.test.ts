
import { describe, expect, it } from 'vitest';

import {
  SIMULATION_LIMITS,
  SimulationValidationError,
  isFiniteNumber,
  isNumberInRange,
  isIntegerInRange,
  isNonEmptyString,
  createValidationResult,
} from './simulationValidator';

describe('Finite number validation', () => {
  it.each([0, 1, -1, 1.5, 1000])(
    'accepts finite number %s',
    value => {
      expect(isFiniteNumber(value)).toBe(true);
    }
  );

  it.each([
    NaN,
    Infinity,
    -Infinity,
    '42',
    null,
    undefined,
    true,
    {},
  ])('rejects invalid number %s', value => {
    expect(isFiniteNumber(value)).toBe(false);
  });
});

describe('Numeric range validation', () => {
  it('accepts values within the range', () => {
    expect(isNumberInRange(0.5, 0, 1)).toBe(true);
  });

  it('accepts both boundaries', () => {
    expect(isNumberInRange(0, 0, 1)).toBe(true);
    expect(isNumberInRange(1, 0, 1)).toBe(true);
  });

  it('rejects values outside the range', () => {
    expect(isNumberInRange(-0.1, 0, 1)).toBe(false);
    expect(isNumberInRange(1.1, 0, 1)).toBe(false);
  });

  it('rejects non-finite values', () => {
    expect(isNumberInRange(NaN, 0, 1)).toBe(false);
    expect(isNumberInRange(Infinity, 0, 1)).toBe(false);
  });
});

describe('Integer range validation', () => {
  it('accepts valid integers', () => {
    expect(isIntegerInRange(10, 1, 500)).toBe(true);
  });

  it('rejects fractional numbers', () => {
    expect(isIntegerInRange(10.5, 1, 500)).toBe(false);
  });

  it('rejects out-of-range integers', () => {
    expect(isIntegerInRange(0, 1, 500)).toBe(false);
    expect(isIntegerInRange(501, 1, 500)).toBe(false);
  });

  it('accepts minimum and maximum seeds', () => {
    expect(
      isIntegerInRange(
        SIMULATION_LIMITS.MIN_SEED,
        0,
        0xffffffff
      )
    ).toBe(true);

    expect(
      isIntegerInRange(
        SIMULATION_LIMITS.MAX_SEED,
        0,
        0xffffffff
      )
    ).toBe(true);
  });

  it('rejects invalid seeds', () => {
    expect(
      isIntegerInRange(-1, 0, 0xffffffff)
    ).toBe(false);

    expect(
      isIntegerInRange(4294967296, 0, 0xffffffff)
    ).toBe(false);
  });
});

describe('String validation', () => {
  it('accepts non-empty strings', () => {
    expect(isNonEmptyString('Gray Wolf')).toBe(true);
  });

  it.each(['', ' ', '\n', '\t', null, undefined, 42])(
    'rejects invalid string %s',
    value => {
      expect(isNonEmptyString(value)).toBe(false);
    }
  );
});

describe('Validation results', () => {
  it('returns valid when there are no issues', () => {
    expect(createValidationResult([])).toEqual({
      valid: true,
      issues: [],
    });
  });

  it('returns invalid when issues exist', () => {
    const issues = [
      {
        field: 'population',
        message: 'Population cannot be negative.',
      },
    ];

    expect(createValidationResult(issues)).toEqual({
      valid: false,
      issues,
    });
  });

  it('copies the supplied issues array', () => {
    const issues = [
      {
        field: 'years',
        message: 'Invalid duration.',
      },
    ];

    const result = createValidationResult(issues);

    expect(result.issues).not.toBe(issues);
    expect(result.issues).toEqual(issues);
  });
});

describe('SimulationValidationError', () => {
  it('extends the standard Error class', () => {
    const error = new SimulationValidationError([]);

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('SimulationValidationError');
  });

  it('preserves validation issues', () => {
    const issues = [
      {
        field: 'population',
        message: 'Invalid population.',
      },
    ];

    const error = new SimulationValidationError(issues);

    expect(error.issues).toEqual(issues);
    expect(error.issues).not.toBe(issues);
  });

  it('combines multiple validation messages', () => {
    const error = new SimulationValidationError([
      {
        field: 'population',
        message: 'Invalid population.',
      },
      {
        field: 'years',
        message: 'Invalid duration.',
      },
    ]);

    expect(error.message).toBe(
      'population: Invalid population.; years: Invalid duration.'
    );
  });
});

describe('Simulation engineering limits', () => {
  it('prevents modification of the limits object', () => {
    expect(Object.isFrozen(SIMULATION_LIMITS)).toBe(true);
  });

  it('allows zero initial population', () => {
    expect(SIMULATION_LIMITS.MIN_POPULATION).toBe(0);
  });

  it('requires positive carrying capacity', () => {
    expect(
      SIMULATION_LIMITS.MIN_CARRYING_CAPACITY
    ).toBeGreaterThan(0);
  });
});
