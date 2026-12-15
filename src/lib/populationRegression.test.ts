import { describe, expect, it } from 'vitest';

import {
  advancePopulation,
  calculatePopulationRates,
  PopulationDynamicsError,
  type PopulationDynamicsParams,
} from './populationDynamics';

const baseline: PopulationDynamicsParams = {
  population: 100,
  birthRate: 0.5,
  deathRate: 0.2,
  carryingCapacity: 1000,
};

function analyticalPopulation(
  params: PopulationDynamicsParams,
  time: number,
): number {
  const {
    population: n,
    birthRate: b,
    deathRate: d,
    carryingCapacity: k,
  } = params;

  const r = b - d;

  if (n === 0) return 0;

  if (r === 0) {
    return n / (1 + b * n * time / k);
  }

  return (
    n * Math.exp(r * time) /
    (1 + (b * n / (k * r)) * Math.expm1(r * time))
  );
}

describe('Analytical population regression', () => {
  it.each([1, 5, 10, 20, 50])(
    'matches analytical growth after %i years',
    (years) => {
      const expected = analyticalPopulation(baseline, years);
      const actual = advancePopulation(baseline, years);

      const relativeError =
        Math.abs(actual - expected) / expected;

      expect(relativeError).toBeLessThan(0.001);
    },
  );

  it.each([1, 5, 10, 20])(
    'matches analytical decline after %i years',
    (years) => {
      const params = {
        ...baseline,
        birthRate: 0.2,
        deathRate: 0.5,
      };

      const expected = analyticalPopulation(params, years);
      const actual = advancePopulation(params, years);

      expect(
        Math.abs(actual - expected) / expected,
      ).toBeLessThan(0.001);
    },
  );

  it.each([1, 5, 10, 20])(
    'matches equal-rate analytical solution after %i years',
    (years) => {
      const params = {
        ...baseline,
        birthRate: 0.5,
        deathRate: 0.5,
      };

      const expected = analyticalPopulation(params, years);
      const actual = advancePopulation(params, years);

      expect(
        Math.abs(actual - expected) / expected,
      ).toBeLessThan(0.001);
    },
  );

  it('improves accuracy with smaller integration intervals', () => {
    const expected = analyticalPopulation(baseline, 1);
    const coarse = advancePopulation(baseline, 1);

    let refined = baseline.population;

    for (let i = 0; i < 100; i++) {
      refined = advancePopulation({
        ...baseline,
        population: refined,
      }, 0.01);
    }

    expect(Math.abs(refined - expected))
      .toBeLessThan(Math.abs(coarse - expected));
  });
});

describe('Long-term population stability', () => {
  it.each([1, 50, 100, 300, 500])(
    'converges from below equilibrium: %i',
    (population) => {
      const result = advancePopulation({
        ...baseline,
        population,
      }, 200);

      expect(result).toBeCloseTo(600, 4);
    },
  );

  it.each([700, 900, 1000, 1500, 5000])(
    'converges from above equilibrium: %i',
    (population) => {
      const result = advancePopulation({
        ...baseline,
        population,
      }, 200);

      expect(result).toBeCloseTo(600, 4);
    },
  );

  it('does not create populations from zero abundance', () => {
    expect(
      advancePopulation({
        ...baseline,
        population: 0,
      }, 500),
    ).toBe(0);
  });

  it('preserves equilibrium across repeated updates', () => {
    let population = 600;

    for (let year = 0; year < 500; year++) {
      population = advancePopulation({
        ...baseline,
        population,
      });
    }

    expect(population).toBeCloseTo(600, 8);
  });

  it('approaches K when mortality is absent', () => {
    const result = advancePopulation({
      ...baseline,
      deathRate: 0,
    }, 100);

    expect(result).toBeCloseTo(1000, 5);
  });
});

describe('Population numerical boundaries', () => {
  it.each([1e-12, 1e-6, 1, 1e6, 1e9])(
    'supports finite population scale %s',
    (population) => {
      const result = advancePopulation({
        ...baseline,
        population,
      });

      expect(Number.isFinite(result)).toBe(true);
      expect(result).toBeGreaterThanOrEqual(0);
    },
  );

  it('handles very small density scales', () => {
    const result = advancePopulation({
      ...baseline,
      carryingCapacity: 1e-12,
    });

    expect(result).toBeCloseTo(
      100 * Math.exp(-0.2),
      8,
    );
  });

  it('handles very large density scales', () => {
    const result = advancePopulation({
      ...baseline,
      carryingCapacity: 1e15,
    });

    expect(result).toBeCloseTo(
      100 * Math.exp(0.3),
      8,
    );
  });

  it('handles extremely small time intervals', () => {
    expect(
      advancePopulation(baseline, 1e-12),
    ).toBeCloseTo(100, 8);
  });

  it('rejects overflowing integration workloads', () => {
    expect(() =>
      advancePopulation({
        ...baseline,
        birthRate: Number.MAX_VALUE,
      }, Number.MAX_VALUE),
    ).toThrow(PopulationDynamicsError);
  });

  it('supports near-maximum representable population', () => {
    expect(() =>
      advancePopulation({
        population: Number.MAX_VALUE * 0.99,
        birthRate: 1,
        deathRate: 0,
        carryingCapacity: Number.MAX_VALUE,
      }, 1),
    ).not.toThrow();
  });

  it('prevents reproduction overflow above K', () => {
    const result = calculatePopulationRates({
      population: 1000,
      birthRate: Number.MAX_VALUE,
      deathRate: 0.2,
      carryingCapacity: 100,
    });

    expect(result.births).toBe(0);
    expect(result.deaths).toBe(200);
  });
});

describe('Population parameter combinations', () => {
  const populations = [0, 1, 100, 1000, 5000];
  const birthRates = [0, 0.1, 0.5, 1, 5];
  const deathRates = [0, 0.1, 0.5, 1, 5];
  const capacities = [10, 100, 1000, 10000];

  it('preserves finite nonnegative abundance across 500 combinations', () => {
    let combinations = 0;

    for (const population of populations) {
      for (const birthRate of birthRates) {
        for (const deathRate of deathRates) {
          for (const carryingCapacity of capacities) {
            const result = advancePopulation({
              population,
              birthRate,
              deathRate,
              carryingCapacity,
            });

            expect(Number.isFinite(result)).toBe(true);
            expect(result).toBeGreaterThanOrEqual(0);

            combinations++;
          }
        }
      }
    }

    expect(combinations).toBe(500);
  });

  it('preserves deterministic results over 100 years', () => {
    expect(advancePopulation(baseline, 100))
      .toBe(advancePopulation(baseline, 100));
  });
});
