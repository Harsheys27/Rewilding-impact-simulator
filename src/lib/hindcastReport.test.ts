import { describe, expect, it } from 'vitest';
import { runYellowstoneHindcast } from './historicalHindcast';
import { calculateHindcastMetrics } from './hindcastMetrics';

describe('Historical experiment report', () => {
  it('reports the uncalibrated Yellowstone wolf hindcast', () => {
    const result = runYellowstoneHindcast();

    const points = result.timeline.flatMap(point =>
      point.observed !== null && !point.initialization
        ? [{ ...point, observed: point.observed }]
        : [],
    );

    const metrics = calculateHindcastMetrics(points);

    console.log('\n=== YELLOWSTONE WOLF HINDCAST ===');
    console.log('Uncalibrated historical experiment');
    console.log(JSON.stringify(result.config, null, 2));

    console.table(
      result.timeline.map(point => ({
        year: point.year,
        observed: point.observed,
        predicted: Number(point.predicted.toFixed(2)),
        lower90: point.lower5,
        upper90: point.upper95,
        baseline: point.persistenceBaseline,
        temperature: Number(point.temperatureC.toFixed(2)),
        precipitationRatio:
          Number(point.precipitationRatio.toFixed(3)),
      })),
    );

    console.log('\n=== EVALUATION METRICS ===');
    console.log(JSON.stringify(metrics, null, 2));

    expect(metrics.observations).toBe(7);
    expect(Number.isFinite(metrics.mae)).toBe(true);
    expect(Number.isFinite(metrics.rmse)).toBe(true);
  });
});
