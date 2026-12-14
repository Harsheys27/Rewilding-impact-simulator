import { useState, useEffect } from 'react';

import {
  Database,
  RefreshCw,
  Download,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { PopulationChart } from './PopulationChart';
import { UncertaintyDisplay } from './UncertaintyDisplay';

import {
  experimentApi,
  type Experiment,
  type ExperimentSummary,
} from '@/lib/experimentApi';

import type { SimulationResult } from '@/lib/types';
import type { ResearchResult } from '@/lib/researchExperiment';

const PAGE_SIZE = 20;

export function ExperimentHistory() {
  const [items, setItems] =
    useState<ExperimentSummary[]>([]);

  const [selected, setSelected] =
    useState<Experiment | null>(null);

  const [offset, setOffset] = useState(0);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(null);

    experimentApi.list(PAGE_SIZE, offset)
      .then(response => {
        if (active) setItems(response.items);
      })
      .catch(err => {
        if (active) setError(String(err.message ?? err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [offset, revision]);

  async function open(id: string) {
    setError(null);
    setOpening(true);

    try {
      setSelected(await experimentApi.get(id));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to retrieve experiment.',
      );
    } finally {
      setOpening(false);
    }
  }

  async function cancel(id: string) {
    setError(null);

    try {
      await experimentApi.cancel(id);
      await open(id);
      setRevision(value => value + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Cancellation failed.',
      );
    }
  }

  function download() {
    if (!selected) return;

    const blob = new Blob(
      [JSON.stringify(selected, null, 2)],
      { type: 'application/json' },
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `experiment-${selected.id}.json`;
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const simulation =
    selected?.kind === 'simulation' &&
    selected.status === 'completed'
      ? selected.result as SimulationResult
      : null;

  const research =
    selected?.kind === 'research' &&
    selected.status === 'completed'
      ? selected.result as ResearchResult
      : null;

  return (
    <div className="space-y-4">
      <section className="panel space-y-4">
        <div className="flex flex-wrap justify-between gap-3">
          <div>
            <h2 className="text-xl font-display flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" />
              Saved Experiments
            </h2>

            <p className="text-sm text-muted-foreground mt-2">
              Persistent scientific execution records.
            </p>
          </div>

          <Button
            variant="outline"
            disabled={loading}
            onClick={() => setRevision(value => value + 1)}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {error && <p role="alert">{error}</p>}

        {loading && (
          <p role="status">Loading experiments...</p>
        )}

        {!loading && items.length === 0 && (
          <p className="text-muted-foreground">
            No experiments on this page.
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr>
                {['Name', 'Type', 'Status', 'Created', 'Action']
                  .map(label => (
                    <th key={label} scope="col" className="p-3">
                      {label}
                    </th>
                  ))}
              </tr>
            </thead>

            <tbody>
              {items.map(item => (
                <tr key={item.id} className="border-t border-border">
                  <td className="p-3">{item.name}</td>
                  <td className="p-3 capitalize">{item.kind}</td>
                  <td className="p-3 capitalize">{item.status}</td>
                  <td className="p-3 whitespace-nowrap">
                    {new Date(item.createdAt).toLocaleString()}
                  </td>
                  <td className="p-3">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={opening}
                      onClick={() => void open(item.id)}
                    >
                      Open
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            disabled={offset === 0 || loading}
            onClick={() =>
              setOffset(value => Math.max(0, value - PAGE_SIZE))
            }
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          <span className="text-xs text-muted-foreground">
            Page {Math.floor(offset / PAGE_SIZE) + 1}
          </span>

          <Button
            variant="outline"
            disabled={items.length < PAGE_SIZE || loading}
            onClick={() => setOffset(value => value + PAGE_SIZE)}
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      {selected && (
        <section className="panel space-y-4">
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <h3 className="font-display text-lg">
                {selected.name}
              </h3>
              <p className="text-sm capitalize">
                Status: {selected.status}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={opening}
                onClick={() => void open(selected.id)}
              >
                Refresh status
              </Button>

              {['queued', 'running'].includes(selected.status) && (
                <Button
                  variant="outline"
                  onClick={() => void cancel(selected.id)}
                >
                  Cancel
                </Button>
              )}

              <Button variant="outline" onClick={download}>
                <Download className="w-4 h-4 mr-2" />
                Export record
              </Button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground break-all">
            ID: {selected.id}
          </p>

          <p className="text-xs text-muted-foreground">
            Engine: {selected.engineVersion}
          </p>

          {selected.errorMessage && (
            <p role="alert">{selected.errorMessage}</p>
          )}

          {simulation && (
            <div className="grid xl:grid-cols-2 gap-4">
              <PopulationChart result={simulation} />
              <UncertaintyDisplay result={simulation} />
            </div>
          )}

          {research && (
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="bg-secondary p-4 rounded">
                Original holdout MAE
                <p className="text-2xl">
                  {research.calibration.originalHoldout.mae.toFixed(2)}
                </p>
              </div>

              <div className="bg-secondary p-4 rounded">
                Calibrated holdout MAE
                <p className="text-2xl">
                  {research.calibration.calibratedHoldout.mae.toFixed(2)}
                </p>
              </div>
            </div>
          )}

          <details>
            <summary className="cursor-pointer">
              Configuration and provenance
            </summary>

            <pre className="mt-3 overflow-auto max-h-96 text-xs">
              {JSON.stringify({
                configuration: selected.configuration,
                provenance: selected.provenance,
              }, null, 2)}
            </pre>
          </details>

          <p className="text-xs text-muted-foreground">
            Experimental model outputs. Not independently
            validated ecological forecasts.
          </p>
        </section>
      )}
    </div>
  );
}
