import { describe, expect, it } from 'vitest';

import {
  advancePopulation,
  PopulationDynamicsError,
  type PopulationDynamicsParams,
} from './populationDynamics';

const baseline: PopulationDynamicsParams = {
  population: 100,
  birthRate: 0.5,
  deathRate: 0.2,
  carryingCapacity: 1000,
};

describe('advancePopulation', () => {
  it('advances population through one year', () => {
    expect(advancePopulation(baseline))
      .toBeGreaterThan(100);
  });

  it('preserves zero population', () => {
    expect(
      advancePopulation({
        ...baseline,
        population: 0,
      }),
    ).toBe(0);
  });

  it('preserves abundance when both rates are zero', () => {
    expect(
      advancePopulation({
        ...baseline,
        birthRate: 0,
        deathRate: 0,
      }),
    ).toBe(100);
  });

  it('matches analytical exponential mortality', () => {
    const result = advancePopulation({
      ...baseline,
      birthRate: 0,
    });

    expect(result).toBeCloseTo(
      100 * Math.exp(-0.2),
      8,
    );
  });

  it('preserves positive demographic equilibrium', () => {
    expect(
      advancePopulation({
        ...baseline,
        population: 600,
      }),
    ).toBeCloseTo(600, 8);
  });

  it('supports populations above the density scale', () => {
    const result = advancePopulation({
      ...baseline,
      population: 1500,
    });

    expect(result).toBeGreaterThan(1000);
    expect(result).toBeLessThan(1500);
  });

  it('preserves above-capacity equilibrium without mortality', () => {
    expect(
      advancePopulation({
        ...baseline,
        population: 1500,
        deathRate: 0,
      }),
    ).toBe(1500);
  });

  it('models population decline under high mortality', () => {
    const result = advancePopulation({
      ...baseline,
      deathRate: 2,
    });

    expect(result).toBeGreaterThan(0);
    expect(result).toBeLessThan(100);
  });

  it('preserves nonnegative abundance under severe mortality', () => {
    const result = advancePopulation({
      ...baseline,
      deathRate: 100,
    });

    expect(result).toBeGreaterThanOrEqual(0);
    expect(Number.isFinite(result)).toBe(true);
  });

  it('supports fractional time intervals', () => {
    const halfYear = advancePopulation(baseline, 0.5);
    const fullYear = advancePopulation(baseline, 1);

    expect(halfYear).toBeGreaterThan(100);
    expect(halfYear).toBeLessThan(fullYear);
  });

  it('supports multiple years', () => {
    const result = advancePopulation(baseline, 10);

    expect(result).toBeGreaterThan(100);
    expect(result).toBeLessThan(600);
  });

  it('approaches the theoretical equilibrium', () => {
    expect(
      advancePopulation(baseline, 100),
    ).toBeCloseTo(600, 5);
  });

  it('matches the analytical logistic solution', () => {
    const r = 0.3;
    const equilibrium = 600;
    const initial = 100;

    const expected =
      equilibrium /
      (1 + (equilibrium / initial - 1) * Math.exp(-r));

    expect(
      advancePopulation(baseline),
    ).toBeCloseTo(expected, 1);
  });

  it('is consistent across equivalent time subdivisions', () => {
    const first = advancePopulation(baseline, 0.5);

    const second = advancePopulation({
      ...baseline,
      population: first,
    }, 0.5);

    expect(second).toBeCloseTo(
      advancePopulation(baseline, 1),
      8,
    );
  });

  it('rejects zero time intervals', () => {
    expect(() =>
      advancePopulation(baseline, 0),
    ).toThrow(PopulationDynamicsError);
  });

  it('rejects negative time intervals', () => {
    expect(() =>
      advancePopulation(baseline, -1),
    ).toThrow(PopulationDynamicsError);
  });

  it('rejects infinite time intervals', () => {
    expect(() =>
      advancePopulation(baseline, Infinity),
    ).toThrow(PopulationDynamicsError);
  });

  it('rejects NaN time intervals', () => {
    expect(() =>
      advancePopulation(baseline, NaN),
    ).toThrow(PopulationDynamicsError);
  });

  it('rejects invalid population parameters', () => {
    expect(() =>
      advancePopulation({
        ...baseline,
        population: -1,
      }),
    ).toThrow(PopulationDynamicsError);
  });

  it('rejects excessive integration workloads', () => {
    expect(() =>
      advancePopulation(baseline, 1_000_000),
    ).toThrow(PopulationDynamicsError);
  });

  it('rejects extreme demographic rates safely', () => {
    expect(() =>
      advancePopulation({
        ...baseline,
        birthRate: Number.MAX_VALUE,
      }),
    ).toThrow(PopulationDynamicsError);
  });

  it('produces deterministic results', () => {
    expect(advancePopulation(baseline))
      .toBe(advancePopulation(baseline));
  });

  it('does not mutate input parameters', () => {
    const params = Object.freeze({ ...baseline });

    advancePopulation(params);

    expect(params).toEqual(baseline);
  });
});
