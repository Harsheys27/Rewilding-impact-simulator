import { describe, expect, it } from 'vitest';
import { validateGeneticFitness } from './geneticFitnessValidator';

function createFitness() {
  return {
    climateResilience: 0.6,
    diseaseResistance: 0.7,
    reproductiveSuccess: 0.8,
    overall: 0.7,
  };
}

const fields = [
  'climateResilience',
  'diseaseResistance',
  'reproductiveSuccess',
  'overall',
] as const;

describe('Genetic fitness validation', () => {
  it('accepts valid fitness values', () => {
    expect(validateGeneticFitness(createFitness()).valid)
      .toBe(true);
  });

  it.each([0, 0.5, 1])(
    'accepts supported fitness value %s',
    value => {
      expect(
        validateGeneticFitness({
          climateResilience: value,
          diseaseResistance: value,
          reproductiveSuccess: value,
          overall: value,
        }).valid
      ).toBe(true);
    }
  );

  it.each([null, undefined, [], 42, 'fitness'])(
    'rejects malformed fitness: %s',
    value => {
      expect(validateGeneticFitness(value).valid)
        .toBe(false);
    }
  );

  describe.each(fields)('%s validation', field => {
    it.each([
      -0.1,
      1.1,
      NaN,
      Infinity,
      -Infinity,
      null,
      undefined,
      '0.5',
      true,
    ])('rejects invalid value %s', value => {
      const fitness = {
        ...createFitness(),
        [field]: value,
      };

      expect(validateGeneticFitness(fitness).valid)
        .toBe(false);
    });

    it('rejects missing fields', () => {
      const fitness: Record<string, unknown> =
        createFitness();

      delete fitness[field];

      expect(validateGeneticFitness(fitness).valid)
        .toBe(false);
    });
  });

  it('collects multiple validation issues', () => {
    const result = validateGeneticFitness({
      climateResilience: -1,
      diseaseResistance: 2,
      reproductiveSuccess: NaN,
      overall: Infinity,
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toHaveLength(4);
  });

  it('supports nested field paths', () => {
    const result = validateGeneticFitness(
      {
        ...createFitness(),
        climateResilience: -1,
      },
      'species[0].geneticFitness'
    );

    expect(result.issues[0].field).toBe(
      'species[0].geneticFitness.climateResilience'
    );
  });

  it('does not mutate fitness inputs', () => {
    const fitness = createFitness();
    const original = { ...fitness };

    validateGeneticFitness(fitness);

    expect(fitness).toEqual(original);
  });
});
