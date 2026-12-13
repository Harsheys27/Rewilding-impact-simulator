import { useEffect, useRef, useState } from 'react';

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
  ResearchMessage,
} from '@/lib/researchExperiment';

import { HINDCAST_CONFIG } from '@/lib/historicalHindcast';
import { getYellowstoneWolfHistory } from '@/data/ecology/yellowstone';

const COLORS = {
  original: '#2dd4bf',
  calibrated: '#f59e0b',
  observed: '#e2e8f0',
  baseline: '#94a3b8',
  grid: '#334155',
};

const TOOLTIP_STYLE = {
  backgroundColor: '#111827',
  border: '1px solid #334155',
  borderRadius: 8,
  fontSize: 12,
  color: '#e2e8f0',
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
                          `hsl(${160 - ratio * 150}, 55%, 25%)`,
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
        <table className="w-full min-w-[780px] text-sm">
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
  const [result, setResult] =
    useState<ResearchResult | null>(null);

  const [isRunning, setIsRunning] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [intervalModel, setIntervalModel] =
    useState<'original' | 'calibrated'>('original');

  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  function stopExperiment() {
    workerRef.current?.terminate();
    workerRef.current = null;
    setIsRunning(false);
  }

  function handleRun() {
    if (workerRef.current) return;

    setError(null);
    setResult(null);
    setIsRunning(true);

    try {
      const worker = new Worker(
        new URL(
          '../workers/research.worker.ts',
          import.meta.url,
        ),
        { type: 'module' },
      );

      workerRef.current = worker;

      worker.onmessage = (
        event: MessageEvent<ResearchMessage>,
      ) => {
        if (workerRef.current !== worker) return;

        if (event.data.type === 'success') {
          setResult(event.data.result);
        } else {
          setError(event.data.message);
        }

        stopExperiment();
      };

      worker.onerror = event => {
        if (workerRef.current !== worker) return;

        setError(
          event.message || 'Research worker failed.',
        );

        stopExperiment();
      };

      worker.postMessage({ type: 'run' });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to start research worker.',
      );

      stopExperiment();
    }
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
      className="max-w-6xl mx-auto space-y-5"
      aria-busy={isRunning}
    >
      <section className="panel space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-display flex items-center gap-2">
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
            Computing historical calibration and sensitivity
            experiments in a background worker...
          </p>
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
            <div key={item.label} className="panel">
              <p className="text-xs text-muted-foreground">
                {item.label}
              </p>

              <p className="text-2xl font-display mt-2">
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
            'Only eight historical population observations are currently available in the ingested dataset.',
            'The initialization observation is excluded from scoring.',
            'Demographic parameters remain provisional.',
            'Explicit prey dynamics are absent from this experiment.',
            'Historical climate inputs are known retrospectively.',
            'The evaluation dataset was previously examined.',
            'Observation uncertainty is not modeled.',
            ...(result?.calibration.limitations ?? []),
            ...(result?.sensitivity.limitations ?? []),
          ].map(limitation => (
            <li key={limitation}>{limitation}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
