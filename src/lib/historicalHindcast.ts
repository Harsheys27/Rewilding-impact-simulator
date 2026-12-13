import {
  getClimateHistory,
  calculateClimateBaseline,
  YELLOWSTONE_CLIMATE_SOURCE,
} from '../data/climate/yellowstone';

import {
  getYellowstoneWolfHistory,
} from '../data/ecology/yellowstone';

import { createSpeciesAgent } from './dataPipeline';
import { createSeededRandom } from './random';

import {
  runSimulation,
  type AnnualClimateForcing,
} from './simulationEngine';

export const HINDCAST_CONFIG = Object.freeze({
  species: 'Gray Wolf',
  startYear: 2003,
  endYear: 2025,
  baselineStart: 1995,
  baselineEnd: 2002,
  monteCarloRuns: 200,
  seed: 42,
});

export function buildHistoricalForcing(
  startYear: number,
  endYear: number,
  baselineStart = 1995,
  baselineEnd = 2002,
): AnnualClimateForcing[] {
  const records = getClimateHistory(startYear, endYear);

  if (records.length !== endYear - startYear + 1) {
    throw new RangeError('Incomplete historical climate coverage.');
  }

  const baseline = calculateClimateBaseline(
    baselineStart,
    baselineEnd,
  );

  if (baseline.meanAnnualPrecipitationMm <= 0) {
    throw new RangeError('Invalid precipitation baseline.');
  }

  return records.map(record => ({
    temperatureC: record.meanTemperatureC,
    precipitationRatio:
      record.totalPrecipitationMm /
      baseline.meanAnnualPrecipitationMm,
  }));
}

export interface HindcastParameters {
  birthMultiplier: number;
  mortalityMultiplier: number;
}

export function runYellowstoneHindcast(
  seed: number = HINDCAST_CONFIG.seed,
  runs: number = HINDCAST_CONFIG.monteCarloRuns,
  parameters: HindcastParameters = {
    birthMultiplier: 1,
    mortalityMultiplier: 1,
  },
) {
  const config = HINDCAST_CONFIG;
  const observations = getYellowstoneWolfHistory();

  const initial = observations.find(
    record => record.year === config.startYear,
  );

  if (!initial) {
    throw new Error('Missing initial population observation.');
  }

  const agent = createSpeciesAgent(
    config.species,
    initial.value,
    false,
    createSeededRandom((seed ^ 0x9e3779b9) >>> 0),
  );

  if (!agent) {
    throw new Error('Wolf species configuration unavailable.');
  }

  for (const value of [
    parameters.birthMultiplier,
    parameters.mortalityMultiplier,
  ]) {
    if (!Number.isFinite(value) || value < 0.5 || value > 1.5) {
      throw new RangeError('Parameter multiplier outside experimental bounds.');
    }
  }

  agent.species = {
    ...agent.species,
    birthRate: agent.species.birthRate * parameters.birthMultiplier,
    deathRate: agent.species.deathRate * parameters.mortalityMultiplier,
  };

  const forcing = buildHistoricalForcing(
    config.startYear,
    config.endYear,
    config.baselineStart,
    config.baselineEnd,
  );

  const result = runSimulation(
    [agent],
    {
      scenario: 'current',
      baseTemp: forcing[0].temperatureC,
      tempChangePerYear: 0,
      precipitationChange: 1,
      extremeEventFrequency: 0,
    },
    config.endYear - config.startYear,
    runs,
    seed,
    forcing,
  );

  const observedByYear = new Map(
    observations.map(record => [record.year, record]),
  );

  const bandsByYear = new Map(
    result.uncertaintyBands
      .filter(band => band.species === config.species)
      .map(band => [band.year, band]),
  );

  const timeline = result.steps.map(step => {
    const year = config.startYear + step.year;
    const observation = observedByYear.get(year);
    const band = bandsByYear.get(step.year);

    if (!band) {
      throw new Error(`Missing simulation interval: ${year}`);
    }

    return {
      year,
      observed: observation?.value ?? null,
      observationSourceId: observation?.sourceId ?? null,
      predicted: band.mean,
      lower5: band.lower5,
      upper95: band.upper95,
      lower25: band.lower25,
      upper75: band.upper75,
      persistenceBaseline: initial.value,
      temperatureC: forcing[step.year].temperatureC,
      precipitationRatio: forcing[step.year].precipitationRatio,
      initialization: year === config.startYear,
    };
  });

  return {
    config: {
      ...config,
      seed,
      monteCarloRuns: runs,
    },
    parameters: { ...parameters },
    climateSourceId: YELLOWSTONE_CLIMATE_SOURCE.id,
    evidenceType: 'experimental-hindcast' as const,
    initialPopulation: initial.value,
    timeline,
    simulation: result,
    limitations: [
      'Demographic parameters remain provisional.',
      'Single-species model without explicit prey dynamics.',
      'Climate inputs represent one gridded reference location.',
      'Historical climate is known retrospectively.',
      'Extreme-event forcing is disabled rather than reconstructed.',
      'Simulation intervals exclude observation uncertainty.',
      'This experiment is not independent scientific validation.',
    ],
  };
}
