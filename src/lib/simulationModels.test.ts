import { describe, it, expect } from 'vitest';
import {
  annualEventProbability,
  climateResponse,
  isExtinct,
  quantile,
  selectRepresentativeRun,
} from './simulationModels';
import { createSpeciesAgent } from './dataPipeline';
import { createSeededRandom } from './random';
import { runSimulation } from './simulationEngine';
import type { ClimateParams, SimulationStep } from './types';

const climate: ClimateParams = {
  scenario: 'current',
  baseTemp: 6,
  tempChangePerYear: 0.02,
  precipitationChange: 1,
  extremeEventFrequency: 2,
};

function wolf() {
  return createSpeciesAgent(
    'Gray Wolf', 30, false, createSeededRandom(42),
  )!;
}

describe('Annual extreme-event probability', () => {
  it('returns zero for no events', () => {
    expect(annualEventProbability(0)).toBe(0);
  });

  it('converts decadal frequency to annual probability', () => {
    expect(annualEventProbability(2))
      .toBeCloseTo(0.1812692469, 8);
  });

  it('remains bounded at extreme frequencies', () => {
    expect(annualEventProbability(1e10)).toBe(1);
  });

  it('increases with frequency', () => {
    expect(annualEventProbability(8))
      .toBeGreaterThan(annualEventProbability(2));
  });
});

describe('Climate response', () => {
  it('returns one at optimal conditions', () => {
    const agent = wolf();

    expect(climateResponse(
      agent, climate, agent.species.climateOptimalTemp,
    )).toBe(1);
  });

  it('reduces reproduction under thermal stress', () => {
    const agent = wolf();

    expect(climateResponse(
      agent, climate, agent.species.climateOptimalTemp + 20,
    )).toBeLessThan(1);
  });

  it('responds symmetrically to temperature deviation', () => {
    const agent = wolf();
    const optimal = agent.species.climateOptimalTemp;

    expect(climateResponse(agent, climate, optimal + 5))
      .toBeCloseTo(
        climateResponse(agent, climate, optimal - 5), 10,
      );
  });

  it('reduces reproduction under drought', () => {
    const agent = wolf();

    expect(climateResponse(
      agent,
      { ...climate, precipitationChange: 0.5 },
      agent.species.climateOptimalTemp,
    )).toBeLessThan(1);
  });

  it('handles zero precipitation', () => {
    expect(climateResponse(
      wolf(),
      { ...climate, precipitationChange: 0 },
      6,
    )).toBe(0);
  });

  it('remains finite under extreme temperatures', () => {
    expect(climateResponse(wolf(), climate, 1e100))
      .toBe(0);
  });
});

describe('Monte Carlo statistics', () => {
  it('calculates an odd-sample median', () => {
    expect(quantile([1, 3, 5], 0.5)).toBe(3);
  });

  it('calculates an even-sample median', () => {
    expect(quantile([1, 3, 5, 7], 0.5)).toBe(4);
  });

  it('interpolates the lower percentile', () => {
    expect(quantile([0, 100], 0.05)).toBeCloseTo(5);
  });

  it('interpolates the upper percentile', () => {
    expect(quantile([0, 100], 0.95)).toBeCloseTo(95);
  });

  it('supports one observation', () => {
    expect(quantile([42], 0.95)).toBe(42);
  });

  it('sorts unsorted samples', () => {
    expect(quantile([9, 1, 5], 0.5)).toBe(5);
  });

  it('does not mutate samples', () => {
    const values = [9, 1, 5];
    quantile(values, 0.5);
    expect(values).toEqual([9, 1, 5]);
  });

  it('rejects empty samples', () => {
    expect(() => quantile([], 0.5)).toThrow();
  });

  it('rejects nonfinite observations', () => {
    expect(() => quantile([1, Infinity], 0.5)).toThrow();
  });

  it('rejects invalid probabilities', () => {
    expect(() => quantile([1, 2], 1.5)).toThrow();
  });

  it('selects an actual representative trajectory', () => {
    function run(population: number): SimulationStep[] {
      return [{
        year: 0,
        populations: { Wolf: population },
        ecosystemHealth: 1,
        temperature: 6,
        extinctions: [],
      }];
    }

    const runs = [run(20), run(1000), run(10)];

    expect(selectRepresentativeRun(runs, ['Wolf']))
      .toBe(runs[0]);
  });
});

describe('Extinction and survival', () => {
  it('classifies zero as extinct', () => {
    expect(isExtinct(0)).toBe(true);
  });

  it('classifies subindividual abundance as extinct', () => {
    expect(isExtinct(0.99)).toBe(true);
  });

  it('classifies one individual as persistent', () => {
    expect(isExtinct(1)).toBe(false);
  });

  it('keeps extinction absorbing', () => {
    const agent = wolf();
    agent.population = 0;

    const result = runSimulation(
      [agent], climate, 50, 10, 42,
    );

    expect(result.survivalProbabilities['Gray Wolf']).toBe(0);

    expect(result.steps.every(
      step => step.populations['Gray Wolf'] === 0,
    )).toBe(true);
  });

  it('keeps uncertainty intervals ordered', () => {
    const result = runSimulation(
      [wolf()], climate, 30, 20, 42,
    );

    for (const band of result.uncertaintyBands) {
      expect(band.lower5).toBeLessThanOrEqual(band.lower25);
      expect(band.lower25).toBeLessThanOrEqual(band.upper75);
      expect(band.upper75).toBeLessThanOrEqual(band.upper95);
    }
  });
});
