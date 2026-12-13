import type {
  SpeciesAgent,
  ClimateParams,
  Recommendation,
} from './types';

export function generateRecommendations(
  agents: SpeciesAgent[],
  survivalProbs: Record<string, number>,
  ecosystemStability: number,
  climate: ClimateParams,
): Recommendation[] {
  const recommendations: Recommendation[] = [];

  for (const agent of agents) {
    const name = agent.species.name;
    const probability = survivalProbs[name];

    if (
      !Number.isFinite(probability) ||
      probability < 0 ||
      probability > 1
    ) {
      recommendations.push({
        type: 'delay',
        priority: 'high',
        title: `Insufficient results for ${name}`,
        description:
          'A valid endpoint persistence estimate is unavailable. ' +
          'Verify simulation inputs and results.',
      });

      continue;
    }

    const percentage = (probability * 100).toFixed(1);

    recommendations.push({
      type: 'population',
      priority: probability < 0.3
        ? 'high'
        : probability < 0.6
          ? 'medium'
          : 'low',
      title: `Endpoint persistence: ${name}`,
      description:
        `${percentage}% of simulated runs retain at least one ` +
        'individual at the final year. Compare alternative ' +
        'starting populations and parameter assumptions. ' +
        'This estimate does not establish reintroduction viability.',
      metric: probability,
    });

    if (agent.population === 0) {
      recommendations.push({
        type: 'population',
        priority: 'medium',
        title: `Zero initial abundance: ${name}`,
        description:
          'The model treats extinction as absorbing. ' +
          'Without an explicit introduction or migration event, ' +
          'this species cannot recover from zero.',
      });
    }
  }

  recommendations.push({
    type: 'timing',
    priority: ecosystemStability < 0.4
      ? 'high'
      : 'medium',
    title: 'Review population stability',
    description:
      `The representative trajectory has a recent-window ` +
      `stability proxy of ${(ecosystemStability * 100).toFixed(1)}%. ` +
      'This combines persistence and relative abundance ' +
      'variability. It does not measure overall ecosystem health.',
    metric: ecosystemStability,
  });

  if (
    climate.tempChangePerYear !== 0 ||
    climate.precipitationChange !== 1 ||
    climate.extremeEventFrequency > 0
  ) {
    recommendations.push({
      type: 'timing',
      priority: 'medium',
      title: 'Compare alternative climate scenarios',
      description:
        'Repeat the simulation with alternative temperature, ' +
        'precipitation and extreme-event assumptions. ' +
        'Climate response parameters require empirical calibration.',
    });
  }

  recommendations.push({
    type: 'timing',
    priority: 'medium',
    title: 'Validate before conservation decisions',
    description:
      'Compare model predictions with independent field observations. ' +
      'Outputs are exploratory and should not be used alone ' +
      'to authorize wildlife management interventions.',
  });

  const priorities = {
    high: 0,
    medium: 1,
    low: 2,
  };

  return recommendations.sort(
    (a, b) => priorities[a.priority] - priorities[b.priority],
  );
}
