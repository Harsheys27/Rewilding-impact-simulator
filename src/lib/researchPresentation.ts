import type { ResearchResult } from './researchExperiment';

export function relativeErrorChange(
  original: number,
  updated: number,
): number | null {
  if (
    !Number.isFinite(original) ||
    !Number.isFinite(updated) ||
    original <= 0 ||
    updated < 0
  ) {
    return null;
  }

  return ((updated - original) / original) * 100;
}

export function summarizeCalibration(
  calibration: ResearchResult['calibration'],
) {
  const { candidates, selectedParameters } = calibration;

  const births = candidates.map(
    candidate => candidate.parameters.birthMultiplier,
  );

  const mortalities = candidates.map(
    candidate => candidate.parameters.mortalityMultiplier,
  );

  const minimum = Math.min(
    ...candidates.map(candidate => candidate.trainingMae),
  );

  const birthBoundary =
    selectedParameters.birthMultiplier === Math.min(...births) ||
    selectedParameters.birthMultiplier === Math.max(...births);

  const mortalityBoundary =
    selectedParameters.mortalityMultiplier === Math.min(...mortalities) ||
    selectedParameters.mortalityMultiplier === Math.max(...mortalities);

  const nearOptimalCount = candidates.filter(
    candidate => candidate.trainingMae <= minimum * 1.05,
  ).length;

  return {
    trainingChange: relativeErrorChange(
      calibration.originalTraining.mae,
      calibration.calibratedTraining.mae,
    ),
    holdoutChange: relativeErrorChange(
      calibration.originalHoldout.mae,
      calibration.calibratedHoldout.mae,
    ),
    birthBoundary,
    mortalityBoundary,
    nearOptimalCount,
    candidateCount: candidates.length,
  };
}
