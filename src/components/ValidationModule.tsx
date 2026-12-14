import '@/styles/research.css';
import { summarizeCalibration } from '@/lib/researchPresentation';
import { useExperiment } from '@/hooks/useExperiment';
import { useState } from 'react';

import {
  Area,
  ComposedChart,
  Line,
  LineChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

import { Button } from '@/components/ui/button';

import {
  FlaskConical,
  Play,
  Info,
  Download,
  Square,
} from 'lucide-react';

import type {
  ResearchResult,
  } from '@/lib/researchExperiment';

import { HINDCAST_CONFIG } from '@/lib/historicalHindcast';
import { getYellowstoneWolfHistory } from '@/data/ecology/yellowstone';

const COLORS = {
  original: '#a4c3a2',
  calibrated: '#c6a36b',
  observed: '#f0efe7',
  baseline: '#89958c',
  grid: '#29392e',
};

const TOOLTIP_STYLE = {
  backgroundColor: '#111b15',
  border: '1px solid #334155',
  borderRadius: 4,
  fontSize: 12,
  color: '#f0efe7',
};

const formatNumber = (value: number) =>
  value.toFixed(2);

const formatPercent = (value: number | null) =>
  value === null
    ? 'N/A'
    : `${(value * 100).toFixed(1)}%`;

function CalibrationHeatmap({
  result,
}: {
  result: ResearchResult;
}) {
  const { candidates, selectedParameters } =
    result.calibration;

  const births = [
    ...new Set(
      candidates.map(c => c.parameters.birthMultiplier),
    ),
  ].sort((a, b) => a - b);

  const deaths = [
    ...new Set(
      candidates.map(c => c.parameters.mortalityMultiplier),
    ),
  ].sort((a, b) => b - a);

  const errors = candidates.map(c => c.trainingMae);

  const minimum = Math.min(...errors);
  const maximum = Math.max(...errors);

  return (
    <section className="panel space-y-4">
      <h3 className="data-label">
        Calibration Error Surface
      </h3>

      <p className="text-sm text-muted-foreground">
        Training MAE in wolves. Lower values indicate
        better training fit, not independent validity.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-separate border-spacing-1 text-xs text-center">
          <caption className="text-muted-foreground mb-3">
            Columns: birth multiplier · Rows: mortality multiplier
          </caption>

          <thead>
            <tr>
              <th scope="col">Mortality / Birth</th>

              {births.map(birth => (
                <th scope="col" key={birth}>
                  {birth.toFixed(1)}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {deaths.map(death => (
              <tr key={death}>
                <th scope="row">
                  {death.toFixed(1)}
                </th>

                {births.map(birth => {
                  const candidate = candidates.find(
                    c =>
                      c.parameters.birthMultiplier === birth &&
                      c.parameters.mortalityMultiplier === death,
                  );

                  if (!candidate) {
                    return <td key={birth}>N/A</td>;
                  }

                  const ratio =
                    maximum > minimum
                      ? (candidate.trainingMae - minimum) /
                        (maximum - minimum)
                      : 0;

                  const selected =
                    birth === selectedParameters.birthMultiplier &&
                    death === selectedParameters.mortalityMultiplier;

                  return (
                    <td
                      key={birth}
                      title={
                        `Birth ${birth}, mortality ${death}, ` +
                        `MAE ${candidate.trainingMae.toFixed(3)}`
                      }
                      className={
                        'rounded p-2 font-mono ' +
                        (selected
                          ? 'ring-2 ring-white font-bold'
                          : '')
                      }
                      style={{
                        backgroundColor:
                          `hsl(${145 - ratio * 110}, 35%, ${23 + ratio * 5}%)`,
                        color: '#ffffff',
                      }}
                    >
                      {candidate.trainingMae.toFixed(1)}
                      {selected ? '*' : ''}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        <span>Minimum MAE: {minimum.toFixed(2)}</span>
        <span>Maximum MAE: {maximum.toFixed(2)}</span>
      </div>

      <p className="text-xs text-muted-foreground">
        * Selected training optimum. Holdout errors
        do not determine candidate selection.
      </p>
    </section>
  );
}

function ResearchMetrics({
  result,
}: {
  result: ResearchResult;
}) {
  const c = result.calibration;

  const rows = [
    {
      label: 'Original training',
      metrics: c.originalTraining,
    },
    {
      label: 'Calibrated training',
      metrics: c.calibratedTraining,
    },
    {
      label: 'Original holdout',
      metrics: c.originalHoldout,
    },
    {
      label: 'Calibrated holdout',
      metrics: c.calibratedHoldout,
    },
  ];

  return (
    <section className="panel space-y-3">
      <h3 className="data-label">
        Scientific Evaluation Metrics
      </h3>

      <div className="overflow-x-auto">
        <table className="scientific-table w-full min-w-[780px] text-sm">
          <thead className="text-muted-foreground text-left">
            <tr>
              {[
                'Experiment',
                'N',
                'MAE',
                'RMSE',
                'Bias',
                'Baseline MAE',
                'MAE skill',
                'Coverage',
              ].map(label => (
                <th
                  key={label}
                  scope="col"
                  className="p-3"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map(({ label, metrics: m }) => (
              <tr
                key={label}
                className="border-t border-border"
              >
                <th
                  scope="row"
                  className="p-3 text-left font-medium"
                >
                  {label}
                </th>

                <td className="p-3">{m.observations}</td>
                <td className="p-3">{formatNumber(m.mae)}</td>
                <td className="p-3">{formatNumber(m.rmse)}</td>
                <td className="p-3">{formatNumber(m.bias)}</td>
                <td className="p-3">
                  {formatNumber(m.baselineMae)}
                </td>
                <td className="p-3">
                  {formatPercent(m.maeSkill)}
                </td>
                <td className="p-3">
                  {m.coveredObservations}/{m.observations}
                  {' '}
                  ({formatPercent(m.intervalCoverage)})
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground">
        MAE, RMSE and bias are measured in wolves.
        Positive bias indicates overprediction.
        MAE skill measures improvement over a constant
        population baseline, not percentage accuracy.
      </p>
    </section>
  );
}

export function ValidationModule() {
  const execution = useExperiment<ResearchResult>();

  const { isRunning, error } = execution;

  const result =
    execution.experiment?.status === 'completed'
      ? execution.experiment.result
      : null;

  const [intervalModel, setIntervalModel] =
    useState<'original' | 'calibrated'>('original');

  function handleRun() {
    void execution.run(
      'Yellowstone calibration and sensitivity',
      'research',
      { protocol: 'yellowstone-calibration-v1' },
    );
  }

  function stopExperiment() {
    void execution.cancel();
  }

  function exportResults() {
    if (!result) return;

    const blob = new Blob(
      [JSON.stringify(result, null, 2)],
      { type: 'application/json' },
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = 'yellowstone-research-results.json';
    anchor.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const calibration = result?.calibration;

  const summary = calibration
    ? summarizeCalibration(calibration)
    : null;

  const describeChange = (value: number | null) =>
    value === null
      ? 'Not available'
      : `${Math.abs(value).toFixed(1)}% ${
          value > 0 ? 'higher error' :
          value < 0 ? 'lower error' : 'change'
        }`;

  const observations = getYellowstoneWolfHistory();

  const comparisonData = calibration
    ? calibration.original.timeline.map(point => {
        const calibrated =
          calibration.calibrated.timeline.find(
            p => p.year === point.year,
          );

        const interval =
          intervalModel === 'original'
            ? point
            : calibrated;

        return {
          year: point.year,
          observed: point.observed,
          original: point.predicted,
          calibrated: calibrated?.predicted ?? null,
          baseline: point.persistenceBaseline,
          interval: interval
            ? [interval.lower5, interval.upper95]
            : null,
        };
      })
    : observations.map(point => ({
        year: point.year,
        observed: point.value,
      }));

  const sensitivityData = result
    ? [...new Set(
        result.sensitivity.experiments.map(
          p => p.multiplier,
        ),
      )].map(multiplier => ({
        multiplier,
        birth: result.sensitivity.experiments.find(
          p =>
            p.parameter === 'birthMultiplier' &&
            p.multiplier === multiplier,
        )?.finalPopulation,
        mortality: result.sensitivity.experiments.find(
          p =>
            p.parameter === 'mortalityMultiplier' &&
            p.multiplier === multiplier,
        )?.finalPopulation,
      }))
    : [];

  return (
    <div
      className="research-shell max-w-7xl mx-auto space-y-5"
      aria-busy={isRunning}
    >
      <section className="panel space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-editorial flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-primary" />
              Scientific Research Laboratory
            </h2>

            <p className="text-sm text-muted-foreground mt-2">
              Yellowstone National Park · Gray Wolf ·
              {' '}
              {HINDCAST_CONFIG.startYear}–
              {HINDCAST_CONFIG.endYear}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleRun}
              disabled={isRunning}
            >
              <Play className="w-4 h-4 mr-2" />
              {isRunning
                ? 'Running experiment...'
                : 'Run Research Experiment'}
            </Button>

            {isRunning && (
              <Button
                variant="outline"
                onClick={stopExperiment}
              >
                <Square className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            )}

            {result && (
              <Button
                variant="outline"
                onClick={exportResults}
              >
                <Download className="w-4 h-4 mr-2" />
                Export JSON
              </Button>
            )}
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          Exploratory historical hindcasting using NPS
          wildlife observations and NASA POWER climate
          inputs. Not independently validated.
        </p>

        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span>Seed: {HINDCAST_CONFIG.seed}</span>
          <span>
            Ensemble: {HINDCAST_CONFIG.monteCarloRuns} runs
          </span>
          <span>Single-species experiment</span>
        </div>
      </section>

      {isRunning && (
        <div role="status" className="panel">
          <p className="text-primary">
            Server execution: {execution.experiment?.status ?? 'submitting'}
          </p>
        </div>
      )}

      {execution.experiment?.status === 'cancelled' && (
        <div role="status" className="panel">
          Research experiment cancelled.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="panel border border-destructive"
        >
          {error}
        </div>
      )}

      {calibration && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: 'Original holdout MAE',
              value: formatNumber(
                calibration.originalHoldout.mae,
              ),
            },
            {
              label: 'Calibrated holdout MAE',
              value: formatNumber(
                calibration.calibratedHoldout.mae,
              ),
            },
            {
              label: 'Calibration candidates',
              value: calibration.candidatesEvaluated,
            },
            {
              label: 'Holdout observations',
              value: calibration.holdoutYears.length,
            },
          ].map(item => (
            <div key={item.label} className="scientific-metric">
              <p className="text-xs text-muted-foreground">
                {item.label}
              </p>

              <p className="scientific-metric-value">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      )}

      <section className="panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="data-label">
            Historical Population Reconstruction
          </h3>

          {calibration && (
            <label className="text-xs text-muted-foreground">
              Display interval:
              {' '}
              <select
                value={intervalModel}
                onChange={event =>
                  setIntervalModel(
                    event.target.value as
                      'original' | 'calibrated',
                  )
                }
                className="bg-background border border-border rounded p-2"
              >
                <option value="original">Original</option>
                <option value="calibrated">Calibrated</option>
              </select>
            </label>
          )}
        </div>

        <ResponsiveContainer width="100%" height={420}>
          <ComposedChart data={comparisonData}>
            <CartesianGrid
              stroke={COLORS.grid}
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="year"
              type="number"
              domain={[
                HINDCAST_CONFIG.startYear,
                HINDCAST_CONFIG.endYear,
              ]}
            />

            <YAxis
              domain={[0, 'auto']}
              label={{
                value: 'Wolves',
                angle: -90,
                position: 'insideLeft',
              }}
            />

            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Legend />

            {calibration && (
              <Area
                type="linear"
                dataKey="interval"
                name={`${intervalModel} central 90% interval`}
                stroke="none"
                fill={
                  intervalModel === 'original'
                    ? COLORS.original
                    : COLORS.calibrated
                }
                fillOpacity={0.15}
                isAnimationActive={false}
              />
            )}

            {calibration && (
              <Line
                type="linear"
                dataKey="baseline"
                name="Persistence baseline"
                stroke={COLORS.baseline}
                strokeDasharray="4 4"
                dot={false}
                isAnimationActive={false}
              />
            )}

            {calibration && (
              <Line
                type="linear"
                dataKey="original"
                name="Original model"
                stroke={COLORS.original}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            )}

            {calibration && (
              <Line
                type="linear"
                dataKey="calibrated"
                name="Calibrated model"
                stroke={COLORS.calibrated}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            )}

            <Scatter
              dataKey="observed"
              name="NPS observations"
              fill={COLORS.observed}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>

        <p className="text-xs text-muted-foreground">
          Observations are discrete reported counts.
          Missing observations are not interpolated.
          Shaded intervals are conditional simulation
          intervals, not calibrated confidence intervals.
        </p>
      </section>

      {result && calibration && (
        <>
          {summary && (
            <section className="panel space-y-5">
              <p className="science-kicker">
                Analysis / Calibration diagnostics
              </p>

              <h3 className="data-label">
                What did the experiment reveal?
              </h3>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="scientific-metric">
                  <p className="scientific-caption">
                    Training MAE change
                  </p>
                  <p className="scientific-metric-value">
                    {describeChange(summary.trainingChange)}
                  </p>
                </div>

                <div className="scientific-metric">
                  <p className="scientific-caption">
                    Holdout MAE change
                  </p>
                  <p className="scientific-metric-value">
                    {describeChange(summary.holdoutChange)}
                  </p>
                </div>
              </div>

              <div className="science-note">
                {summary.birthBoundary || summary.mortalityBoundary
                  ? 'The selected calibration reaches a parameter search boundary. The optimum may depend on the chosen search range.'
                  : 'The selected calibration lies within the tested parameter grid.'}
              </div>

              <p className="scientific-caption">
                {summary.nearOptimalCount} of
                {' '}{summary.candidateCount} candidates lie
                within 5% of the minimum training MAE.
                This exploratory threshold is not a statistical
                confidence region and does not establish
                parameter identifiability.
              </p>
            </section>
          )}

          <ResearchMetrics result={result} />

          <section className="panel space-y-3">
            <h3 className="data-label">
              Calibration Interpretation
            </h3>

            <p className="text-sm">
              Selected birth multiplier:
              {' '}
              {calibration.selectedParameters.birthMultiplier}
              × · Mortality multiplier:
              {' '}
              {calibration.selectedParameters.mortalityMultiplier}
              ×
            </p>

            <p className="text-sm text-muted-foreground">
              Training years:
              {' '}
              {calibration.trainingYears.join(', ')}
            </p>

            <p className="text-sm text-muted-foreground">
              Retrospective holdout years:
              {' '}
              {calibration.holdoutYears.join(', ')}
            </p>

            <p className="text-sm">
              {calibration.calibratedHoldout.mae >
              calibration.originalHoldout.mae
                ? 'Calibration worsened holdout MAE. This is consistent with possible overfitting.'
                : 'Calibration did not worsen holdout MAE in this experiment.'}
              {' '}
              Original parameters remain the simulator defaults.
            </p>
          </section>

          <CalibrationHeatmap result={result} />

          <section className="panel space-y-4">
            <h3 className="data-label">
              Demographic Parameter Sensitivity
            </h3>

            <p className="text-sm text-muted-foreground">
              Final simulated population when one demographic
              multiplier changes and the other remains at 1.
            </p>

            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={sensitivityData}>
                <CartesianGrid
                  stroke={COLORS.grid}
                  strokeDasharray="3 3"
                />

                <XAxis dataKey="multiplier" />
                <YAxis domain={[0, 'auto']} />

                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend />

                <Line
                  type="linear"
                  dataKey="birth"
                  name="Birth multiplier"
                  stroke={COLORS.original}
                  strokeWidth={2}
                  isAnimationActive={false}
                />

                <Line
                  type="linear"
                  dataKey="mortality"
                  name="Mortality multiplier"
                  stroke={COLORS.calibrated}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>

            <div className="grid sm:grid-cols-2 gap-3">
              {result.sensitivity.summaries.map(summary => (
                <div
                  key={summary.parameter}
                  className="bg-secondary rounded p-3"
                >
                  <p className="text-sm">
                    {summary.parameter === 'birthMultiplier'
                      ? 'Birth-rate sensitivity'
                      : 'Mortality-rate sensitivity'}
                  </p>

                  <p className="text-xl font-display mt-1">
                    {summary.populationRange.toFixed(2)}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Range in final simulated population
                  </p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <section className="panel space-y-3">
        <h3 className="data-label flex items-center gap-2">
          <Info className="w-4 h-4" />
          Data Provenance & Scientific Limitations
        </h3>

        <p className="text-sm">
          National Park Service — Yellowstone wildlife reports.
        </p>

        <p className="text-sm">
          NASA POWER — annual climate inputs derived from
          daily gridded estimates.
        </p>

        <div className="flex flex-wrap gap-4 text-sm text-primary">
          <a
            href="https://www.nps.gov/yell/learn/nature/wolves.htm"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            NPS Wolf Research
          </a>

          <a
            href="https://power.larc.nasa.gov/"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            NASA POWER
          </a>
        </div>

        <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
          {[
            `Only ${observations.length} historical population observations are currently available in the ingested dataset.`,
            'The initialization observation is excluded from scoring.',
            'Demographic parameters remain provisional.',
            'Explicit prey dynamics are absent from this experiment.',
            'Historical climate inputs are known retrospectively.',
            'The evaluation dataset was previously examined.',
            'Observation uncertainty is not modeled.',
            ...(result?.calibration.limitations ?? []),
            ...(result?.sensitivity.limitations ?? []),
          ].filter((item, index, all) => all.indexOf(item) === index).map(limitation => (
            <li key={limitation}>{limitation}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
