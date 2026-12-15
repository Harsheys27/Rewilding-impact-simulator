import { describe, it, expect } from 'vitest';
import { createSpeciesAgent } from './dataPipeline';
import { createSeededRandom } from './random';
import {
  calculateEcologicalEffects,
  describeEcologicalInteractions,
  consumes,
  competes,
} from './ecologicalInteractions';
import { runSimulation } from './simulationEngine';
import type { ClimateParams } from './types';

function createAgents() {
  const random = createSeededRandom(42);

  return [
    createSpeciesAgent('Gray Wolf', 30, false, random)!,
    createSpeciesAgent('Elk', 8000, false, random)!,
    createSpeciesAgent('Beaver', 200, false, random)!,
  ];
}

const climate: ClimateParams = {
  scenario: 'current',
  baseTemp: 6,
  tempChangePerYear: 0.02,
  precipitationChange: 1,
  extremeEventFrequency: 2,
};

describe('Ecological Engine V2', () => {
  it('recognizes wolf predation on elk', () => {
    const [wolf, elk] = createAgents();
    expect(consumes(wolf, elk)).toBe(true);
  });

  it('rejects reverse predation', () => {
    const [wolf, elk] = createAgents();
    expect(consumes(elk, wolf)).toBe(false);
  });

  it('rejects self predation', () => {
    const [wolf] = createAgents();
    expect(consumes(wolf, wolf)).toBe(false);
  });

  it('provides a predator reproductive benefit', () => {
    const effects = calculateEcologicalEffects(createAgents());
    expect(effects[0].birthMultiplier).toBeGreaterThan(1);
  });

  it('applies reciprocal prey mortality', () => {
    const effects = calculateEcologicalEffects(createAgents());
    expect(effects[1].additionalMortality).toBeGreaterThan(0);
  });

  it('removes predation pressure when predators are absent', () => {
    const agents = createAgents().slice(0, 2);
    agents[0].population = 0;

    const effects = calculateEcologicalEffects(agents);
    expect(effects[1].additionalMortality).toBe(0);
  });

  it('removes food benefit when prey are absent', () => {
    const agents = createAgents().slice(0, 2);
    agents[1].population = 0;

    const effects = calculateEcologicalEffects(agents);
    expect(effects[0].birthMultiplier).toBe(1);
  });

  it('bounds predator reproductive benefits', () => {
    const agents = createAgents();
    agents[1].population = 1e100;

    const effects = calculateEcologicalEffects(agents);
    expect(effects[0].birthMultiplier).toBeLessThanOrEqual(1.5);
  });

  it('bounds ecological mortality', () => {
    const agents = createAgents();
    agents[0].population = 1e100;

    const effects = calculateEcologicalEffects(agents);
    expect(effects[1].additionalMortality)
      .toBeLessThanOrEqual(0.3);
  });

  it('has neutral effects for an isolated species', () => {
    const [wolf] = createAgents();

    expect(calculateEcologicalEffects([wolf])[0])
      .toEqual({
        birthMultiplier: 1,
        additionalMortality: 0,
      });
  });

  it('recognizes same-guild competition', () => {
    const [wolf] = createAgents();
    const competitor = {
      ...wolf,
      id: 'competitor',
      species: { ...wolf.species, name: 'Competitor' },
    };

    expect(competes(wolf, competitor)).toBe(true);

    const effects =
      calculateEcologicalEffects([wolf, competitor]);

    expect(effects[0].additionalMortality)
      .toBeGreaterThan(0);

    expect(effects[1].additionalMortality)
      .toBeGreaterThan(0);
  });

  it('does not mutate ecological inputs', () => {
    const agents = createAgents();
    const before = JSON.stringify(agents);

    calculateEcologicalEffects(agents);

    expect(JSON.stringify(agents)).toBe(before);
  });

  it('describes the modeled predator-prey relationship', () => {
    expect(describeEcologicalInteractions(createAgents()))
      .toContainEqual(expect.objectContaining({
        source: 'Gray Wolf',
        target: 'Elk',
        type: 'predation',
      }));
  });

  it('produces deterministic simulation results', () => {
    const agents = createAgents();

    expect(runSimulation(agents, climate, 30, 10, 42))
      .toEqual(runSimulation(agents, climate, 30, 10, 42));
  });

  it('is independent of species input ordering', () => {
    const agents = createAgents();
    const reference = runSimulation(agents, climate, 30, 10, 42);

    const permutations = [
      [0, 1, 2],
      [0, 2, 1],
      [1, 0, 2],
      [1, 2, 0],
      [2, 0, 1],
      [2, 1, 0],
    ];

    for (const order of permutations) {
      expect(runSimulation(
        order.map(index => agents[index]),
        climate, 30, 10, 42,
      )).toEqual(reference);
    }
  });

  it('does not mutate simulation input ordering', () => {
    const agents = createAgents();
    const before = JSON.stringify(agents);

    runSimulation(agents, climate, 30, 10, 42);

    expect(JSON.stringify(agents)).toBe(before);
  });

  it('maintains finite long-duration populations', () => {
    const result = runSimulation(
      createAgents(), climate, 500, 10, 42,
    );

    expect(result.steps).toHaveLength(501);

    for (const step of result.steps) {
      for (const population of Object.values(step.populations)) {
        expect(Number.isFinite(population)).toBe(true);
        expect(population).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('preserves zero populations', () => {
    const agents = createAgents();
    agents[0].population = 0;

    const result = runSimulation(
      agents, climate, 100, 10, 42,
    );

    expect(result.steps.every(
      step => step.populations['Gray Wolf'] === 0,
    )).toBe(true);
  });
});
