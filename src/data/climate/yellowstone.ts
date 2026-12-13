import dataset from './yellowstone.generated.json';

export interface AnnualClimateRecord {
  year: number;
  days: number;
  meanTemperatureC: number;
  meanDailyMinimumC: number;
  meanDailyMaximumC: number;
  minimumTemperatureC: number;
  maximumTemperatureC: number;
  totalPrecipitationMm: number;
  freezingDays: number;
  wetDays: number;
}

export const YELLOWSTONE_CLIMATE_SOURCE =
  Object.freeze(dataset.source);

export const YELLOWSTONE_CLIMATE_HISTORY:
  readonly Readonly<AnnualClimateRecord>[] =
    Object.freeze(
      dataset.annual.map(record => Object.freeze(record)),
    );

export function getAnnualClimate(
  year: number,
): Readonly<AnnualClimateRecord> | undefined {
  return YELLOWSTONE_CLIMATE_HISTORY.find(
    record => record.year === year,
  );
}

export function getClimateHistory(
  startYear = 1995,
  endYear = 2025,
): readonly Readonly<AnnualClimateRecord>[] {
  if (
    !Number.isInteger(startYear) ||
    !Number.isInteger(endYear) ||
    startYear > endYear
  ) {
    throw new RangeError('Invalid climate year range.');
  }

  return YELLOWSTONE_CLIMATE_HISTORY.filter(
    record =>
      record.year >= startYear &&
      record.year <= endYear,
  );
}

export function calculateClimateBaseline(
  startYear = 1995,
  endYear = 2024,
) {
  const records = getClimateHistory(startYear, endYear);

  if (records.length !== endYear - startYear + 1) {
    throw new RangeError('Incomplete climate baseline coverage.');
  }

  const totalDays = records.reduce(
    (sum, record) => sum + record.days,
    0,
  );

  return {
    startYear,
    endYear,
    years: records.length,
    meanTemperatureC:
      records.reduce(
        (sum, record) =>
          sum + record.meanTemperatureC * record.days,
        0,
      ) / totalDays,
    meanAnnualPrecipitationMm:
      records.reduce(
        (sum, record) =>
          sum + record.totalPrecipitationMm,
        0,
      ) / records.length,
  };
}

export function getClimateAnomaly(
  year: number,
  baselineStart = 1995,
  baselineEnd = 2024,
) {
  const record = getAnnualClimate(year);

  if (!record) return undefined;

  const baseline = calculateClimateBaseline(
    baselineStart,
    baselineEnd,
  );

  return {
    year,
    temperatureAnomalyC:
      record.meanTemperatureC - baseline.meanTemperatureC,
    precipitationRatio:
      baseline.meanAnnualPrecipitationMm > 0
        ? record.totalPrecipitationMm /
          baseline.meanAnnualPrecipitationMm
        : null,
    baselineStart,
    baselineEnd,
  };
}
