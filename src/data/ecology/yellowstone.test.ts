import { describe, it, expect } from 'vitest';
import { isValidObservation } from './provenance';
import {
  YELLOWSTONE_SOURCES,
  YELLOWSTONE_OBSERVATIONS,
  getYellowstoneWolfHistory,
} from './yellowstone';

describe('Yellowstone source-backed dataset', () => {
  it('contains six reported observations', () => {
    expect(YELLOWSTONE_OBSERVATIONS).toHaveLength(6);
  });

  it('contains two documented sources', () => {
    expect(YELLOWSTONE_SOURCES).toHaveLength(2);
  });

  it('passes observation validation', () => {
    expect(
      YELLOWSTONE_OBSERVATIONS.every(isValidObservation),
    ).toBe(true);
  });

  it('links every observation to a known source', () => {
    const ids = new Set(
      YELLOWSTONE_SOURCES.map(source => source.id),
    );

    for (const record of YELLOWSTONE_OBSERVATIONS) {
      expect(ids.has(record.sourceId)).toBe(true);
    }
  });

  it('preserves reported annual population totals', () => {
    expect(
      getYellowstoneWolfHistory().map(record => record.value),
    ).toEqual([108, 84]);
  });

  it('preserves chronological order', () => {
    expect(
      getYellowstoneWolfHistory().map(record => record.year),
    ).toEqual([2024, 2025]);
  });

  it('preserves adult and pup count consistency', () => {
    for (const year of [2024, 2025]) {
      const records = YELLOWSTONE_OBSERVATIONS.filter(
        record => record.year === year,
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

  it('contains nonnegative integer counts', () => {
    for (const record of YELLOWSTONE_OBSERVATIONS) {
      expect(Number.isInteger(record.value)).toBe(true);
      expect(record.value).toBeGreaterThanOrEqual(0);
    }
  });

  it('preserves geographical scope', () => {
    for (const record of YELLOWSTONE_OBSERVATIONS) {
      expect(record.spatialScope)
        .toBe('Yellowstone National Park');
    }
  });

  it('contains no duplicate observation keys', () => {
    const keys = YELLOWSTONE_OBSERVATIONS.map(
      record =>
        `${record.species}:${record.year}:${record.metric}`,
    );

    expect(new Set(keys).size).toBe(keys.length);
  });
});
