import { describe, expect, it } from 'vitest';

import {
  SPECIES_REGISTRY,
  getSpeciesTaxonomy,
  getSpeciesOccurrenceEvidence,
} from './registry';

import {
  getSpeciesParameters,
  getAllSpeciesParameters,
  getParameterCoverage,
} from './parameters';

import {
  getAvailableSpecies,
  getSpeciesTraits,
} from '../../lib/dataPipeline';

describe('GBIF species registry', () => {
  it('contains eight retrieved species', () => {
    expect(SPECIES_REGISTRY).toHaveLength(8);
  });

  it('has unique common names', () => {
    expect(
      new Set(SPECIES_REGISTRY.map(r => r.commonName)).size,
    ).toBe(8);
  });

  it('preserves species-level taxonomy', () => {
    for (const record of SPECIES_REGISTRY) {
      expect(record.rank).toBe('SPECIES');
      expect(record.kingdom).toBe('Animalia');
      expect(record.acceptedScientificName).toBeTruthy();
    }
  });

  it('distinguishes matched and accepted ranks', () => {
    const elk = getSpeciesTaxonomy('Elk');

    expect(elk?.rank).toBe('SPECIES');
    expect(elk?.acceptedRank).toBe('SUBSPECIES');
    expect(elk?.taxonomyIssues).toContain('NAME_PARENT_MISMATCH');
  });

  it('excludes unresolved elk occurrence evidence', () => {
    const elk = getSpeciesTaxonomy('Elk');

    expect(elk?.mappingResolved).toBe(false);
    expect(elk?.occurrenceEvidenceUsable).toBe(false);
    expect(elk?.occurrenceRecordCount).toBe(3967);
    expect(getSpeciesOccurrenceEvidence('Elk')).toBeUndefined();
  });

  it('exposes seven resolved species mappings', () => {
    const resolved = SPECIES_REGISTRY.filter(r => r.mappingResolved);

    expect(resolved).toHaveLength(7);

    for (const record of resolved) {
      expect(record.acceptedRank).toBe('SPECIES');
      expect(record.occurrenceEvidenceUsable).toBe(true);
    }
  });

  it('excludes unresolved records from usable totals', () => {
    const total = SPECIES_REGISTRY.reduce(
      (sum, record) =>
        sum + (getSpeciesOccurrenceEvidence(record.commonName)?.count ?? 0),
      0,
    );

    expect(total).toBe(10709);
  });

  it('preserves the elk synonym mapping', () => {
    const elk = getSpeciesTaxonomy('Elk');

    expect(elk?.matchedTaxonKey).toBe(8600904);
    expect(elk?.acceptedTaxonKey).toBe(4262380);
    expect(elk?.taxonomicStatus).toBe('SYNONYM');
  });

  it('preserves retrieved occurrence counts', () => {
    const expected = {
      'Gray Wolf': 859,
      Beaver: 65,
      'Grizzly Bear': 1354,
      Bison: 7949,
      Lynx: 0,
      'Snowshoe Hare': 104,
      'Red Fox': 378,
    };

    for (const [name, count] of Object.entries(expected)) {
      expect(
        getSpeciesOccurrenceEvidence(name)?.count,
      ).toBe(count);
    }
  });

  it('does not interpret occurrence counts as abundance', () => {
    for (const record of SPECIES_REGISTRY) {
      const evidence = getSpeciesOccurrenceEvidence(
        record.commonName,
      );

      if (!record.occurrenceEvidenceUsable) {
        expect(evidence).toBeUndefined();
        continue;
      }

      expect(evidence?.unit).toBe('records');
      expect(evidence?.metric).toBe(
        'occurrence_record_count',
      );
    }
  });

  it('preserves zero records without declaring absence', () => {
    const lynx = getSpeciesOccurrenceEvidence('Lynx');

    expect(lynx?.count).toBe(0);
    expect(lynx?.limitations).toContain(
      'Zero records do not establish species absence.',
    );
  });

  it('returns undefined for unsupported taxa', () => {
    expect(getSpeciesTaxonomy('Unknown')).toBeUndefined();
  });

  it('preserves valid source fingerprints', () => {
    for (const record of SPECIES_REGISTRY) {
      for (const hash of [
        record.taxonomySha256,
        record.acceptedSourceSha256,
        record.occurrenceSha256,
      ]) {
        expect(hash).toMatch(/^[a-f0-9]{64}$/);
      }
    }
  });

  it('protects registry records from mutation', () => {
    expect(Object.isFrozen(SPECIES_REGISTRY)).toBe(true);

    for (const record of SPECIES_REGISTRY) {
      expect(Object.isFrozen(record)).toBe(true);
      expect(Object.isFrozen(record.occurrenceQuery)).toBe(true);
    }
  });
});

describe('Model parameter provenance', () => {
  it('covers every existing species', () => {
    for (const species of getAvailableSpecies()) {
      expect(getSpeciesParameters(species)).toHaveLength(7);
    }
  });

  it('preserves all existing numerical parameter values', () => {
    for (const species of getAvailableSpecies()) {
      const traits = getSpeciesTraits(species)!;

      for (const parameter of getSpeciesParameters(species)) {
        expect(parameter.value).toBe(
          traits[parameter.parameter as keyof typeof traits],
        );
      }
    }
  });

  it('classifies unsourced parameters as assumptions', () => {
    for (const parameter of getAllSpeciesParameters()) {
      expect(parameter.evidenceType).toBe('assumed');
      expect(parameter.sourceId).toBeNull();
    }
  });

  it('contains finite parameter values', () => {
    for (const parameter of getAllSpeciesParameters()) {
      expect(Number.isFinite(parameter.value)).toBe(true);
    }
  });

  it('contains no duplicate species parameter pairs', () => {
    const parameters = getAllSpeciesParameters();

    const keys = parameters.map(
      p => `${p.species}:${p.parameter}`,
    );

    expect(new Set(keys).size).toBe(parameters.length);
  });

  it('documents limitations and methodology', () => {
    for (const parameter of getAllSpeciesParameters()) {
      expect(parameter.methodology.length).toBeGreaterThan(0);
      expect(parameter.limitations.length).toBeGreaterThan(0);
      expect(parameter.unit.length).toBeGreaterThan(0);
    }
  });

  it('reports honest provenance coverage', () => {
    const coverage = getParameterCoverage();

    expect(coverage.totalParameters).toBe(
      getAvailableSpecies().length * 7,
    );

    expect(coverage.assumed).toBe(coverage.totalParameters);
    expect(coverage.sourced).toBe(0);
  });

  it('returns no parameters for unknown species', () => {
    expect(getSpeciesParameters('Unknown')).toEqual([]);
  });
});
