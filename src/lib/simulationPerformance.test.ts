import { describe, it, expect } from 'vitest';
import { runSimulation } from './simulationEngine';
import { createSpeciesAgent } from './dataPipeline';
import { createSeededRandom } from './random';
import type { SpeciesAgent, ClimateParams } from './types';

const seed = 42;
const random = createSeededRandom(seed);

const agents = [
  createSpeciesAgent('Gray Wolf', 30, false, random),
  createSpeciesAgent('Elk', 8000, false, random),
  createSpeciesAgent('Beaver', 200, false, random),
].filter((agent): agent is SpeciesAgent => agent !== null);

const climate: ClimateParams = {
  scenario: 'current',
  baseTemp: 6,
  tempChangePerYear: 0.02,
  precipitationChange: 1,
  extremeEventFrequency: 2,
};

const workloads = [
  { name: 'Small', years: 10, runs: 10, samples: 10 },
  { name: 'Standard', years: 30, runs: 50, samples: 10 },
  { name: 'Large', years: 100, runs: 200, samples: 5 },
  { name: 'Stress', years: 500, runs: 1000, samples: 3 },
];

describe('Simulation performance verification', () => {
  for (const workload of workloads) {
    it(workload.name, () => {
      const times: number[] = [];

      for (let i = 0; i < workload.samples; i++) {
        const start = performance.now();

        const result = runSimulation(
          agents,
          climate,
          workload.years,
          workload.runs,
          seed,
        );

        times.push(performance.now() - start);

        expect(result.steps)
          .toHaveLength(workload.years + 1);

        expect(result.uncertaintyBands)
          .toHaveLength(
            (workload.years + 1) * agents.length,
          );

        for (const step of result.steps) {
          for (const population of Object.values(step.populations)) {
            expect(Number.isFinite(population)).toBe(true);
            expect(population).toBeGreaterThanOrEqual(0);
          }
        }
      }

      const sorted = [...times].sort((a, b) => a - b);

      const mean =
        times.reduce((a, b) => a + b, 0) / times.length;

      const middle = Math.floor(sorted.length / 2);

      const median = sorted.length % 2 === 0
        ? (sorted[middle - 1] + sorted[middle]) / 2
        : sorted[middle];

      console.log({
        workload: workload.name,
        years: workload.years,
        runs: workload.runs,
        samples: workload.samples,
        meanMs: mean.toFixed(3),
        medianMs: median.toFixed(3),
        minMs: sorted[0].toFixed(3),
        maxMs: sorted[sorted.length - 1].toFixed(3),
      });
    }, 120_000);
  }
});
