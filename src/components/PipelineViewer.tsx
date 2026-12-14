import '@/styles/research.css';
import { Database, ShieldCheck } from 'lucide-react';

import {
  YELLOWSTONE_OBSERVATIONS,
  YELLOWSTONE_SOURCES,
} from '@/data/ecology/yellowstone';

import climate from '@/data/climate/yellowstone.generated.json';

import {
  SPECIES_REGISTRY,
  getSpeciesOccurrenceEvidence,
} from '@/data/species/registry';

import {
  getParameterCoverage,
} from '@/data/species/parameters';

export function PipelineViewer() {
  const coverage = getParameterCoverage();

  const resolved = SPECIES_REGISTRY.filter(
    record => record.mappingResolved,
  );

  const occurrenceCount = resolved.reduce(
    (sum, record) =>
      sum + (
        getSpeciesOccurrenceEvidence(record.commonName)?.count ?? 0
      ),
    0,
  );

  const sources = [
    {
      name: 'National Park Service',
      value: YELLOWSTONE_OBSERVATIONS.length,
      unit: 'wildlife observations',
      description:
        `${YELLOWSTONE_SOURCES.length} source reports. ` +
        'Population counts and surveys with documented spatial scope.',
    },
    {
      name: 'NASA POWER',
      value: '1995–2025',
      unit: 'historical climate coverage',
      description:
        'Imported gridded climate estimates for a representative ' +
        'Yellowstone point. Not park-wide station measurements.',
    },
    {
      name: 'GBIF',
      value: occurrenceCount.toLocaleString(),
      unit: 'eligible occurrence records',
      description:
        `${resolved.length}/${SPECIES_REGISTRY.length} resolved ` +
        'species mappings. Occurrence records are not abundance.',
    },
  ];

  return (
    <div className="evidence-shell max-w-7xl mx-auto space-y-6">
      <div className="panel">
        <div className="flex items-center gap-2 mb-2">
          <Database className="w-5 h-5 text-primary" />
          <h2 className="text-2xl font-editorial text-foreground">
            Ecological Data Pipeline
          </h2>
        </div>

        <p className="text-sm text-muted-foreground">
          Versioned historical datasets are available for evidence
          inspection. Simulation parameters remain provisional.
          An exploratory Yellowstone calibration protocol is
          available in Research. Live API synchronization and
          independently validated parameter estimates remain
          outstanding.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {sources.map(source => (
          <div key={source.name} className="scientific-metric">
            <p className="data-label">{source.name}</p>
            <p className="scientific-metric-value text-primary">
              {source.value}
            </p>
            <p className="text-xs text-foreground">
              {source.unit}
            </p>
            <p className="text-xs text-muted-foreground mt-3">
              {source.description}
            </p>
          </div>
        ))}
      </div>

      <div className="panel">
        <h3 className="data-label mb-3">Species Evidence Registry</h3>

        <div className="overflow-x-auto">
          <table className="scientific-table w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="text-left py-2">Species</th>
                <th className="text-left py-2">GBIF accepted name</th>
                <th className="text-left py-2">Mapping</th>
                <th className="text-right py-2">Records</th>
              </tr>
            </thead>
            <tbody>
              {SPECIES_REGISTRY.map(record => (
                <tr
                  key={record.commonName}
                  className="border-b border-border/50"
                >
                  <td className="py-3">{record.commonName}</td>
                  <td className="py-3 italic">
                    {record.acceptedCanonicalName}
                  </td>
                  <td className="py-3 text-muted-foreground">
                    {record.mappingResolved
                      ? 'Resolved'
                      : 'Unresolved'}
                  </td>
                  <td className="py-3 text-right">
                    {record.occurrenceEvidenceUsable
                      ? record.occurrenceRecordCount.toLocaleString()
                      : 'Excluded'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          Elk occurrence evidence is excluded because the retrieved
          accepted taxon is a subspecies with a documented taxonomy
          issue. NPS elk surveys remain independently available.
        </p>
      </div>

      <div className="panel">
        <h3 className="data-label mb-4">Parameter Provenance</h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            ['Species', coverage.speciesCount],
            ['Parameters', coverage.totalParameters],
            ['Assumed', coverage.assumed],
            ['Sourced', coverage.sourced],
          ].map(([label, value]) => (
            <div key={label} className="scientific-metric">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="text-xl font-display text-foreground mt-1">
                {value}
              </p>
            </div>
          ))}
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          Numerical parameter provenance is inventoried.
          Exploratory demographic calibration has been performed
          for Yellowstone wolves. The simulator defaults remain
          provisional, and empirical parameter uncertainty is
          not established.
        </p>
      </div>

      <div className="panel">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <h3 className="data-label">Scientific Limitations</h3>
        </div>

        <div className="space-y-2 text-xs text-muted-foreground">
          <p>Historical datasets do not establish predictive accuracy.</p>
          <p>Occurrence records cannot determine carrying capacity.</p>
          <p>Missing observations are not fabricated or interpolated.</p>
          <p>Historical climate forcing is used in the Yellowstone research protocol. General simulations use configurable climate scenarios.</p>
          <p>
            Climate snapshot:
            {' '}
            {Object.keys(climate).length > 0
              ? 'Available'
              : 'Unavailable'}
          </p>
        </div>
      </div>
    </div>
  );
}
