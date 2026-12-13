import { describe, expect, it } from 'vitest';
import { validateClimate } from './climateValidator';

function createClimate() {
  return {
    scenario: 'current',
    baseTemp: 6,
    tempChangePerYear: 0.02,
    precipitationChange: 1,
    extremeEventFrequency: 2,
  };
}

describe('Climate object validation', () => {
  it('accepts valid climate parameters', () => {
    expect(validateClimate(createClimate()).valid)
      .toBe(true);
  });

  it.each([null, undefined, [], 42, 'climate'])(
    'rejects malformed climate input: %s',
    value => {
      expect(validateClimate(value).valid)
        .toBe(false);
    }
  );
});

describe('Climate scenario validation', () => {
  it.each(['current', 'rcp45', 'rcp85'])(
    'accepts supported scenario %s',
    scenario => {
      expect(
        validateClimate({
          ...createClimate(),
          scenario,
        }).valid
      ).toBe(true);
    }
  );

  it.each(['', 'unknown', 'rcp26', null, undefined, 42])(
    'rejects unsupported scenario %s',
    scenario => {
      expect(
        validateClimate({
          ...createClimate(),
          scenario,
        }).valid
      ).toBe(false);
    }
  );
});

describe('Temperature validation', () => {
  const fields = [
    'baseTemp',
    'tempChangePerYear',
  ] as const;

  describe.each(fields)('%s', field => {
    it.each([-20, 0, 0.02, 35])(
      'accepts finite value %s',
      value => {
        expect(
          validateClimate({
            ...createClimate(),
            [field]: value,
          }).valid
        ).toBe(true);
      }
    );

    it.each([
      NaN,
      Infinity,
      -Infinity,
      null,
      undefined,
      '20',
      true,
    ])('rejects invalid value %s', value => {
      expect(
        validateClimate({
          ...createClimate(),
          [field]: value,
        }).valid
      ).toBe(false);
    });
  });
});

describe('Nonnegative climate parameters', () => {
  const fields = [
    'precipitationChange',
    'extremeEventFrequency',
  ] as const;

  describe.each(fields)('%s', field => {
    it.each([0, 0.5, 1, 2, 10])(
      'accepts nonnegative value %s',
      value => {
        expect(
          validateClimate({
            ...createClimate(),
            [field]: value,
          }).valid
        ).toBe(true);
      }
    );

    it.each([
      -1,
      -0.1,
      NaN,
      Infinity,
      -Infinity,
      null,
      undefined,
      '1',
      true,
    ])('rejects invalid value %s', value => {
      expect(
        validateClimate({
          ...createClimate(),
          [field]: value,
        }).valid
      ).toBe(false);
    });
  });
});

describe('Climate validation behaviour', () => {
  it('collects multiple validation issues', () => {
    const result = validateClimate({
      scenario: 'invalid',
      baseTemp: NaN,
      tempChangePerYear: Infinity,
      precipitationChange: -1,
      extremeEventFrequency: -1,
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toHaveLength(5);
  });

  it('returns structured field paths', () => {
    const result = validateClimate({
      ...createClimate(),
      baseTemp: NaN,
    });

    expect(result.issues[0].field)
      .toBe('climate.baseTemp');
  });

  it('supports custom field paths', () => {
    const result = validateClimate(
      {
        ...createClimate(),
        precipitationChange: -1,
      },
      'config.climate'
    );

    expect(result.issues[0].field)
      .toBe('config.climate.precipitationChange');
  });

  it('does not mutate climate inputs', () => {
    const climate = createClimate();
    const original = { ...climate };

    validateClimate(climate);

    expect(climate).toEqual(original);
  });
});