export type EvidenceType =
  | 'observed'
  | 'estimated'
  | 'derived'
  | 'assumed'
  | 'synthetic';

export interface DataSource {
  id: string;
  organization: string;
  title: string;
  url: string;
  retrievedAt: string;
  license: string | null;
  methodology: string;
  limitations: string[];
}

export interface EcologicalObservation {
  species: string;
  scientificName: string;
  location: string;
  spatialScope: string;
  year: number;
  metric: string;
  value: number;
  unit: string;
  evidenceType: EvidenceType;
  sourceId: string;
  lowerBound?: number;
  upperBound?: number;
  notes?: string;
}

export interface ModelParameter {
  species: string;
  parameter: string;
  value: number;
  unit: string;
  evidenceType: EvidenceType;
  sourceId: string | null;
  methodology: string;
  limitations: string[];
}

export function isValidObservation(
  observation: EcologicalObservation,
): boolean {
  const boundsValid =
    (observation.lowerBound === undefined ||
      (
        Number.isFinite(observation.lowerBound) &&
        observation.lowerBound <= observation.value
      )) &&
    (observation.upperBound === undefined ||
      (
        Number.isFinite(observation.upperBound) &&
        observation.upperBound >= observation.value
      ));

  return (
    Number.isFinite(observation.value) &&
    Number.isInteger(observation.year) &&
    observation.year > 0 &&
    observation.species.trim().length > 0 &&
    observation.scientificName.trim().length > 0 &&
    observation.location.trim().length > 0 &&
    observation.spatialScope.trim().length > 0 &&
    observation.metric.trim().length > 0 &&
    observation.unit.trim().length > 0 &&
    observation.sourceId.trim().length > 0 &&
    ['observed', 'estimated', 'derived',
      'assumed', 'synthetic'].includes(
        observation.evidenceType,
      ) &&
    boundsValid
  );
}
