import { describe, expect, it } from 'vitest';
import { validateSpecies } from './speciesValidator';
import { createSpeciesAgent } from './dataPipeline';
import { createSeededRandom } from './random';
import { SIMULATION_LIMITS } from './simulationValidator';

function createAgent(
  name = 'Gray Wolf',
  population = 30
) {
  const agent = createSpeciesAgent(
    name,
    population,
    false,
    createSeededRandom(42)
  );

  if (!agent) {
    throw new Error(`Unknown test species: ${name}`);
  }

  return agent;
}

describe('Species collection validation', () => {
  it('accepts a valid species', () => {
    expect(validateSpecies([createAgent()]).valid)
      .toBe(true);
  });

  it('accepts multiple distinct species', () => {
    const agents = [
      createAgent('Gray Wolf', 30),
      createAgent('Elk', 8000),
      createAgent('Beaver', 200),
    ];

    expect(validateSpecies(agents).valid).toBe(true);
  });

  it('rejects an empty species list', () => {
    expect(validateSpecies([]).valid).toBe(false);
  });

  it.each([null, undefined, {}, 'Gray Wolf', 42])(
    'rejects invalid collections: %s',
    value => {
      expect(validateSpecies(value).valid).toBe(false);
    }
  );

  it('rejects excessive species counts', () => {
    const agents = Array.from(
      { length: SIMULATION_LIMITS.MAX_SPECIES + 1 },
      () => createAgent()
    );

    expect(validateSpecies(agents).valid).toBe(false);
  });

  it('rejects malformed agents', () => {
    expect(validateSpecies([null]).valid).toBe(false);
  });

  it('rejects missing species traits', () => {
    const agent = {
      ...createAgent(),
      species: null,
    };

    expect(validateSpecies([agent]).valid).toBe(false);
  });
});

describe('Species identity validation', () => {
  it('rejects duplicate IDs', () => {
    const first = createAgent('Gray Wolf');
    const second = createAgent('Elk');

    second.id = first.id;

    expect(validateSpecies([first, second]).valid)
      .toBe(false);
  });

  it('rejects duplicate species names', () => {
    const first = createAgent();
    const second = createAgent();

    second.id = 'another-wolf';

    expect(validateSpecies([first, second]).valid)
      .toBe(false);
  });

  it('rejects case-insensitive duplicate names', () => {
    const first = createAgent();
    const second = createAgent();

    second.id = 'another-wolf';
    second.species.name = 'gray wolf';

    expect(validateSpecies([first, second]).valid)
      .toBe(false);
  });

  it('rejects empty IDs', () => {
    const agent = createAgent();
    agent.id = '';

    expect(validateSpecies([agent]).valid).toBe(false);
  });

  it('rejects blank species names', () => {
    const agent = createAgent();
    agent.species.name = '   ';

    expect(validateSpecies([agent]).valid).toBe(false);
  });

  it.each([
    '__proto__',
    'constructor',
    'toString',
  ])('rejects reserved names: %s', name => {
    const agent = createAgent();
    agent.species.name = name;

    expect(validateSpecies([agent]).valid).toBe(false);
  });
});

describe('Population validation', () => {
  it.each([0, 1, 30, 1000, 1_000_000_000])(
    'accepts population %s',
    population => {
      expect(
        validateSpecies([
          createAgent('Gray Wolf', population),
        ]).valid
      ).toBe(true);
    }
  );

  it.each([
    -1,
    -100,
    1.5,
    NaN,
    Infinity,
    -Infinity,
    1_000_000_001,
  ])('rejects population %s', population => {
    expect(
      validateSpecies([
        createAgent('Gray Wolf', population),
      ]).valid
    ).toBe(false);
  });

  it('permits population above carrying capacity', () => {
    const agent = createAgent('Elk', 20000);

    expect(agent.population)
      .toBeGreaterThan(agent.species.carryingCapacity);

    expect(validateSpecies([agent]).valid).toBe(true);
  });
});

describe('Biological parameter validation', () => {
  it.each([0, -1, NaN, Infinity, 1_000_000_001])(
    'rejects carrying capacity %s',
    capacity => {
      const agent = createAgent();
      agent.species.carryingCapacity = capacity;

      expect(validateSpecies([agent]).valid)
        .toBe(false);
    }
  );

  it.each(['birthRate', 'deathRate'] as const)(
    'rejects negative %s',
    field => {
      const agent = createAgent();
      agent.species[field] = -0.1;

      expect(validateSpecies([agent]).valid)
        .toBe(false);
    }
  );

  it.each([
    'lifespan',
    'climateTolerance',
    'trophicLevel',
  ] as const)('rejects zero %s', field => {
    const agent = createAgent();
    agent.species[field] = 0;

    expect(validateSpecies([agent]).valid)
      .toBe(false);
  });

  it('rejects nonfinite temperature', () => {
    const agent = createAgent();
    agent.species.climateOptimalTemp = NaN;

    expect(validateSpecies([agent]).valid).toBe(false);
  });

  it('accepts negative temperatures', () => {
    const agent = createAgent();
    agent.species.climateOptimalTemp = -20;

    expect(validateSpecies([agent]).valid).toBe(true);
  });

  it('rejects invalid species categories', () => {
    const agent = createAgent();

    const invalid = {
      ...agent,
      species: {
        ...agent.species,
        type: 'invalid',
      },
    };

    expect(validateSpecies([invalid]).valid)
      .toBe(false);
  });

  it('rejects invalid diet entries', () => {
    const agent = createAgent();
    agent.species.diet = ['Elk', ''];

    expect(validateSpecies([agent]).valid).toBe(false);
  });

  it('rejects invalid habitat entries', () => {
    const agent = createAgent();
    agent.species.habitatPreference = [''];

    expect(validateSpecies([agent]).valid).toBe(false);
  });
});

describe('Validation behaviour', () => {
  it('returns structured validation issues', () => {
    const result = validateSpecies([
      createAgent('Gray Wolf', -10),
    ]);

    expect(result.valid).toBe(false);

    expect(result.issues).toContainEqual({
      field: 'species[0].population',
      message: expect.any(String),
    });
  });

  it('collects multiple validation issues', () => {
    const agent = createAgent();

    agent.id = '';
    agent.population = -1;
    agent.species.carryingCapacity = 0;

    const result = validateSpecies([agent]);

    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThanOrEqual(3);
  });

  it('does not mutate input agents', () => {
    const agents = [createAgent()];
    const original = structuredClone(agents);

    validateSpecies(agents);

    expect(agents).toEqual(original);
  });
});