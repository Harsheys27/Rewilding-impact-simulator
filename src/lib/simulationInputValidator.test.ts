import { describe, expect, it } from 'vitest';
import { createSeededRandom } from './random';
import { createSpeciesAgent } from './dataPipeline';
import { runSimulation } from './simulationEngine';
import { SimulationValidationError } from './simulationValidator';

import {
  validateSimulationInputs,
  assertValidSimulationInputs,
} from './simulationInputValidator';

import type {
  SpeciesAgent,
  ClimateParams,
} from './types';

function createAgents(): SpeciesAgent[] {
  const random = createSeededRandom(42);

  return [
    createSpeciesAgent('Gray Wolf', 30, false, random),
    createSpeciesAgent('Elk', 8000, false, random),
    createSpeciesAgent('Beaver', 200, false, random),
  ].filter(
    (agent): agent is SpeciesAgent => agent !== null
  );
}

function createClimate(): ClimateParams {
  return {
    scenario: 'current',
    baseTemp: 6,
    tempChangePerYear: 0.02,
    precipitationChange: 1,
    extremeEventFrequency: 2,
  };
}

describe('Central simulation input validation', () => {
  it('accepts a valid simulation', () => {
    const result = validateSimulationInputs(
      createAgents(),
      createClimate(),
      30,
      50,
      42
    );

    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
  });

  it('rejects an empty species collection', () => {
    expect(
      validateSimulationInputs(
        [],
        createClimate(),
        30,
        50,
        42
      ).valid
    ).toBe(false);
  });

  it('rejects malformed species collections', () => {
    expect(
      validateSimulationInputs(
        null,
        createClimate(),
        30,
        50,
        42
      ).valid
    ).toBe(false);
  });

  it('rejects malformed species agents', () => {
    expect(
      validateSimulationInputs(
        [null],
        createClimate(),
        30,
        50,
        42
      ).valid
    ).toBe(false);
  });

  it('rejects invalid genetic fitness', () => {
    const agents = createAgents();

    agents[0].geneticFitness.climateResilience = -1;

    const result = validateSimulationInputs(
      agents,
      createClimate(),
      30,
      50,
      42
    );

    expect(result.valid).toBe(false);

    expect(result.issues).toContainEqual({
      field: 'species[0].geneticFitness.climateResilience',
      message: expect.any(String),
    });
  });

  it('rejects invalid climate parameters', () => {
    const climate = createClimate();
    climate.baseTemp = NaN;

    expect(
      validateSimulationInputs(
        createAgents(),
        climate,
        30,
        50,
        42
      ).valid
    ).toBe(false);
  });

  it('collects errors across validation categories', () => {
    const agents = createAgents();
    const climate = createClimate();

    agents[0].population = -10;
    agents[0].geneticFitness.overall = 2;
    climate.baseTemp = NaN;

    const result = validateSimulationInputs(
      agents,
      climate,
      -1,
      0,
      -42
    );

    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThanOrEqual(6);
  });

  it('throws a structured validation error', () => {
    expect(() =>
      assertValidSimulationInputs(
        [],
        createClimate(),
        30,
        50,
        42
      )
    ).toThrow(SimulationValidationError);
  });

  it('does not throw for valid inputs', () => {
    expect(() =>
      assertValidSimulationInputs(
        createAgents(),
        createClimate(),
        30,
        50,
        42
      )
    ).not.toThrow();
  });
});

describe('Simulation engine validation integration', () => {
  it('executes valid simulations', () => {
    const result = runSimulation(
      createAgents(),
      createClimate(),
      30,
      50,
      42
    );

    expect(result.steps).toHaveLength(31);
    expect(result.seed).toBe(42);
  });

  it('rejects empty species before execution', () => {
    expect(() =>
      runSimulation([], createClimate(), 30, 50, 42)
    ).toThrow(SimulationValidationError);
  });

  it('rejects negative populations', () => {
    const agents = createAgents();
    agents[0].population = -100;

    expect(() =>
      runSimulation(agents, createClimate(), 30, 50, 42)
    ).toThrow(SimulationValidationError);
  });

  it('rejects duplicate species identities', () => {
    const agents = createAgents();
    agents.push(structuredClone(agents[0]));

    expect(() =>
      runSimulation(agents, createClimate(), 30, 50, 42)
    ).toThrow(SimulationValidationError);
  });

  it('rejects invalid genetic fitness', () => {
    const agents = createAgents();
    agents[0].geneticFitness.overall = Infinity;

    expect(() =>
      runSimulation(agents, createClimate(), 30, 50, 42)
    ).toThrow(SimulationValidationError);
  });

  it('rejects invalid climate', () => {
    const climate = createClimate();
    climate.extremeEventFrequency = -1;

    expect(() =>
      runSimulation(createAgents(), climate, 30, 50, 42)
    ).toThrow(SimulationValidationError);
  });

  it('rejects invalid duration', () => {
    expect(() =>
      runSimulation(createAgents(), createClimate(), 0, 50, 42)
    ).toThrow(SimulationValidationError);
  });

  it('rejects zero Monte Carlo runs', () => {
    expect(() =>
      runSimulation(createAgents(), createClimate(), 30, 0, 42)
    ).toThrow(SimulationValidationError);
  });

  it('rejects invalid seeds', () => {
    expect(() =>
      runSimulation(createAgents(), createClimate(), 30, 50, -1)
    ).toThrow(SimulationValidationError);
  });

  it('rejects excessive computational workloads', () => {
    const agents = Array.from(
      { length: 50 },
      (_, index) => {
        const agent = createAgents()[0];

        return {
          ...agent,
          id: `agent-${index}`,
          species: {
            ...agent.species,
            name: `Test Species ${index}`,
          },
        };
      }
    );

    expect(() =>
      runSimulation(
        agents,
        createClimate(),
        500,
        1000,
        42
      )
    ).toThrow(SimulationValidationError);
  });

  it('does not mutate inputs when validation fails', () => {
    const agents = createAgents();

    agents[0].interactionCoefficients = {
      Elk: 0.123,
    };

    const original = structuredClone(agents);

    expect(() =>
      runSimulation(agents, createClimate(), 30, 0, 42)
    ).toThrow(SimulationValidationError);

    expect(agents).toEqual(original);
  });

  it('does not mutate inputs during valid execution', () => {
    const agents = createAgents();
    const climate = createClimate();

    const originalAgents = structuredClone(agents);
    const originalClimate = structuredClone(climate);

    runSimulation(agents, climate, 30, 50, 42);

    expect(agents).toEqual(originalAgents);
    expect(climate).toEqual(originalClimate);
  });

  it('supports zero initial population', () => {
    const agents = createAgents();
    agents[0].population = 0;

    const result = runSimulation(
      agents,
      createClimate(),
      30,
      50,
      42
    );

    expect(result.steps[0].populations['Gray Wolf'])
      .toBe(0);
  });

  it('supports populations above carrying capacity', () => {
    const agents = createAgents();
    agents[1].population = 20000;

    const result = runSimulation(
      agents,
      createClimate(),
      30,
      50,
      42
    );

    expect(result.steps[0].populations.Elk)
      .toBe(20000);
  });
});