import { describe, expect, it } from 'vitest';

import {
  YELLOWSTONE_CLIMATE_SOURCE,
  YELLOWSTONE_CLIMATE_HISTORY,
  getAnnualClimate,
  getClimateHistory,
  calculateClimateBaseline,
  getClimateAnomaly,
} from './yellowstone';

describe('Yellowstone historical climate dataset', () => {
  it('contains 31 annual records', () => {
    expect(YELLOWSTONE_CLIMATE_HISTORY).toHaveLength(31);
  });

  it('covers every year from 1995 to 2025', () => {
    expect(
      YELLOWSTONE_CLIMATE_HISTORY.map(record => record.year),
    ).toEqual(
      Array.from({ length: 31 }, (_, i) => 1995 + i),
    );
  });

  it('preserves all 11323 daily records', () => {
    expect(
      YELLOWSTONE_CLIMATE_HISTORY.reduce(
        (sum, record) => sum + record.days,
        0,
      ),
    ).toBe(11323);
  });

  it('preserves leap years', () => {
    expect(getAnnualClimate(2000)?.days).toBe(366);
    expect(getAnnualClimate(2024)?.days).toBe(366);
  });

  it('preserves non-leap years', () => {
    expect(getAnnualClimate(2025)?.days).toBe(365);
  });

  it('contains only finite numerical records', () => {
    for (const record of YELLOWSTONE_CLIMATE_HISTORY) {
      expect(
        Object.values(record).every(Number.isFinite),
      ).toBe(true);
    }
  });

  it('preserves valid temperature ordering', () => {
    for (const record of YELLOWSTONE_CLIMATE_HISTORY) {
      expect(record.minimumTemperatureC)
        .toBeLessThanOrEqual(record.meanDailyMinimumC);

      expect(record.meanDailyMinimumC)
        .toBeLessThanOrEqual(record.meanTemperatureC);

      expect(record.meanTemperatureC)
        .toBeLessThanOrEqual(record.meanDailyMaximumC);

      expect(record.meanDailyMaximumC)
        .toBeLessThanOrEqual(record.maximumTemperatureC);
    }
  });

  it('preserves nonnegative precipitation', () => {
    for (const record of YELLOWSTONE_CLIMATE_HISTORY) {
      expect(record.totalPrecipitationMm)
        .toBeGreaterThanOrEqual(0);
    }
  });

  it('preserves valid freezing-day counts', () => {
    for (const record of YELLOWSTONE_CLIMATE_HISTORY) {
      expect(Number.isInteger(record.freezingDays)).toBe(true);
      expect(record.freezingDays).toBeGreaterThanOrEqual(0);
      expect(record.freezingDays).toBeLessThanOrEqual(record.days);
    }
  });

  it('preserves valid wet-day counts', () => {
    for (const record of YELLOWSTONE_CLIMATE_HISTORY) {
      expect(Number.isInteger(record.wetDays)).toBe(true);
      expect(record.wetDays).toBeGreaterThanOrEqual(0);
      expect(record.wetDays).toBeLessThanOrEqual(record.days);
    }
  });

  it('preserves source minimum temperature', () => {
    expect(
      Math.min(
        ...YELLOWSTONE_CLIMATE_HISTORY.map(
          record => record.minimumTemperatureC,
        ),
      ),
    ).toBe(-38.45);
  });

  it('preserves source maximum temperature', () => {
    expect(
      Math.max(
        ...YELLOWSTONE_CLIMATE_HISTORY.map(
          record => record.maximumTemperatureC,
        ),
      ),
    ).toBe(32.26);
  });

  it('retrieves an existing year', () => {
    expect(getAnnualClimate(2010)?.year).toBe(2010);
  });

  it('does not fabricate unavailable years', () => {
    expect(getAnnualClimate(1994)).toBeUndefined();
    expect(getAnnualClimate(2026)).toBeUndefined();
  });

  it('retrieves inclusive historical ranges', () => {
    expect(getClimateHistory(2000, 2010)).toHaveLength(11);
  });

  it('rejects reversed ranges', () => {
    expect(() => getClimateHistory(2020, 2000)).toThrow();
  });

  it('rejects noninteger years', () => {
    expect(() => getClimateHistory(2000.5, 2010)).toThrow();
  });

  it('calculates a complete 30-year project baseline', () => {
    const baseline = calculateClimateBaseline();

    expect(baseline.years).toBe(30);
    expect(Number.isFinite(baseline.meanTemperatureC)).toBe(true);
    expect(baseline.meanAnnualPrecipitationMm).toBeGreaterThan(0);
  });

  it('rejects incomplete baseline coverage', () => {
    expect(() => calculateClimateBaseline(1990, 2024)).toThrow();
  });

  it('calculates finite climate anomalies', () => {
    const anomaly = getClimateAnomaly(2025)!;

    expect(Number.isFinite(anomaly.temperatureAnomalyC)).toBe(true);
    expect(anomaly.precipitationRatio).not.toBeNull();
    expect(anomaly.precipitationRatio!).toBeGreaterThanOrEqual(0);
  });

  it('does not fabricate unavailable anomalies', () => {
    expect(getClimateAnomaly(2030)).toBeUndefined();
  });

  it('preserves source geographical coordinates', () => {
    expect(YELLOWSTONE_CLIMATE_SOURCE.latitude).toBe(44.6);
    expect(YELLOWSTONE_CLIMATE_SOURCE.longitude).toBe(-110.5);
  });

  it('preserves evidence classifications', () => {
    expect(YELLOWSTONE_CLIMATE_SOURCE.inputEvidenceType)
      .toBe('estimated');

    expect(YELLOWSTONE_CLIMATE_SOURCE.outputEvidenceType)
      .toBe('derived');
  });

  it('preserves the source fingerprint', () => {
    expect(YELLOWSTONE_CLIMATE_SOURCE.sha256).toBe(
      'd35bd659d687a1b5fa65eeaba8c803e5f5147b3b847083eb96379abf1f14fab5',
    );
  });

  it('protects historical records from mutation', () => {
    expect(Object.isFrozen(YELLOWSTONE_CLIMATE_HISTORY)).toBe(true);

    expect(
      YELLOWSTONE_CLIMATE_HISTORY.every(Object.isFrozen),
    ).toBe(true);
  });
});
