import type {
  DataSource,
  EcologicalObservation,
} from './provenance';

import { isValidObservation } from './provenance';
import observations from './yellowstone.generated.json';

const reports = [
  {
    year: 2008,
    title: 'Yellowstone Wolf Project Annual Report 2008',
    url: 'https://home.nps.gov/yell/learn/nature/upload/wolf-ar-2008.pdf',
  },
  {
    year: 2020,
    title: 'Yellowstone Wolf Project Annual Report 2020',
    url: 'https://home.nps.gov/yell/learn/nature/upload/FINAL-FOR-APPROVAL-WOLF-REPORT-2020_508R.pdf',
  },
  {
    year: 2022,
    title: 'Yellowstone Wolf Project Annual Report 2022',
    url: 'https://home.nps.gov/yell/learn/nature/upload/2022-Web-Wolf-Report.pdf',
  },
  {
    year: 2024,
    title: 'Yellowstone Wolf, Cougar & Elk Project Annual Report 2024',
    url: 'https://www.nps.gov/yell/learn/nature/upload/2024-YELL-Wolf-Cougar-and-Elk-Report.pdf',
  },
  {
    year: 2025,
    title: 'Yellowstone Wolf, Cougar and Elk Project 2025 Annual Report',
    url: 'https://home.nps.gov/yell/learn/upload/2025-YELL-Wolf-Cougar-Elk-Project-Annual-Report-508.pdf',
  },
];

export const YELLOWSTONE_SOURCES: DataSource[] =
  reports.map(report => ({
    id: `nps-yellowstone-${report.year}`,
    organization: 'U.S. National Park Service',
    title: report.title,
    url: report.url,
    retrievedAt: '2026-12-13',
    license: null,
    methodology: 'Manually transcribed published observations with source-text checks.',
    limitations: [
      'Reported counts may represent minimum detected abundance.',
      'Detection uncertainty is not quantified here.',
      'Wolf and elk observations have different geographical scopes.',
      'Missing years are not interpolated.',
    ],
  }));

export const YELLOWSTONE_OBSERVATIONS =
  observations as EcologicalObservation[];

const sourceIds = new Set(
  YELLOWSTONE_SOURCES.map(source => source.id),
);

for (const observation of YELLOWSTONE_OBSERVATIONS) {
  if (
    !isValidObservation(observation) ||
    !sourceIds.has(observation.sourceId)
  ) {
    throw new Error('Invalid Yellowstone observation.');
  }
}

export function getYellowstoneWolfHistory() {
  return YELLOWSTONE_OBSERVATIONS
    .filter(record =>
      record.species === 'Gray Wolf' &&
      record.metric === 'population_count' &&
      record.spatialScope === 'Yellowstone National Park',
    )
    .sort((a, b) => a.year - b.year);
}

export function getYellowstoneElkHistory() {
  return YELLOWSTONE_OBSERVATIONS
    .filter(record =>
      record.species === 'Elk' &&
      record.metric === 'survey_count' &&
      record.spatialScope === 'Northern Yellowstone herd',
    )
    .sort((a, b) => a.year - b.year);
}
