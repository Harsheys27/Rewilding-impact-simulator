import { describe, expect, it } from 'vitest';

import {
  buildHistoricalForcing,
  runYellowstoneHindcast,
} from './historicalHindcast';

import {
  getAnnualClimate,
  calculateClimateBaseline,
} from '../data/climate/yellowstone';

import { calculateHindcastMetrics } from './hindcastMetrics';
import { runSimulation } from './simulationEngine';
import { createSpeciesAgent } from './dataPipeline';
import { createSeededRandom } from './random';

describe('Historical climate forcing', () => {
  it('covers all 23 recorded years', () => {
    expect(buildHistoricalForcing(2003, 2025)).toHaveLength(23);
  });

  it('preserves historical temperatures', () => {
    const forcing = buildHistoricalForcing(2003, 2025);

    expect(forcing[0].temperatureC).toBe(
      getAnnualClimate(2003)?.meanTemperatureC,
    );

    expect(forcing[22].temperatureC).toBe(
      getAnnualClimate(2025)?.meanTemperatureC,
    );
  });

  it('uses a pre-initialization precipitation baseline', () => {
    const baseline = calculateClimateBaseline(1995, 2002);
    const forcing = buildHistoricalForcing(2003, 2025);

    expect(forcing[0].precipitationRatio).toBeCloseTo(
      getAnnualClimate(2003)!.totalPrecipitationMm /
      baseline.meanAnnualPrecipitationMm,
    );
  });

  it('rejects missing historical years', () => {
    expect(() =>
      buildHistoricalForcing(1994, 2025),
    ).toThrow();

    expect(() =>
      buildHistoricalForcing(2003, 2026),
    ).toThrow();
  });

  it('rejects reversed ranges', () => {
    expect(() =>
      buildHistoricalForcing(2025, 2003),
    ).toThrow();
  });

  it('rejects incomplete engine forcing', () => {
    const agent = createSpeciesAgent(
      'Gray Wolf', 174, false, createSeededRandom(42),
    )!;

    expect(() => runSimulation(
      [agent],
      {
        scenario: 'current',
        baseTemp: 0,
        tempChangePerYear: 0,
        precipitationChange: 1,
        extremeEventFrequency: 0,
      },
      2, 10, 42, [],
    )).toThrow();
  });

  it('rejects invalid forcing values', () => {
    const agent = createSpeciesAgent(
      'Gray Wolf', 174, false, createSeededRandom(42),
    )!;

    expect(() => runSimulation(
      [agent],
      {
        scenario: 'current',
        baseTemp: 0,
        tempChangePerYear: 0,
        precipitationChange: 1,
        extremeEventFrequency: 0,
      },
      1, 10, 42,
      [
        { temperatureC: 0, precipitationRatio: 1 },
        { temperatureC: 0, precipitationRatio: -1 },
      ],
    )).toThrow();
  });

  it('uses destination-year climate in population transitions', () => {
    const agent = createSpeciesAgent(
      'Gray Wolf', 174, false, createSeededRandom(42),
    )!;

    const climate = {
      scenario: 'current' as const,
      baseTemp: 0,
      tempChangePerYear: 0,
      precipitationChange: 1,
      extremeEventFrequency: 0,
    };

    const first = runSimulation(
      [agent], climate, 1, 20, 42,
      [
        { temperatureC: 0, precipitationRatio: 1 },
        { temperatureC: 8, precipitationRatio: 1 },
      ],
    );

    const second = runSimulation(
      [agent], climate, 1, 20, 42,
      [
        { temperatureC: 0, precipitationRatio: 1 },
        { temperatureC: 100, precipitationRatio: 1 },
      ],
    );

    expect(first.uncertaintyBands[1].mean).toBeGreaterThan(
      second.uncertaintyBands[1].mean,
    );
  });
});

describe('Yellowstone historical hindcast', () => {
  const result = runYellowstoneHindcast();

  it('initializes from the reported 2003 count', () => {
    expect(result.initialPopulation).toBe(174);
    expect(result.timeline[0].predicted).toBeCloseTo(174, 10);
    expect(result.timeline[0].initialization).toBe(true);
  });

  it('preserves calendar years', () => {
    expect(result.timeline).toHaveLength(23);
    expect(result.timeline[0].year).toBe(2003);
    expect(result.timeline[22].year).toBe(2025);
  });

  it('preserves eight actual observations', () => {
    expect(
      result.timeline.filter(point => point.observed !== null),
    ).toHaveLength(8);
  });

  it('does not fabricate missing observations', () => {
    expect(
      result.timeline.find(point => point.year === 2004)?.observed,
    ).toBeNull();
  });

  it('preserves the reported final population', () => {
    expect(result.timeline[22].observed).toBe(84);
  });

  it('produces finite nonnegative predictions', () => {
    for (const point of result.timeline) {
      expect(Number.isFinite(point.predicted)).toBe(true);
      expect(point.predicted).toBeGreaterThanOrEqual(0);
    }
  });

  it('preserves ordered simulation intervals', () => {
    for (const point of result.timeline) {
      expect(point.lower5).toBeLessThanOrEqual(point.lower25);
      expect(point.lower25).toBeLessThanOrEqual(point.upper75);
      expect(point.upper75).toBeLessThanOrEqual(point.upper95);
    }
  });

  it('is reproducible', () => {
    expect(runYellowstoneHindcast()).toEqual(result);
  });

  it('retains observation source identifiers', () => {
    for (const point of result.timeline) {
      if (point.observed !== null) {
        expect(point.observationSourceId).toBeTruthy();
      }
    }
  });

  it('evaluates only seven post-initialization observations', () => {
    const points = result.timeline.flatMap(point =>
      point.observed !== null && !point.initialization
        ? [{ ...point, observed: point.observed }]
        : [],
    );

    expect(calculateHindcastMetrics(points).observations).toBe(7);
  });

  it('documents its scientific limitations', () => {
    expect(result.limitations).toContain(
      'This experiment is not independent scientific validation.',
    );
  });
});

describe('Historical evaluation metrics', () => {
  const points = [
    {
      observed: 100,
      predicted: 110,
      lower5: 90,
      upper95: 120,
      persistenceBaseline: 150,
    },
    {
      observed: 80,
      predicted: 60,
      lower5: 50,
      upper95: 70,
      persistenceBaseline: 150,
    },
  ];

  it('calculates MAE correctly', () => {
    expect(calculateHindcastMetrics(points).mae).toBe(15);
  });

  it('calculates RMSE correctly', () => {
    expect(calculateHindcastMetrics(points).rmse)
      .toBeCloseTo(Math.sqrt(250));
  });

  it('calculates signed bias', () => {
    expect(calculateHindcastMetrics(points).bias).toBe(-5);
  });

  it('calculates persistence baseline error', () => {
    expect(calculateHindcastMetrics(points).baselineMae).toBe(60);
  });

  it('calculates skill relative to the baseline', () => {
    expect(calculateHindcastMetrics(points).maeSkill).toBe(0.75);
  });

  it('calculates empirical interval coverage', () => {
    expect(calculateHindcastMetrics(points).intervalCoverage).toBe(0.5);
  });

  it('rejects empty evaluations', () => {
    expect(() => calculateHindcastMetrics([])).toThrow();
  });

  it('rejects invalid observations', () => {
    expect(() => calculateHindcastMetrics([
      { ...points[0], observed: -1 },
    ])).toThrow();
  });

  it('handles a perfect baseline without division by zero', () => {
    expect(calculateHindcastMetrics([
      { ...points[0], persistenceBaseline: 100 },
    ]).maeSkill).toBeNull();
  });
});

describe('Evaluation metadata compatibility', () => {
  it('accepts valid evaluation points with historical metadata', () => {
    const point = {
      observed: 100,
      predicted: 110,
      lower5: 90,
      upper95: 120,
      persistenceBaseline: 174,
      year: 2005,
      temperatureC: -1.2,
      observationSourceId: 'nps-test-fixture',
      initialization: false,
    };

    expect(calculateHindcastMetrics([point]).mae).toBe(10);
  });

  it('still rejects non-finite required numerical fields', () => {
    expect(() => calculateHindcastMetrics([{
      observed: 100,
      predicted: NaN,
      lower5: 90,
      upper95: 120,
      persistenceBaseline: 174,
    }])).toThrow();
  });

  it('rejects inverted simulation intervals', () => {
    expect(() => calculateHindcastMetrics([{
      observed: 100,
      predicted: 110,
      lower5: 120,
      upper95: 90,
      persistenceBaseline: 174,
    }])).toThrow();
  });
});
