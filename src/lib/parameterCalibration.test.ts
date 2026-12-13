import { describe, expect, it, beforeAll } from 'vitest';

import {
  CALIBRATION_PROTOCOL,
  createCalibrationGrid,
  partitionObservations,
  runParameterCalibration,
} from './parameterCalibration';

import { runYellowstoneHindcast } from './historicalHindcast';
import { getSpeciesTraits } from './dataPipeline';

describe('Calibration protocol', () => {
  const grid = createCalibrationGrid();

  it('contains 121 candidate combinations', () => {
    expect(grid).toHaveLength(121);
  });

  it('contains no duplicate candidates', () => {
    expect(new Set(grid.map(p => JSON.stringify(p))).size).toBe(121);
  });

  it('includes the original parameters', () => {
    expect(grid).toContainEqual({
      birthMultiplier: 1,
      mortalityMultiplier: 1,
    });
  });

  it('preserves experimental bounds', () => {
    for (const candidate of grid) {
      for (const value of Object.values(candidate)) {
        expect(value).toBeGreaterThanOrEqual(0.5);
        expect(value).toBeLessThanOrEqual(1.5);
      }
    }
  });

  it('uses the chronological observation partition', () => {
    const result = runYellowstoneHindcast(42, 10);
    const split = partitionObservations(result.timeline);

    expect(split.training.map(p => p.year))
      .toEqual([2005, 2007, 2008, 2020]);

    expect(split.holdout.map(p => p.year))
      .toEqual([2022, 2024, 2025]);
  });

  it('excludes initialization and missing observations', () => {
    const split = partitionObservations(
      runYellowstoneHindcast(42, 10).timeline,
    );

    expect([...split.training, ...split.holdout]).toHaveLength(7);
  });

  it('preserves the original hindcast with neutral multipliers', () => {
    expect(runYellowstoneHindcast(42, 10)).toEqual(
      runYellowstoneHindcast(42, 10, {
        birthMultiplier: 1,
        mortalityMultiplier: 1,
      }),
    );
  });

  it('rejects invalid parameter multipliers', () => {
    for (const value of [NaN, Infinity, -1, 0.49, 1.51]) {
      expect(() => runYellowstoneHindcast(42, 10, {
        birthMultiplier: value,
        mortalityMultiplier: 1,
      })).toThrow();
    }
  });

  it('does not mutate the species database', () => {
    const before = JSON.stringify(getSpeciesTraits('Gray Wolf'));

    runYellowstoneHindcast(42, 10, {
      birthMultiplier: 1.5,
      mortalityMultiplier: 0.5,
    });

    expect(JSON.stringify(getSpeciesTraits('Gray Wolf'))).toBe(before);
  });
});

describe('Calibration experiment', () => {
  let result: ReturnType<typeof runParameterCalibration>;

  beforeAll(() => {
    result = runParameterCalibration();
  }, 60000);

  it('evaluates the entire candidate grid', () => {
    expect(result.candidatesEvaluated).toBe(121);
  });

  it('uses four training observations', () => {
    expect(result.calibratedTraining.observations).toBe(4);
  });

  it('uses three holdout observations', () => {
    expect(result.calibratedHoldout.observations).toBe(3);
  });

  it('selects the minimum training MAE', () => {
    expect(result.calibratedTraining.mae).toBeCloseTo(
      Math.min(...result.candidates.map(c => c.trainingMae)),
      10,
    );
  });

  it('does not worsen training MAE relative to the original', () => {
    expect(result.calibratedTraining.mae)
      .toBeLessThanOrEqual(result.originalTraining.mae + 1e-10);
  });

  it('reports finite holdout metrics', () => {
    expect(Number.isFinite(result.calibratedHoldout.mae)).toBe(true);
    expect(Number.isFinite(result.calibratedHoldout.rmse)).toBe(true);
  });

  it('preserves the same initialization', () => {
    expect(result.calibrated.initialPopulation)
      .toBe(result.original.initialPopulation);
  });

  it('preserves the simulation seed and ensemble size', () => {
    expect(result.calibrated.config.seed)
      .toBe(CALIBRATION_PROTOCOL.seed);

    expect(result.calibrated.config.monteCarloRuns)
      .toBe(CALIBRATION_PROTOCOL.runs);
  });

  it('reports scientific limitations', () => {
    expect(result.limitations.length).toBeGreaterThan(5);
  });

  it('reports the calibration experiment', () => {
    console.log('\n=== YELLOWSTONE PARAMETER CALIBRATION ===');

    console.log('Selected parameters:', result.selectedParameters);
    console.log('Candidates evaluated:', result.candidatesEvaluated);
    console.log('Training years:', result.trainingYears);
    console.log('Holdout years:', result.holdoutYears);

    console.table([
      { experiment: 'Original training', ...result.originalTraining },
      { experiment: 'Calibrated training', ...result.calibratedTraining },
      { experiment: 'Original holdout', ...result.originalHoldout },
      { experiment: 'Calibrated holdout', ...result.calibratedHoldout },
    ]);

    console.log('\n=== TOP 10 TRAINING CANDIDATES ===');

    console.table(result.candidates.slice(0, 10).map(candidate => ({
      ...candidate.parameters,
      mae: candidate.trainingMae,
      rmse: candidate.trainingRmse,
    })));

    console.log('\n=== HOLDOUT PREDICTIONS ===');

    console.table(
      result.calibrated.timeline
        .filter(point => result.holdoutYears.includes(point.year))
        .map(point => ({
          year: point.year,
          observed: point.observed,
          calibrated: point.predicted,
          original: result.original.timeline.find(
            original => original.year === point.year,
          )?.predicted,
          lower90: point.lower5,
          upper90: point.upper95,
        })),
    );

    expect(result.selectedParameters).toBeDefined();
  });
});
