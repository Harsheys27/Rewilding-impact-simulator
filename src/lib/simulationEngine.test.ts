
import { describe, expect, it } from 'vitest';
import { createSeededRandom } from './random';
import { createSpeciesAgent } from './dataPipeline';
import { runSimulation } from './simulationEngine';
import {
  VALIDATION_SCENARIOS,
  getValidationConfig,
} from './validationScenarios';
import type { SimulationConfig } from './types';

function createTestConfig(seed: number): SimulationConfig {
  const random = createSeededRandom(
    (seed ^ 0x9e3779b9) >>> 0
  );

  const species = [
    createSpeciesAgent('Gray Wolf', 30, false, random),
    createSpeciesAgent('Elk', 8000, false, random),
    createSpeciesAgent('Beaver', 200, false, random),
  ].filter(
    (agent): agent is NonNullable<typeof agent> =>
      agent !== null
  );

  return {
    seed,
    species,
    climate: {
      scenario: 'current',
      baseTemp: 6,
      tempChangePerYear: 0.02,
      precipitationChange: 1,
      extremeEventFrequency: 2,
    },
    years: 30,
    location: 'Yellowstone, USA',
    monteCarloRuns: 50,
    useGeneticOptimization: false,
  };
}

function executeSimulation(config: SimulationConfig) {
  return runSimulation(
    config.species,
    config.climate,
    config.years,
    config.monteCarloRuns,
    config.seed
  );
}

describe('Simulation reproducibility', () => {
  it('creates identical configurations for identical seeds', () => {
    const first = createTestConfig(42);
    const second = createTestConfig(42);

    expect(first.species).toHaveLength(3);
    expect(first).toEqual(second);
  });

  it('produces identical results for identical seeds', () => {
    const first = executeSimulation(createTestConfig(42));
    const second = executeSimulation(createTestConfig(42));

    expect(first).toEqual(second);
  });

  it('produces different trajectories for different seeds', () => {
    const first = executeSimulation(createTestConfig(42));
    const second = executeSimulation(createTestConfig(123));

    expect(first.steps).not.toEqual(second.steps);
  });

  it('records the simulation seed in its result', () => {
    const result = executeSimulation(createTestConfig(123));

    expect(result.seed).toBe(123);
  });

  it('reproduces genetic fitness values', () => {
    const first = createTestConfig(42);
    const second = createTestConfig(42);

    expect(
      first.species.map(agent => agent.geneticFitness)
    ).toEqual(
      second.species.map(agent => agent.geneticFitness)
    );
  });

  it('generates different genetic fitness for different seeds', () => {
    const first = createTestConfig(42);
    const second = createTestConfig(123);

    expect(
      first.species.map(agent => agent.geneticFitness)
    ).not.toEqual(
      second.species.map(agent => agent.geneticFitness)
    );
  });

  it('supports seed zero', () => {
    const first = executeSimulation(createTestConfig(0));
    const second = executeSimulation(createTestConfig(0));

    expect(first.seed).toBe(0);
    expect(first).toEqual(second);
  });

  it('supports the maximum unsigned 32-bit seed', () => {
    const seed = 4294967295;

    const first = executeSimulation(createTestConfig(seed));
    const second = executeSimulation(createTestConfig(seed));

    expect(first.seed).toBe(seed);
    expect(first).toEqual(second);
  });

  it('reproduces experimental validation configurations', () => {
    const scenario = VALIDATION_SCENARIOS[0];

    const first = getValidationConfig(scenario);
    const second = getValidationConfig(scenario);

    expect(first).toEqual(second);
  });

  it('reproduces experimental validation results', () => {
    const scenario = VALIDATION_SCENARIOS[0];

    const first = executeSimulation(
      getValidationConfig(scenario)
    );

    const second = executeSimulation(
      getValidationConfig(scenario)
    );

    expect(first).toEqual(second);
  });
});
