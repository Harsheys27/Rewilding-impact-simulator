import { describe, expect, it } from 'vitest';

import {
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

describe('calculatePopulationRates', () => {
  it('calculates density-dependent births', () => {
    const result = calculatePopulationRates(baseline);

    expect(result.births).toBeCloseTo(45);
  });

  it('calculates proportional mortality', () => {
    const result = calculatePopulationRates(baseline);

    expect(result.deaths).toBeCloseTo(20);
  });

  it('calculates net demographic change', () => {
    const result = calculatePopulationRates(baseline);

    expect(result.netChange).toBeCloseTo(25);
  });

  it('preserves zero population', () => {
    expect(
      calculatePopulationRates({
        ...baseline,
        population: 0,
      }),
    ).toEqual({
      births: 0,
      deaths: 0,
      netChange: 0,
    });
  });

  it('supports zero birth rate', () => {
    const result = calculatePopulationRates({
      ...baseline,
      birthRate: 0,
    });

    expect(result.births).toBe(0);
    expect(result.netChange).toBe(-20);
  });

  it('supports zero death rate', () => {
    const result = calculatePopulationRates({
      ...baseline,
      deathRate: 0,
    });

    expect(result.deaths).toBe(0);
    expect(result.netChange).toBeCloseTo(45);
  });

  it('supports zero birth and death rates', () => {
    expect(
      calculatePopulationRates({
        ...baseline,
        birthRate: 0,
        deathRate: 0,
      }),
    ).toEqual({
      births: 0,
      deaths: 0,
      netChange: 0,
    });
  });

  it('reduces per-capita reproduction at higher density', () => {
    const low = calculatePopulationRates({
      ...baseline,
      population: 100,
    });

    const high = calculatePopulationRates({
      ...baseline,
      population: 800,
    });

    expect(high.births / 800)
      .toBeLessThan(low.births / 100);
  });

  it('prevents reproduction at the density scale', () => {
    const result = calculatePopulationRates({
      ...baseline,
      population: 1000,
    });

    expect(result.births).toBe(0);
    expect(result.deaths).toBe(200);
    expect(result.netChange).toBe(-200);
  });

  it('prevents negative reproduction above the density scale', () => {
    const result = calculatePopulationRates({
      ...baseline,
      population: 1500,
    });

    expect(result.births).toBe(0);
    expect(result.deaths).toBe(300);
    expect(result.netChange).toBe(-300);
  });

  it('supports equilibrium above K when mortality is zero', () => {
    const result = calculatePopulationRates({
      ...baseline,
      population: 1500,
      deathRate: 0,
    });

    expect(result.netChange).toBe(0);
  });

  it('preserves the positive demographic equilibrium', () => {
    const result = calculatePopulationRates({
      ...baseline,
      population: 600,
    });

    expect(result.netChange).toBeCloseTo(0);
  });

  it('models decline when mortality exceeds reproduction', () => {
    const result = calculatePopulationRates({
      ...baseline,
      deathRate: 0.8,
    });

    expect(result.netChange).toBeLessThan(0);
  });

  it('supports fractional population abundance', () => {
    const result = calculatePopulationRates({
      ...baseline,
      population: 0.5,
    });

    expect(result.births).toBeGreaterThan(0);
    expect(result.deaths).toBeCloseTo(0.1);
  });

  it('rejects negative population', () => {
    expect(() =>
      calculatePopulationRates({
        ...baseline,
        population: -1,
      }),
    ).toThrow(PopulationDynamicsError);
  });

  it('rejects negative birth rates', () => {
    expect(() =>
      calculatePopulationRates({
        ...baseline,
        birthRate: -0.1,
      }),
    ).toThrow(PopulationDynamicsError);
  });

  it('rejects negative death rates', () => {
    expect(() =>
      calculatePopulationRates({
        ...baseline,
        deathRate: -0.1,
      }),
    ).toThrow(PopulationDynamicsError);
  });

  it('rejects zero carrying capacity', () => {
    expect(() =>
      calculatePopulationRates({
        ...baseline,
        carryingCapacity: 0,
      }),
    ).toThrow(PopulationDynamicsError);
  });

  it('rejects nonfinite population values', () => {
    expect(() =>
      calculatePopulationRates({
        ...baseline,
        population: Infinity,
      }),
    ).toThrow(PopulationDynamicsError);
  });

  it('rejects NaN demographic rates', () => {
    expect(() =>
      calculatePopulationRates({
        ...baseline,
        birthRate: NaN,
      }),
    ).toThrow(PopulationDynamicsError);
  });

  it('detects birth-rate overflow', () => {
    expect(() =>
      calculatePopulationRates({
        ...baseline,
        population: 10,
        birthRate: Number.MAX_VALUE,
      }),
    ).toThrow(PopulationDynamicsError);
  });

  it('detects mortality overflow', () => {
    expect(() =>
      calculatePopulationRates({
        ...baseline,
        deathRate: Number.MAX_VALUE,
      }),
    ).toThrow(PopulationDynamicsError);
  });

  it('produces deterministic results', () => {
    expect(calculatePopulationRates(baseline))
      .toEqual(calculatePopulationRates(baseline));
  });

  it('does not mutate the supplied parameters', () => {
    const params = Object.freeze({ ...baseline });

    calculatePopulationRates(params);

    expect(params).toEqual(baseline);
  });
});
