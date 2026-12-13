import type {
  DataSource,
  EcologicalObservation,
} from './provenance';

export const YELLOWSTONE_SOURCES: DataSource[] = [
  {
    id: 'nps-yellowstone-2024',
    organization: 'U.S. National Park Service',
    title: 'Yellowstone Wolf, Cougar & Elk Project Annual Report 2024',
    url: 'https://www.nps.gov/yell/learn/nature/upload/2024-YELL-Wolf-Cougar-and-Elk-Report.pdf',
    retrievedAt: '2026-12-13',
    license: null,
    methodology: 'Published year-end wolf population table, page 4.',
    limitations: [
      'Reported park population, not Greater Yellowstone.',
      'Detection uncertainty is not quantified here.',
    ],
  },
  {
    id: 'nps-yellowstone-2025',
    organization: 'U.S. National Park Service',
    title: 'Yellowstone Wolf, Cougar and Elk Project 2025 Annual Report',
    url: 'https://home.nps.gov/yell/learn/upload/2025-YELL-Wolf-Cougar-Elk-Project-Annual-Report-508.pdf',
    retrievedAt: '2026-12-13',
    license: null,
    methodology: 'Published year-end wolf population table, page 5.',
    limitations: [
      'Reported park population, not Greater Yellowstone.',
      'Detection uncertainty is not quantified here.',
    ],
  },
];

const annualCounts = [
  {
    year: 2024,
    adults: 71,
    pups: 37,
    total: 108,
    sourceId: 'nps-yellowstone-2024',
  },
  {
    year: 2025,
    adults: 67,
    pups: 17,
    total: 84,
    sourceId: 'nps-yellowstone-2025',
  },
];

export const YELLOWSTONE_OBSERVATIONS:
  EcologicalObservation[] = annualCounts.flatMap(
    record => {
      const metrics = [
        ['population_count', record.total],
        ['adult_count', record.adults],
        ['pup_count', record.pups],
      ] as const;

      return metrics.map(([metric, value]) => ({
        species: 'Gray Wolf',
        scientificName: 'Canis lupus',
        location: 'Yellowstone, USA',
        spatialScope: 'Yellowstone National Park',
        year: record.year,
        metric,
        value,
        unit: 'individuals',
        evidenceType: 'observed' as const,
        sourceId: record.sourceId,
        notes: `Reported count as of December 31, ${record.year}.`,
      }));
    },
  );

export function getYellowstoneWolfHistory() {
  return YELLOWSTONE_OBSERVATIONS
    .filter(record =>
      record.metric === 'population_count',
    )
    .sort((a, b) => a.year - b.year);
}
