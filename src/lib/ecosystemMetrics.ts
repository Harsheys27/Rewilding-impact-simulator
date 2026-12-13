import type { SimulationStep } from './types';

export function calculatePersistence(
  populations: readonly number[],
): number {
  if (populations.length === 0) return 0;

  return populations.filter(
    population => population >= 1,
  ).length / populations.length;
}

export function calculateTemporalStability(
  populations: readonly number[],
): number {
  if (populations.length === 0) return 0;

  const maximum = Math.max(...populations);

  if (maximum <= 0) return 0;

  const normalized = populations.map(
    population => population / maximum,
  );

  const mean = normalized.reduce(
    (total, value) => total + value, 0,
  ) / normalized.length;

  const variance = normalized.reduce(
    (total, value) => total + (value - mean) ** 2, 0,
  ) / normalized.length;

  const coefficientOfVariation =
    Math.sqrt(variance) / mean;

  return 1 / (1 + coefficientOfVariation);
}

export function calculateEcosystemStability(
  steps: readonly SimulationStep[],
  speciesNames: readonly string[],
  windowYears: number = 10,
): number {
  if (
    steps.length === 0 ||
    speciesNames.length === 0 ||
    !Number.isInteger(windowYears) ||
    windowYears < 1
  ) return 0;

  const recent = steps.slice(-windowYears);

  const scores = speciesNames.map(name => {
    const populations = recent.map(
      step => step.populations[name] ?? 0,
    );

    const persistence = calculatePersistence(populations);
    const stability = calculateTemporalStability(populations);

    return persistence * stability;
  });

  return scores.reduce(
    (total, value) => total + value, 0,
  ) / scores.length;
}
