import type { SpeciesAgent, TrophicInteraction } from './types';

export const ECOLOGICAL_PARAMETERS = Object.freeze({
  MAX_PREDATOR_BIRTH_BENEFIT: 0.5,
  MAX_PREDATION_MORTALITY: 0.2,
  MAX_COMPETITION_MORTALITY: 0.1,
  HALF_SATURATION_DENSITY: 0.5,
});

export interface EcologicalEffect {
  readonly birthMultiplier: number;
  readonly additionalMortality: number;
}

export function consumes(
  consumer: SpeciesAgent,
  resource: SpeciesAgent,
): boolean {
  return consumer.id !== resource.id &&
    consumer.species.trophicLevel >
      resource.species.trophicLevel &&
    consumer.species.diet.some(
      food => food.trim().toLowerCase() ===
        resource.species.name.trim().toLowerCase(),
    );
}

export function competes(
  first: SpeciesAgent,
  second: SpeciesAgent,
): boolean {
  return first.id !== second.id &&
    first.species.type === second.species.type &&
    first.species.trophicLevel ===
      second.species.trophicLevel;
}

function saturation(
  population: number,
  capacity: number,
): number {
  const half =
    capacity * ECOLOGICAL_PARAMETERS.HALF_SATURATION_DENSITY;

  if (population <= 0) return 0;

  return 1 / (1 + half / population);
}

export function calculateEcologicalEffects(
  agents: readonly SpeciesAgent[],
): readonly EcologicalEffect[] {
  return Object.freeze(agents.map(agent => {
    let foodAvailability = 0;
    let predationPressure = 0;
    let competitionPressure = 0;
    let foodSources = 0;

    for (const other of agents) {
      if (other.id === agent.id) continue;

      const density = saturation(
        other.population,
        other.species.carryingCapacity,
      );

      if (consumes(agent, other)) {
        foodAvailability += density;
        foodSources++;
      }

      if (consumes(other, agent)) {
        predationPressure += density;
      }

      if (competes(agent, other)) {
        competitionPressure += density;
      }
    }

    const foodBenefit = foodSources > 0
      ? foodAvailability / foodSources
      : 0;

    const birthMultiplier =
      1 + ECOLOGICAL_PARAMETERS.MAX_PREDATOR_BIRTH_BENEFIT *
        foodBenefit;

    const additionalMortality =
      ECOLOGICAL_PARAMETERS.MAX_PREDATION_MORTALITY *
        (1 - Math.exp(-predationPressure)) +
      ECOLOGICAL_PARAMETERS.MAX_COMPETITION_MORTALITY *
        (1 - Math.exp(-competitionPressure));

    return Object.freeze({
      birthMultiplier,
      additionalMortality,
    });
  }));
}

export function describeEcologicalInteractions(
  agents: readonly SpeciesAgent[],
): TrophicInteraction[] {
  const interactions: TrophicInteraction[] = [];

  for (const agent of agents) {
    for (const other of agents) {
      if (consumes(agent, other)) {
        interactions.push({
          source: agent.species.name,
          target: other.species.name,
          type: 'predation',
          strength:
            ECOLOGICAL_PARAMETERS.MAX_PREDATION_MORTALITY,
        });
      } else if (competes(agent, other)) {
        interactions.push({
          source: agent.species.name,
          target: other.species.name,
          type: 'competition',
          strength:
            ECOLOGICAL_PARAMETERS.MAX_COMPETITION_MORTALITY,
        });
      }
    }
  }

  return interactions;
}
