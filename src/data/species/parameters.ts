import {
  getAvailableSpecies,
  getSpeciesTraits,
} from '../../lib/dataPipeline';

import type {
  ModelParameter,
} from '../ecology/provenance';

const DEFINITIONS = [
  {
    parameter: 'birthRate',
    unit: 'year^-1',
    methodology: 'Provisional annual per-capita birth rate.',
  },
  {
    parameter: 'deathRate',
    unit: 'year^-1',
    methodology: 'Provisional annual per-capita mortality rate.',
  },
  {
    parameter: 'lifespan',
    unit: 'years',
    methodology: 'Unsourced representative lifespan.',
  },
  {
    parameter: 'carryingCapacity',
    unit: 'individuals',
    methodology: 'Assumed density-dependent population scale.',
  },
  {
    parameter: 'climateOptimalTemp',
    unit: 'degrees Celsius',
    methodology: 'Assumed optimum for model climate response.',
  },
  {
    parameter: 'climateTolerance',
    unit: 'degrees Celsius',
    methodology: 'Assumed temperature response scale.',
  },
  {
    parameter: 'trophicLevel',
    unit: 'dimensionless',
    methodology: 'Provisional trophic classification.',
  },
] as const;

export function getSpeciesParameters(
  species: string,
): ModelParameter[] {
  const traits = getSpeciesTraits(species);

  if (!traits) return [];

  return DEFINITIONS.map(definition => ({
    species,
    parameter: definition.parameter,
    value: traits[definition.parameter],
    unit: definition.unit,
    evidenceType: 'assumed',
    sourceId: null,
    methodology: definition.methodology,
    limitations: [
      'Inherited from the provisional simulation database.',
      'Not independently calibrated or empirically validated.',
      'Geographic and temporal applicability is unverified.',
      'Parameter uncertainty has not been quantified.',
    ],
  }));
}

export function getAllSpeciesParameters(): ModelParameter[] {
  return getAvailableSpecies().flatMap(
    getSpeciesParameters,
  );
}

export function getParameterCoverage() {
  const parameters = getAllSpeciesParameters();

  return {
    speciesCount: getAvailableSpecies().length,
    totalParameters: parameters.length,
    observed: parameters.filter(
      p => p.evidenceType === 'observed',
    ).length,
    estimated: parameters.filter(
      p => p.evidenceType === 'estimated',
    ).length,
    derived: parameters.filter(
      p => p.evidenceType === 'derived',
    ).length,
    assumed: parameters.filter(
      p => p.evidenceType === 'assumed',
    ).length,
    synthetic: parameters.filter(
      p => p.evidenceType === 'synthetic',
    ).length,
    sourced: parameters.filter(
      p => p.sourceId !== null,
    ).length,
  };
}
