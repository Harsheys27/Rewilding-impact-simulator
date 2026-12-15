import generated from './gbif.generated.json';

export const SPECIES_REGISTRY = Object.freeze(
  generated.map(record =>
    Object.freeze({
      ...record,
      taxonomyIssues: Object.freeze([...record.taxonomyIssues]),
      occurrenceQuery: Object.freeze({
        ...record.occurrenceQuery,
      }),
    }),
  ),
);

export function getSpeciesTaxonomy(name: string) {
  return SPECIES_REGISTRY.find(
    record => record.commonName === name,
  );
}

export function getSpeciesOccurrenceEvidence(name: string) {
  const record = getSpeciesTaxonomy(name);

  if (!record || !record.occurrenceEvidenceUsable) return undefined;

  return {
    species: record.commonName,
    count: record.occurrenceRecordCount,
    metric: 'occurrence_record_count',
    unit: 'records',
    evidenceType: 'observed' as const,
    source: 'GBIF',
    sourceUrl: record.occurrenceSourceUrl,
    spatialScope: 'Yellowstone-area bounding box',
    startYear: 1995,
    endYear: 2025,
    limitations: [
      'Occurrence records are not population estimates.',
      'Multiple records may represent the same individual.',
      'The bounding box is not the national park boundary.',
      'Zero records do not establish species absence.',
      'Sampling effort varies across species and years.',
    ],
  };
}
