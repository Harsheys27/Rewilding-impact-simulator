import {
  runYellowstoneHindcast,
  type HindcastParameters,
} from './historicalHindcast';

import { calculateHindcastMetrics } from './hindcastMetrics';

export const CALIBRATION_PROTOCOL = Object.freeze({
  version: '0.1.0',
  trainingEndYear: 2020,
  holdoutStartYear: 2022,
  seed: 42,
  runs: 200,
  minimumMultiplier: 0.5,
  maximumMultiplier: 1.5,
  gridIntervals: 10,
});

type Hindcast = ReturnType<typeof runYellowstoneHindcast>;
type TimelinePoint = Hindcast['timeline'][number];

function hasObservation(
  point: TimelinePoint,
): point is TimelinePoint & { observed: number } {
  return point.observed !== null && !point.initialization;
}

export function partitionObservations(
  timeline: Hindcast['timeline'],
) {
  const observations = timeline.filter(hasObservation);

  return {
    training: observations.filter(
      point => point.year <= CALIBRATION_PROTOCOL.trainingEndYear,
    ),
    holdout: observations.filter(
      point => point.year >= CALIBRATION_PROTOCOL.holdoutStartYear,
    ),
  };
}

export function createCalibrationGrid(): HindcastParameters[] {
  const grid: HindcastParameters[] = [];

  for (let birth = 5; birth <= 15; birth++) {
    for (let mortality = 5; mortality <= 15; mortality++) {
      grid.push({
        birthMultiplier: birth / 10,
        mortalityMultiplier: mortality / 10,
      });
    }
  }

  return grid;
}

function distanceFromOriginal(parameters: HindcastParameters) {
  return (
    (parameters.birthMultiplier - 1) ** 2 +
    (parameters.mortalityMultiplier - 1) ** 2
  );
}

export function runParameterCalibration() {
  const protocol = CALIBRATION_PROTOCOL;

  const original = runYellowstoneHindcast(
    protocol.seed,
    protocol.runs,
  );

  const originalSplit = partitionObservations(original.timeline);

  const originalTraining = calculateHindcastMetrics(
    originalSplit.training,
  );

  const originalHoldout = calculateHindcastMetrics(
    originalSplit.holdout,
  );

  const candidates = createCalibrationGrid().map(parameters => {
    const result = runYellowstoneHindcast(
      protocol.seed,
      protocol.runs,
      parameters,
    );

    const split = partitionObservations(result.timeline);
    const metrics = calculateHindcastMetrics(split.training);

    return {
      parameters,
      trainingMae: metrics.mae,
      trainingRmse: metrics.rmse,
      distanceFromOriginal: distanceFromOriginal(parameters),
    };
  });

  candidates.sort((a, b) =>
    a.trainingMae - b.trainingMae ||
    a.distanceFromOriginal - b.distanceFromOriginal ||
    a.parameters.birthMultiplier - b.parameters.birthMultiplier ||
    a.parameters.mortalityMultiplier - b.parameters.mortalityMultiplier
  );

  const selected = candidates[0];

  const calibrated = runYellowstoneHindcast(
    protocol.seed,
    protocol.runs,
    selected.parameters,
  );

  const calibratedSplit = partitionObservations(calibrated.timeline);

  const calibratedTraining = calculateHindcastMetrics(
    calibratedSplit.training,
  );

  const calibratedHoldout = calculateHindcastMetrics(
    calibratedSplit.holdout,
  );

  return {
    protocol,
    candidatesEvaluated: candidates.length,
    candidates,
    selectedParameters: selected.parameters,
    trainingYears: originalSplit.training.map(point => point.year),
    holdoutYears: originalSplit.holdout.map(point => point.year),
    originalTraining,
    originalHoldout,
    calibratedTraining,
    calibratedHoldout,
    original,
    calibrated,
    limitations: [
      'Calibration uses only four population observations.',
      'Holdout evaluation uses only three population observations.',
      'The full historical dataset was previously examined.',
      'Search bounds are experimental rather than empirically established.',
      'Fitted multipliers are not independently estimated demographic rates.',
      'Birth and mortality parameters may be non-identifiable.',
      'Retrospective climate forcing is not a future forecast.',
      'No independent scientific validation is claimed.',
    ],
  };
}
