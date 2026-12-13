import { describe, it, expect } from 'vitest';
import {
  calculatePersistence,
  calculateTemporalStability,
  calculateEcosystemStability,
} from './ecosystemMetrics';
import { generateRecommendations } from './recommendationEngine';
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

function createWolf() {
  return createSpeciesAgent(
    'Gray Wolf', 30, false, createSeededRandom(42),
  )!;
}

function step(
  year: number,
  populations: Record<string, number>,
): SimulationStep {
  return {
    year,
    populations,
    ecosystemHealth: 1,
    temperature: 6,
    extinctions: [],
  };
}

describe('Species persistence', () => {
  it('returns zero for empty populations', () => {
    expect(calculatePersistence([])).toBe(0);
  });

  it('returns one when every species persists', () => {
    expect(calculatePersistence([1, 100, 10000])).toBe(1);
  });

  it('returns zero for complete extinction', () => {
    expect(calculatePersistence([0, 0, 0])).toBe(0);
  });

  it('calculates partial persistence', () => {
    expect(calculatePersistence([0, 10, 20, 0])).toBe(0.5);
  });

  it('treats subindividual abundance as extinct', () => {
    expect(calculatePersistence([0.99, 1])).toBe(0.5);
  });
});

describe('Temporal stability', () => {
  it('returns zero for an empty trajectory', () => {
    expect(calculateTemporalStability([])).toBe(0);
  });

  it('returns zero for extinct populations', () => {
    expect(calculateTemporalStability([0, 0, 0])).toBe(0);
  });

  it('returns one for constant positive abundance', () => {
    expect(calculateTemporalStability([100, 100, 100])).toBe(1);
  });

  it('penalizes population variability', () => {
    expect(calculateTemporalStability([10, 100, 10]))
      .toBeLessThan(1);
  });

  it('is independent of population scale', () => {
    expect(calculateTemporalStability([10, 20, 30]))
      .toBeCloseTo(
        calculateTemporalStability([100, 200, 300]),
        10,
      );
  });

  it('handles large finite populations', () => {
    expect(Number.isFinite(
      calculateTemporalStability([1e300, 2e300, 3e300]),
    )).toBe(true);
  });

  it('returns bounded values', () => {
    const score = calculateTemporalStability([0, 10, 1000]);

    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(1);
  });
});

describe('Ecosystem stability', () => {
  it('returns zero without simulation steps', () => {
    expect(calculateEcosystemStability([], ['Wolf'])).toBe(0);
  });

  it('returns zero without species', () => {
    expect(calculateEcosystemStability(
      [step(0, { Wolf: 10 })], [],
    )).toBe(0);
  });

  it('does not penalize different species abundances', () => {
    const steps = [
      step(0, { Wolf: 10, Elk: 10000 }),
      step(1, { Wolf: 10, Elk: 10000 }),
    ];

    expect(calculateEcosystemStability(
      steps, ['Wolf', 'Elk'],
    )).toBe(1);
  });

  it('penalizes extinct species', () => {
    const steps = [
      step(0, { Wolf: 0, Elk: 100 }),
      step(1, { Wolf: 0, Elk: 100 }),
    ];

    expect(calculateEcosystemStability(
      steps, ['Wolf', 'Elk'],
    )).toBe(0.5);
  });

  it('uses the specified recent window', () => {
    const steps = [
      step(0, { Wolf: 1000 }),
      step(1, { Wolf: 10 }),
      step(2, { Wolf: 10 }),
    ];

    expect(calculateEcosystemStability(
      steps, ['Wolf'], 2,
    )).toBe(1);
  });
});

describe('Evidence-aware recommendations', () => {
  it('reports endpoint persistence', () => {
    const recommendations = generateRecommendations(
      [createWolf()], { 'Gray Wolf': 0.8 }, 0.9, climate,
    );

    expect(recommendations).toContainEqual(
      expect.objectContaining({
        title: 'Endpoint persistence: Gray Wolf',
        metric: 0.8,
      }),
    );
  });

  it('prioritizes low persistence for review', () => {
    const recommendations = generateRecommendations(
      [createWolf()], { 'Gray Wolf': 0.1 }, 0.9, climate,
    );

    expect(recommendations[0].priority).toBe('high');
  });

  it('does not authorize reintroduction', () => {
    const recommendations = generateRecommendations(
      [createWolf()], { 'Gray Wolf': 1 }, 1, climate,
    );

    expect(recommendations.some(
      recommendation => recommendation.type === 'proceed',
    )).toBe(false);
  });

  it('does not prescribe genetic interventions', () => {
    const recommendations = generateRecommendations(
      [createWolf()], { 'Gray Wolf': 0.4 }, 0.5,
      { ...climate, scenario: 'rcp85' },
    );

    expect(recommendations.some(
      recommendation => recommendation.type === 'genetic',
    )).toBe(false);
  });

  it('reports missing persistence estimates', () => {
    const recommendations = generateRecommendations(
      [createWolf()], {}, 0.5, climate,
    );

    expect(recommendations[0].title)
      .toBe('Insufficient results for Gray Wolf');
  });

  it('identifies zero initial abundance', () => {
    const agent = createWolf();
    agent.population = 0;

    const recommendations = generateRecommendations(
      [agent], { 'Gray Wolf': 0 }, 0, climate,
    );

    expect(recommendations.some(
      recommendation =>
        recommendation.title === 'Zero initial abundance: Gray Wolf',
    )).toBe(true);
  });

  it('includes scientific validation guidance', () => {
    const recommendations = generateRecommendations(
      [createWolf()], { 'Gray Wolf': 1 }, 1, climate,
    );

    expect(recommendations.some(
      recommendation =>
        recommendation.title === 'Validate before conservation decisions',
    )).toBe(true);
  });
});

describe('Final engine integration', () => {
  it('returns bounded ecosystem metrics', () => {
    const result = runSimulation(
      [createWolf()], climate, 100, 20, 42,
    );

    expect(result.ecosystemStability)
      .toBeGreaterThanOrEqual(0);

    expect(result.ecosystemStability)
      .toBeLessThanOrEqual(1);

    for (const record of result.steps) {
      expect(record.ecosystemHealth)
        .toBeGreaterThanOrEqual(0);

      expect(record.ecosystemHealth)
        .toBeLessThanOrEqual(1);
    }
  });

  it('reports zero stability after complete extinction', () => {
    const agent = createWolf();
    agent.population = 0;

    const result = runSimulation(
      [agent], climate, 30, 10, 42,
    );

    expect(result.ecosystemStability).toBe(0);
  });

  it('preserves deterministic complete results', () => {
    const agents = [createWolf()];

    expect(runSimulation(agents, climate, 30, 20, 42))
      .toEqual(runSimulation(agents, climate, 30, 20, 42));
  });
});
