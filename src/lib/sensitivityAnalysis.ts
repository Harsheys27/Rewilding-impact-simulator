import {
  runYellowstoneHindcast,
  HINDCAST_CONFIG,
} from './historicalHindcast';

import { calculateHindcastMetrics } from './hindcastMetrics';
import { partitionObservations } from './parameterCalibration';

export const SENSITIVITY_LEVELS = [
  0.5, 0.75, 1, 1.25, 1.5,
] as const;

export type SensitivityParameter =
  'birthMultiplier' | 'mortalityMultiplier';

export function runSensitivityAnalysis(
  seed: number = HINDCAST_CONFIG.seed,
  runs: number = HINDCAST_CONFIG.monteCarloRuns,
) {
  const original = runYellowstoneHindcast(seed, runs);

  const baselinePopulation =
    original.timeline[original.timeline.length - 1].predicted;

  const parameters: SensitivityParameter[] = [
    'birthMultiplier',
    'mortalityMultiplier',
  ];

  const experiments = parameters.flatMap(parameter =>
    SENSITIVITY_LEVELS.map(multiplier => {
      const overrides = {
        birthMultiplier: 1,
        mortalityMultiplier: 1,
        [parameter]: multiplier,
      };

      const result = runYellowstoneHindcast(
        seed,
        runs,
        overrides,
      );

      const endpoint =
        result.timeline[result.timeline.length - 1];

      const split = partitionObservations(result.timeline);

      const training = calculateHindcastMetrics(
        split.training,
      );

      return {
        parameter,
        multiplier,
        finalPopulation: endpoint.predicted,
        lower90: endpoint.lower5,
        upper90: endpoint.upper95,
        absoluteChange:
          endpoint.predicted - baselinePopulation,
        percentageChange:
          baselinePopulation > 0
            ? (
                (endpoint.predicted - baselinePopulation) /
                baselinePopulation
              ) * 100
            : null,
        trainingMae: training.mae,
      };
    }),
  );

  return {
    seed,
    runs,
    baselinePopulation,
    experiments,
    summaries: parameters.map(parameter => {
      const points = experiments.filter(
        point => point.parameter === parameter,
      );

      const populations = points.map(
        point => point.finalPopulation,
      );

      const minimum = Math.min(...populations);
      const maximum = Math.max(...populations);

      return {
        parameter,
        minimum,
        maximum,
        populationRange: maximum - minimum,
      };
    }),
    limitations: [
      'One-at-a-time sensitivity analysis.',
      'Parameter interactions are not isolated by this experiment.',
      'Multiplier ranges are experimental, not confidence intervals.',
      'Sensitivity does not establish causal effects in real ecosystems.',
    ],
  };
}
