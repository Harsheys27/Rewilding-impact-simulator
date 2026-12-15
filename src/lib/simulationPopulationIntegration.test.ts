import { describe, expect, it } from 'vitest';

import { runSimulation } from './simulationEngine';
import { advancePopulation } from './populationDynamics';
import { createSeededRandom } from './random';
import { createSpeciesAgent } from './dataPipeline';
import type { ClimateParams, SpeciesAgent } from './types';

const seed = 42;

function createAgent(): SpeciesAgent {
  const agent = createSpeciesAgent(
    'Gray Wolf',
    100,
    false,
    createSeededRandom(seed),
  );

  if (!agent) {
    throw new Error('Unable to create test species.');
  }

  return {
    ...agent,
    population: 100,
    species: {
      ...agent.species,
      birthRate: 0.5,
      deathRate: 0.2,
      carryingCapacity: 1000,
    },
    geneticFitness: {
      climateResilience: 1,
      diseaseResistance: 0,
      reproductiveSuccess: 1,
      overall: 2 / 3,
    },
  };
}

function createClimate(agent: SpeciesAgent): ClimateParams {
  return {
    scenario: 'current',
    baseTemp: agent.species.climateOptimalTemp,
    tempChangePerYear: 0,
    precipitationChange: 1,
    extremeEventFrequency: 0,
  };
}

function simulate(
  agent: SpeciesAgent,
  years = 1,
  runs = 1,
) {
  return runSimulation(
    [agent],
    createClimate(agent),
    years,
    runs,
    seed,
  );
}

describe('Population Dynamics V2 engine integration', () => {
  it('uses the new demographic integration model', () => {
    const agent = createAgent();
    const random = createSeededRandom(seed);

    const demographicPopulation = advancePopulation({
      population: 100,
      birthRate: 0.5,
      deathRate: 0.2,
      carryingCapacity: 1000,
    });

    const noise = 1 + (random() - 0.5) * 0.15;

    const expected = Math.round(
      demographicPopulation * noise,
    );

    const result = simulate(agent);

    expect(
      result.finalPopulations[agent.species.name],
    ).toBe(expected);
  });

  it('preserves the initial population record', () => {
    const agent = createAgent();
    const result = simulate(agent);

    expect(
      result.steps[0].populations[agent.species.name],
    ).toBe(100);
  });

  it('records exactly years plus one population states', () => {
    const result = simulate(createAgent(), 30);

    expect(result.steps).toHaveLength(31);
    expect(result.steps[0].year).toBe(0);
    expect(result.steps[30].year).toBe(30);
  });

  it('preserves zero populations', () => {
    const agent = createAgent();
    agent.population = 0;

    const result = simulate(agent, 10);

    for (const step of result.steps) {
      expect(
        step.populations[agent.species.name],
      ).toBe(0);
    }
  });

  it('does not impose the legacy 150 percent population cap', () => {
    const agent = createAgent();

    agent.population = 5000;
    agent.species.birthRate = 0;
    agent.species.deathRate = 0;

    const result = simulate(agent);

    expect(
      result.finalPopulations[agent.species.name],
    ).toBeGreaterThan(1500);
  });

  it('models mortality above the density scale', () => {
    const agent = createAgent();

    agent.population = 2000;
    agent.species.birthRate = 0;
    agent.species.deathRate = 0.5;

    const result = simulate(agent);

    expect(
      result.finalPopulations[agent.species.name],
    ).toBeLessThan(2000);

    expect(
      result.finalPopulations[agent.species.name],
    ).toBeGreaterThan(1000);
  });

  it('produces finite nonnegative population records', () => {
    const result = simulate(createAgent(), 100, 20);

    for (const step of result.steps) {
      for (const population of Object.values(
        step.populations,
      )) {
        expect(Number.isFinite(population)).toBe(true);
        expect(population).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('preserves deterministic seeded results', () => {
    expect(
      simulate(createAgent(), 30, 10),
    ).toEqual(
      simulate(createAgent(), 30, 10),
    );
  });

  it('does not mutate the original species agent', () => {
    const agent = createAgent();
    const original = JSON.parse(JSON.stringify(agent));

    simulate(agent, 30, 10);

    expect(agent).toEqual(original);
  });

  it('preserves uncertainty band output', () => {
    const result = simulate(createAgent(), 30, 20);

    expect(result.uncertaintyBands).toHaveLength(31);

    for (const band of result.uncertaintyBands) {
      expect(Number.isFinite(band.mean)).toBe(true);
      expect(band.lower5).toBeLessThanOrEqual(band.upper95);
      expect(band.lower25).toBeLessThanOrEqual(band.upper75);
    }
  });

  it('preserves survival probability bounds', () => {
    const result = simulate(createAgent(), 30, 20);

    for (const probability of Object.values(
      result.survivalProbabilities,
    )) {
      expect(probability).toBeGreaterThanOrEqual(0);
      expect(probability).toBeLessThanOrEqual(1);
    }
  });

  it('preserves ecosystem health bounds', () => {
    const result = simulate(createAgent(), 30, 20);

    for (const step of result.steps) {
      expect(step.ecosystemHealth).toBeGreaterThanOrEqual(0);
      expect(step.ecosystemHealth).toBeLessThanOrEqual(1);
    }
  });

  it('rejects unsupported demographic rates', () => {
    const agent = createAgent();
    agent.species.birthRate = 100_000;

    expect(() => simulate(agent))
      .toThrow(/integration limits/);
  });

  it('rejects excessive aggregate integration workload', () => {
    const agent = createAgent();
    agent.species.birthRate = 100;

    expect(() => simulate(agent, 500, 1000))
      .toThrow(/integration workload/);
  });

  it('rejects nonfinite calculated temperatures', () => {
    const agent = createAgent();

    const climate: ClimateParams = {
      ...createClimate(agent),
      baseTemp: Number.MAX_VALUE,
      tempChangePerYear: Number.MAX_VALUE,
    };

    expect(() =>
      runSimulation([agent], climate, 2, 1, seed),
    ).toThrow(/simulation temperature/);
  });
});
