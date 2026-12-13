
import { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Shield, Play } from 'lucide-react';
import {
  VALIDATION_SCENARIOS,
  getValidationConfig,
} from '@/lib/validationScenarios';
import { runSimulation } from '@/lib/simulationEngine';
import type { SimulationResult } from '@/lib/types';

const COLORS_SIM = [
  'hsl(175, 80%, 48%)',
  'hsl(145, 65%, 45%)',
  'hsl(38, 92%, 55%)',
];

const COLORS_KNOWN = [
  'hsl(175, 80%, 48%)',
  'hsl(145, 65%, 45%)',
  'hsl(38, 92%, 55%)',
];

export function ValidationModule() {
  const [selectedScenario] = useState(0);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scenario = VALIDATION_SCENARIOS[selectedScenario];

  const handleRun = () => {
    setIsRunning(true);
    setError(null);
    setResult(null);

    setTimeout(() => {
      try {
        const config = getValidationConfig(scenario);

        const res = runSimulation(
          config.species,
          config.climate,
          config.years,
          config.monteCarloRuns,
          config.seed
        );

        setResult(res);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Simulation failed unexpectedly.'
        );
      } finally {
        setIsRunning(false);
      }
    }, 500);
  };

  // Build experimental comparison data
  const comparisonData =
    scenario.knownOutcome[0]?.data.map((_, i) => {
      const point: Record<string, number> = {
        year: i,
      };

      for (const known of scenario.knownOutcome) {
        point[`${known.species} (Reference)`] =
          known.data[i] ?? 0;
      }

      if (result) {
        for (const known of scenario.knownOutcome) {
          point[`${known.species} (Simulated)`] =
            result.steps[i]?.populations[known.species] ?? 0;
        }
      }

      return point;
    }) ?? [];

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Scenario information */}
      <div className="panel">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-primary mt-1" />

          <div className="flex-1">
            <h2 className="text-lg font-display text-foreground mb-1">
              {scenario.name}
            </h2>

            <p className="text-sm text-muted-foreground mb-3">
              {scenario.description}
            </p>

            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs text-muted-foreground font-display">
                {scenario.year}
              </span>

              <span className="text-xs text-muted-foreground">
                •
              </span>

              <span className="text-xs text-muted-foreground">
                {scenario.location}
              </span>

              <span className="text-xs text-muted-foreground">
                •
              </span>

              <span className="text-xs text-muted-foreground">
                Seed: {scenario.config.seed}
              </span>
            </div>
          </div>

          <Button
            onClick={handleRun}
            disabled={isRunning}
            className="bg-primary text-primary-foreground font-display"
          >
            {isRunning ? (
              'Running...'
            ) : (
              <>
                <Play className="w-4 h-4 mr-1" />
                Run Comparison
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Scientific disclaimer */}
      <div className="panel">
        <p className="text-sm text-muted-foreground">
          <strong className="text-foreground">
            Experimental reference data:
          </strong>{' '}
          Population reference values have not yet been
          independently verified. This comparison does not
          constitute scientific validation of the model.
        </p>
      </div>

      {/* Simulation error */}
      {error && (
        <div
          role="alert"
          className="panel border border-destructive"
        >
          <p className="text-sm text-destructive">
            {error}
          </p>
        </div>
      )}

      {/* Population comparison chart */}
      <div className="panel">
        <h3 className="data-label mb-3">
          {result
            ? 'Simulated vs Reference Outcomes'
            : 'Experimental Reference Outcomes'}
        </h3>

        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={comparisonData}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(220, 18%, 18%)"
            />

            <XAxis
              dataKey="year"
              stroke="hsl(215, 15%, 55%)"
              tick={{ fontSize: 11 }}
              label={{
                value: 'Year',
                position: 'insideBottom',
                offset: -3,
                fill: 'hsl(215, 15%, 55%)',
              }}
            />

            <YAxis
              stroke="hsl(215, 15%, 55%)"
              tick={{ fontSize: 11 }}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(220, 22%, 10%)',
                border: '1px solid hsl(220, 18%, 18%)',
                borderRadius: '6px',
                fontSize: '11px',
              }}
            />

            <Legend wrapperStyle={{ fontSize: '11px' }} />

            {scenario.knownOutcome.map((known, i) => (
              <Line
                key={`known-${known.species}`}
                type="monotone"
                dataKey={`${known.species} (Reference)`}
                stroke={COLORS_KNOWN[i % COLORS_KNOWN.length]}
                strokeWidth={2}
                dot={false}
              />
            ))}

            {result &&
              scenario.knownOutcome.map((known, i) => (
                <Line
                  key={`sim-${known.species}`}
                  type="monotone"
                  dataKey={`${known.species} (Simulated)`}
                  stroke={COLORS_SIM[i % COLORS_SIM.length]}
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  dot={false}
                />
              ))}
          </LineChart>
        </ResponsiveContainer>

        {result && (
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Solid lines = unverified reference data ·
            Dashed lines = simulation output
          </p>
        )}
      </div>

      {/* Experimental comparison metrics */}
      {result && (
        <div className="panel">
          <h3 className="data-label mb-3">
            Experimental Endpoint Comparison
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {scenario.knownOutcome.map(known => {
              const simFinal =
                result.finalPopulations[known.species];

              const knownFinal =
                known.data[known.data.length - 1];

              const deviation =
                simFinal !== undefined &&
                knownFinal !== undefined &&
                knownFinal > 0
                  ? (Math.abs(simFinal - knownFinal) /
                      knownFinal) *
                    100
                  : null;

              return (
                <div
                  key={known.species}
                  className="bg-secondary rounded-md p-3"
                >
                  <p className="text-xs text-muted-foreground mb-1">
                    {known.species}
                  </p>

                  <p className="data-value-sm">
                    {deviation !== null
                      ? `${deviation.toFixed(1)}% deviation`
                      : 'N/A'}
                  </p>

                  <p className="text-xs text-muted-foreground mt-1">
                    Sim:{' '}
                    {simFinal !== undefined
                      ? Math.round(simFinal)
                      : 'N/A'}
                    {' · '}
                    Ref: {knownFinal ?? 'N/A'}
                  </p>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-muted-foreground mt-3">
            Endpoint deviation is an experimental comparison
            metric, not a measure of validated model accuracy.
          </p>
        </div>
      )}
    </div>
  );
}
