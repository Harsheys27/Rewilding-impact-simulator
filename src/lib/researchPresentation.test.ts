import { describe, expect, it } from 'vitest';

import {
  relativeErrorChange,
  summarizeCalibration,
} from './researchPresentation';

import { runResearchExperiment } from './researchExperiment';

describe('Relative error presentation', () => {
  it('reports improvement as a negative error change', () => {
    expect(relativeErrorChange(20, 10)).toBe(-50);
  });

  it('reports deterioration as a positive error change', () => {
    expect(relativeErrorChange(10, 20)).toBe(100);
  });

  it('reports unchanged error', () => {
    expect(relativeErrorChange(10, 10)).toBe(0);
  });

  it('handles a zero reference error', () => {
    expect(relativeErrorChange(0, 10)).toBeNull();
  });

  it('handles invalid numerical inputs', () => {
    expect(relativeErrorChange(NaN, 10)).toBeNull();
    expect(relativeErrorChange(10, Infinity)).toBeNull();
    expect(relativeErrorChange(-10, 20)).toBeNull();
    expect(relativeErrorChange(10, -20)).toBeNull();
  });
});

describe('Calibration presentation', () => {
  const calibration = runResearchExperiment().calibration;
  const summary = summarizeCalibration(calibration);

  it('reports the observed training improvement', () => {
    expect(summary.trainingChange).toBeLessThan(0);
  });

  it('reports the observed holdout deterioration', () => {
    expect(summary.holdoutChange).toBeGreaterThan(0);
  });

  it('identifies the selected birth search boundary', () => {
    expect(summary.birthBoundary).toBe(true);
  });

  it('counts near-optimal candidates from actual results', () => {
    const minimum = Math.min(
      ...calibration.candidates.map(c => c.trainingMae),
    );

    const expected = calibration.candidates.filter(
      c => c.trainingMae <= minimum * 1.05,
    ).length;

    expect(summary.nearOptimalCount).toBe(expected);
    expect(summary.nearOptimalCount).toBeGreaterThanOrEqual(1);
    expect(summary.candidateCount).toBe(121);
  });
});
