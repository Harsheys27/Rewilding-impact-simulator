import { describe, it, expect } from 'vitest';
import { isValidObservation } from './provenance';

import {
  YELLOWSTONE_SOURCES,
  YELLOWSTONE_OBSERVATIONS,
  getYellowstoneWolfHistory,
  getYellowstoneElkHistory,
} from './yellowstone';

describe('Yellowstone source-backed dataset', () => {
  it('contains eighteen observations', () => {
    expect(YELLOWSTONE_OBSERVATIONS).toHaveLength(18);
  });

  it('contains five documented sources', () => {
    expect(YELLOWSTONE_SOURCES).toHaveLength(5);
  });

  it('validates every observation', () => {
    expect(
      YELLOWSTONE_OBSERVATIONS.every(isValidObservation),
    ).toBe(true);
  });

  it('links observations to known sources', () => {
    const ids = new Set(
      YELLOWSTONE_SOURCES.map(source => source.id),
    );

    for (const record of YELLOWSTONE_OBSERVATIONS) {
      expect(ids.has(record.sourceId)).toBe(true);
    }
  });

  it('preserves reported wolf counts', () => {
    expect(
      getYellowstoneWolfHistory().map(record => record.value),
    ).toEqual([174, 118, 171, 124, 123, 108, 108, 84]);
  });

  it('preserves observed years without interpolation', () => {
    expect(
      getYellowstoneWolfHistory().map(record => record.year),
    ).toEqual([2003, 2005, 2007, 2008, 2020, 2022, 2024, 2025]);
  });

  it('preserves adult and pup count consistency', () => {
    for (const year of [2020, 2022, 2024, 2025]) {
      const records = YELLOWSTONE_OBSERVATIONS.filter(
        record =>
          record.year === year &&
          record.species === 'Gray Wolf',
      );

      const total = records.find(
        record => record.metric === 'population_count',
      )!.value;

      const adults = records.find(
        record => record.metric === 'adult_count',
      )!.value;

      const pups = records.find(
        record => record.metric === 'pup_count',
      )!.value;

      expect(adults + pups).toBe(total);
    }
  });

  it('preserves nonnegative integer counts', () => {
    for (const record of YELLOWSTONE_OBSERVATIONS) {
      expect(Number.isInteger(record.value)).toBe(true);
      expect(record.value).toBeGreaterThanOrEqual(0);
    }
  });

  it('preserves wolf geographical scope', () => {
    expect(
      getYellowstoneWolfHistory().every(
        record => record.spatialScope === 'Yellowstone National Park',
      ),
    ).toBe(true);
  });

  it('contains no duplicate observation keys', () => {
    const keys = YELLOWSTONE_OBSERVATIONS.map(
      record =>
        `${record.species}:${record.year}:${record.spatialScope}:${record.metric}`,
    );

    expect(new Set(keys).size).toBe(keys.length);
  });

  it('preserves elk survey counts', () => {
    expect(
      getYellowstoneElkHistory().map(record => record.value),
    ).toEqual([5597, 7226]);
  });

  it('preserves elk survey years', () => {
    expect(
      getYellowstoneElkHistory().map(record => record.year),
    ).toEqual([2024, 2025]);
  });

  it('preserves elk geographical scope', () => {
    expect(
      getYellowstoneElkHistory().every(
        record => record.spatialScope === 'Northern Yellowstone herd',
      ),
    ).toBe(true);
  });

  it('does not mix elk surveys with wolf populations', () => {
    expect(
      getYellowstoneWolfHistory().every(
        record => record.species === 'Gray Wolf',
      ),
    ).toBe(true);
  });

  it('does not fabricate missing age-specific observations', () => {
    const records = YELLOWSTONE_OBSERVATIONS.filter(
      record =>
        record.year === 2003 &&
        record.species === 'Gray Wolf',
    );

    expect(records).toHaveLength(1);
    expect(records[0].metric).toBe('population_count');
  });

  it('preserves observational evidence classification', () => {
    expect(
      YELLOWSTONE_OBSERVATIONS.every(
        record => record.evidenceType === 'observed',
      ),
    ).toBe(true);
  });

  it('provides unique source identifiers', () => {
    expect(
      new Set(YELLOWSTONE_SOURCES.map(source => source.id)).size,
    ).toBe(YELLOWSTONE_SOURCES.length);
  });
});
