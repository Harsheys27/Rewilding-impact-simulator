import { describe, expect, it } from 'vitest';
import {
  validateSimulationConfig,
  WORKLOAD_LIMITS,
} from './simulationConfigValidator';

describe('Simulation configuration validation', () => {
  it('accepts a standard simulation', () => {
    expect(
      validateSimulationConfig(30, 50, 42, 3).valid
    ).toBe(true);
  });

  it('accepts minimum supported configuration', () => {
    expect(
      validateSimulationConfig(1, 1, 0, 1).valid
    ).toBe(true);
  });
});

describe('Simulation duration', () => {
  it.each([1, 10, 30, 100, 500])(
    'accepts duration %s',
    years => {
      expect(
        validateSimulationConfig(years, 1, 42, 1).valid
      ).toBe(true);
    }
  );

  it.each([
    0,
    -1,
    1.5,
    501,
    NaN,
    Infinity,
    null,
    undefined,
    '30',
  ])('rejects duration %s', years => {
    expect(
      validateSimulationConfig(years, 50, 42, 3).valid
    ).toBe(false);
  });
});

describe('Monte Carlo runs', () => {
  it.each([1, 10, 50, 200, 1000])(
    'accepts run count %s',
    runs => {
      expect(
        validateSimulationConfig(1, runs, 42, 1).valid
      ).toBe(true);
    }
  );

  it.each([
    0,
    -1,
    2.5,
    1001,
    NaN,
    Infinity,
    null,
    undefined,
    '50',
  ])('rejects run count %s', runs => {
    expect(
      validateSimulationConfig(30, runs, 42, 3).valid
    ).toBe(false);
  });
});

describe('Simulation seed', () => {
  it.each([0, 1, 42, 123, 4294967295])(
    'accepts seed %s',
    seed => {
      expect(
        validateSimulationConfig(30, 50, seed, 3).valid
      ).toBe(true);
    }
  );

  it.each([
    -1,
    1.5,
    4294967296,
    NaN,
    Infinity,
    null,
    undefined,
    '42',
  ])('rejects seed %s', seed => {
    expect(
      validateSimulationConfig(30, 50, seed, 3).valid
    ).toBe(false);
  });
});

describe('Species count', () => {
  it.each([1, 3, 10, 25, 50])(
    'accepts species count %s',
    count => {
      expect(
        validateSimulationConfig(1, 1, 42, count).valid
      ).toBe(true);
    }
  );

  it.each([
    0,
    -1,
    1.5,
    51,
    NaN,
    Infinity,
    null,
    undefined,
    '3',
  ])('rejects species count %s', count => {
    expect(
      validateSimulationConfig(30, 50, 42, count).valid
    ).toBe(false);
  });
});

describe('Computational workload protection', () => {
  it('accepts a typical simulation workload', () => {
    expect(
      validateSimulationConfig(100, 200, 42, 10).valid
    ).toBe(true);
  });

  it('rejects excessive interaction checks', () => {
    const result = validateSimulationConfig(
      500,
      1000,
      42,
      50
    );

    expect(result.valid).toBe(false);

    expect(result.issues).toContainEqual({
      field: 'workload.interactions',
      message: expect.any(String),
    });
  });

  it('rejects excessive population records', () => {
    const result = validateSimulationConfig(
      500,
      1000,
      42,
      5
    );

    expect(result.valid).toBe(false);

    expect(result.issues).toContainEqual({
      field: 'workload.populationRecords',
      message: expect.any(String),
    });
  });

  it('accepts the exact interaction limit', () => {
    expect(
      validateSimulationConfig(199, 40, 42, 50).valid
    ).toBe(true);
  });

  it('rejects workloads above the interaction limit', () => {
    const result = validateSimulationConfig(
      199,
      41,
      42,
      50
    );

    expect(result.valid).toBe(false);
  });

  it('accepts the exact population record limit', () => {
    expect(
      validateSimulationConfig(499, 1000, 42, 4).valid
    ).toBe(true);
  });

  it('rejects workloads above the population record limit', () => {
    expect(
      validateSimulationConfig(500, 1000, 42, 4).valid
    ).toBe(false);
  });

  it('keeps workload limits immutable', () => {
    expect(Object.isFrozen(WORKLOAD_LIMITS))
      .toBe(true);
  });
});

describe('Validation behaviour', () => {
  it('collects multiple configuration errors', () => {
    const result = validateSimulationConfig(
      -1,
      0,
      -42,
      0
    );

    expect(result.valid).toBe(false);
    expect(result.issues).toHaveLength(4);
  });

  it('returns structured field errors', () => {
    const result = validateSimulationConfig(
      -1,
      50,
      42,
      3
    );

    expect(result.issues).toContainEqual({
      field: 'years',
      message: expect.any(String),
    });
  });

  it('avoids workload calculations for invalid dimensions', () => {
    const result = validateSimulationConfig(
      Infinity,
      1000,
      42,
      50
    );

    expect(result.issues).toHaveLength(1);
    expect(result.issues[0].field).toBe('years');
  });
});