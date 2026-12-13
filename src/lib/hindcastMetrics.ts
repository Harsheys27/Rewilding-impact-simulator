export interface EvaluationPoint {
  observed: number;
  predicted: number;
  lower5: number;
  upper95: number;
  persistenceBaseline: number;
}

export function calculateHindcastMetrics(
  points: readonly EvaluationPoint[],
) {
  if (points.length === 0) {
    throw new RangeError('No evaluation observations.');
  }

  for (const point of points) {
    if (
      [
        point.observed,
        point.predicted,
        point.lower5,
        point.upper95,
        point.persistenceBaseline,
      ].some(
        value => !Number.isFinite(value) || value < 0,
      ) ||
      point.lower5 > point.upper95
    ) {
      throw new RangeError('Invalid evaluation point.');
    }
  }

  const n = points.length;

  const errors = points.map(
    point => point.predicted - point.observed,
  );

  const mae =
    errors.reduce((sum, error) => sum + Math.abs(error), 0) / n;

  const rmse = Math.sqrt(
    errors.reduce((sum, error) => sum + error ** 2, 0) / n,
  );

  const bias =
    errors.reduce((sum, error) => sum + error, 0) / n;

  const baselineMae =
    points.reduce(
      (sum, point) =>
        sum + Math.abs(
          point.persistenceBaseline - point.observed,
        ),
      0,
    ) / n;

  const baselineRmse = Math.sqrt(
    points.reduce(
      (sum, point) =>
        sum + (
          point.persistenceBaseline - point.observed
        ) ** 2,
      0,
    ) / n,
  );

  const covered = points.filter(
    point =>
      point.observed >= point.lower5 &&
      point.observed <= point.upper95,
  ).length;

  return {
    observations: n,
    mae,
    rmse,
    bias,
    baselineMae,
    baselineRmse,
    maeSkill: baselineMae > 0
      ? 1 - mae / baselineMae
      : null,
    intervalCoverage: covered / n,
    coveredObservations: covered,
  };
}
