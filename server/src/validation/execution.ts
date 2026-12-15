import { z } from 'zod';

import {
  createSpeciesAgent,
  getAvailableSpecies,
  getAvailableLocations,
} from '../../../src/lib/dataPipeline';

import {
  createSeededRandom,
} from '../../../src/lib/random';

import {
  assertValidSimulationInputs,
} from '../../../src/lib/simulationInputValidator';

const climateSchema = z.strictObject({
  scenario: z.enum(['current', 'rcp45', 'rcp85']),
  baseTemp: z.number().finite(),
  tempChangePerYear: z.number().finite(),
  precipitationChange: z.number().finite().min(0),
  extremeEventFrequency: z.number().finite().min(0),
});

const simulationSchema = z.strictObject({
  species: z.array(
    z.strictObject({
      name: z.string().min(1).max(100),
      population: z.number().int().min(0).max(1e9),
    }),
  ).min(1).max(50),

  climate: climateSchema,

  years: z.number().int().min(1).max(500),

  monteCarloRuns: z.number().int().min(1).max(1000),

  seed: z.number().int().min(0).max(0xffffffff),

  location: z.string().refine(
    value => getAvailableLocations().includes(value),
    'Unsupported location.',
  ),

  useGeneticOptimization: z.boolean(),
});

const researchSchema = z.strictObject({
  protocol: z.literal('yellowstone-calibration-v1'),
});

export function prepareSimulation(input: unknown) {
  const config = simulationSchema.parse(input);

  const available = new Set(getAvailableSpecies());

  const random = createSeededRandom(
    (config.seed ^ 0x9e3779b9) >>> 0,
  );

  const agents = config.species.map(item => {
    if (!available.has(item.name)) {
      throw new Error(`Unknown species: ${item.name}`);
    }

    const agent = createSpeciesAgent(
      item.name,
      item.population,
      config.useGeneticOptimization,
      random,
    );

    if (!agent) {
      throw new Error('Species initialization failed.');
    }

    return agent;
  });

  assertValidSimulationInputs(
    agents,
    config.climate,
    config.years,
    config.monteCarloRuns,
    config.seed,
  );

  return { config, agents };
}

export function prepareResearch(input: unknown) {
  return researchSchema.parse(input);
}

export function validateExecution(
  kind: 'simulation' | 'research',
  configuration: unknown,
) {
  if (kind === 'simulation') {
    prepareSimulation(configuration);
  } else {
    prepareResearch(configuration);
  }
}
