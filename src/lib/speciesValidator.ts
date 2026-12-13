import {
  SIMULATION_LIMITS,
  type ValidationIssue,
  type InputValidationResult,
  isFiniteNumber,
  isNumberInRange,
  isIntegerInRange,
  isNonEmptyString,
  createValidationResult,
} from './simulationValidator';

const VALID_SPECIES_TYPES = [
  'predator',
  'prey',
  'herbivore',
  'omnivore',
  'producer',
];

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isStringArray(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    Array.from(value).every(isNonEmptyString)
  );
}

export function validateSpecies(
  agents: unknown
): InputValidationResult {
  const issues: ValidationIssue[] = [];

  const addIssue = (
    field: string,
    message: string
  ) => {
    issues.push({ field, message });
  };

  if (!Array.isArray(agents)) {
    addIssue('species', 'Species must be an array.');
    return createValidationResult(issues);
  }

  if (
    agents.length < SIMULATION_LIMITS.MIN_SPECIES ||
    agents.length > SIMULATION_LIMITS.MAX_SPECIES
  ) {
    addIssue(
      'species',
      `Provide between ${SIMULATION_LIMITS.MIN_SPECIES} and ${SIMULATION_LIMITS.MAX_SPECIES} species.`
    );

    return createValidationResult(issues);
  }

  const ids = new Set<string>();
  const names = new Set<string>();

  for (let index = 0; index < agents.length; index++) {
    const agent: unknown = agents[index];
    const path = `species[${index}]`;

    if (!isRecord(agent)) {
      addIssue(path, 'Invalid species agent.');
      continue;
    }

    if (!isNonEmptyString(agent.id)) {
      addIssue(`${path}.id`, 'Species ID is required.');
    } else {
      const id = agent.id.trim();

      if (ids.has(id)) {
        addIssue(`${path}.id`, 'Duplicate species ID.');
      }

      ids.add(id);
    }

    if (
      !isIntegerInRange(
        agent.population,
        SIMULATION_LIMITS.MIN_POPULATION,
        SIMULATION_LIMITS.MAX_POPULATION
      )
    ) {
      addIssue(
        `${path}.population`,
        'Population must be a nonnegative integer within supported limits.'
      );
    }

    const traits = agent.species;

    if (!isRecord(traits)) {
      addIssue(`${path}.species`, 'Species traits are required.');
      continue;
    }

    if (!isNonEmptyString(traits.name)) {
      addIssue(`${path}.species.name`, 'Species name is required.');
    } else {
      const name = traits.name.trim().toLowerCase();

      if (names.has(name)) {
        addIssue(`${path}.species.name`, 'Duplicate species name.');
      }

      if (
        Object.prototype.hasOwnProperty.call(
          Object.prototype,
          traits.name
        )
      ) {
        addIssue(
          `${path}.species.name`,
          'Reserved species name.'
        );
      }

      names.add(name);
    }

    if (
      typeof traits.type !== 'string' ||
      !VALID_SPECIES_TYPES.includes(traits.type)
    ) {
      addIssue(`${path}.species.type`, 'Invalid species type.');
    }

    if (
      !isNumberInRange(
        traits.carryingCapacity,
        SIMULATION_LIMITS.MIN_CARRYING_CAPACITY,
        SIMULATION_LIMITS.MAX_CARRYING_CAPACITY
      )
    ) {
      addIssue(
        `${path}.species.carryingCapacity`,
        'Carrying capacity must be positive and within supported limits.'
      );
    }

    for (const field of ['birthRate', 'deathRate']) {
      const value = traits[field];

      if (!isFiniteNumber(value) || value < 0) {
        addIssue(
          `${path}.species.${field}`,
          'Rate must be finite and nonnegative.'
        );
      }
    }

    for (const field of [
      'lifespan',
      'climateTolerance',
      'trophicLevel',
    ]) {
      const value = traits[field];

      if (!isFiniteNumber(value) || value <= 0) {
        addIssue(
          `${path}.species.${field}`,
          'Value must be finite and positive.'
        );
      }
    }

    if (!isFiniteNumber(traits.climateOptimalTemp)) {
      addIssue(
        `${path}.species.climateOptimalTemp`,
        'Temperature must be finite.'
      );
    }

    if (!isStringArray(traits.diet)) {
      addIssue(
        `${path}.species.diet`,
        'Diet must be an array of nonempty strings.'
      );
    }

    if (!isStringArray(traits.habitatPreference)) {
      addIssue(
        `${path}.species.habitatPreference`,
        'Habitat preferences must be an array of nonempty strings.'
      );
    }
  }

  return createValidationResult(issues);
}
