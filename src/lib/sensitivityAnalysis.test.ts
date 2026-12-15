import { describe, expect, it } from 'vitest';

import {
  runSensitivityAnalysis,
  SENSITIVITY_LEVELS,
} from './sensitivityAnalysis';

describe('Demographic sensitivity analysis', () => {
  const result = runSensitivityAnalysis(42, 20);

  it('evaluates ten controlled experiments', () => {
    expect(result.experiments).toHaveLength(10);
  });

  it('evaluates both demographic parameters', () => {
    expect(result.summaries).toHaveLength(2);
  });

  it('uses the declared sensitivity levels', () => {
    for (const summary of result.summaries) {
      const levels = result.experiments
        .filter(p => p.parameter === summary.parameter)
        .map(p => p.multiplier);

      expect(levels).toEqual([...SENSITIVITY_LEVELS]);
    }
  });

  it('preserves the original baseline at multiplier one', () => {
    const controls = result.experiments.filter(
      p => p.multiplier === 1,
    );

    expect(controls).toHaveLength(2);

    for (const point of controls) {
      expect(point.finalPopulation).toBeCloseTo(
        result.baselinePopulation,
        10,
      );

      expect(point.absoluteChange).toBeCloseTo(0, 10);
    }
  });

  it('produces finite nonnegative populations', () => {
    for (const point of result.experiments) {
      expect(Number.isFinite(point.finalPopulation)).toBe(true);
      expect(point.finalPopulation).toBeGreaterThanOrEqual(0);
    }
  });

  it('preserves ordered uncertainty intervals', () => {
    for (const point of result.experiments) {
      expect(point.lower90).toBeGreaterThanOrEqual(0);
      expect(point.upper90).toBeGreaterThanOrEqual(
        point.lower90,
      );
    }
  });

  it('calculates absolute population changes correctly', () => {
    for (const point of result.experiments) {
      expect(point.absoluteChange).toBeCloseTo(
        point.finalPopulation - result.baselinePopulation,
        10,
      );
    }
  });

  it('calculates percentage changes correctly', () => {
    for (const point of result.experiments) {
      expect(point.percentageChange).toBeCloseTo(
        point.absoluteChange /
          result.baselinePopulation * 100,
        10,
      );
    }
  });

  it('calculates nonnegative training errors', () => {
    for (const point of result.experiments) {
      expect(Number.isFinite(point.trainingMae)).toBe(true);
      expect(point.trainingMae).toBeGreaterThanOrEqual(0);
    }
  });

  it('calculates parameter ranges correctly', () => {
    for (const summary of result.summaries) {
      expect(summary.populationRange).toBeCloseTo(
        summary.maximum - summary.minimum,
        10,
      );

      expect(summary.populationRange).toBeGreaterThanOrEqual(0);
    }
  });

  it('is reproducible with identical settings', () => {
    expect(runSensitivityAnalysis(42, 20)).toEqual(result);
  });

  it('retains scientific limitations', () => {
    expect(result.limitations.length).toBeGreaterThan(0);
  });
});
