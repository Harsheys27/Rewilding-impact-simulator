import '@/styles/workspace.css';
import '@/styles/simulator-expedition.css';
import { Link } from 'react-router-dom';
import { useState, useCallback, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import {
  Activity,
  FlaskConical,
  BarChart3,
  Shield,
  AlertCircle,
  X,
} from 'lucide-react';

import { getLocationData, getSpeciesTraits } from '@/lib/dataPipeline';
import { regions } from '@/lib/regionsData';
import { SimulationControls, type ExperimentDraft } from '@/components/SimulationControls';
import { PopulationChart } from '@/components/PopulationChart';
import { FoodWebGraph } from '@/components/FoodWebGraph';
import { EcosystemHealthPanel } from '@/components/EcosystemHealthPanel';
import { RecommendationsPanel } from '@/components/RecommendationsPanel';
import { UncertaintyDisplay } from '@/components/UncertaintyDisplay';


import { StatusBar } from '@/components/StatusBar';

import type {
  SimulationResult,
  SimulationConfig,
} from '@/lib/types';

import { useExperiment } from '@/hooks/useExperiment';
import { serializeSimulation } from '@/lib/experimentApi';


const ValidationModule = lazy(() =>
  import('@/components/ValidationModule').then(module => ({
    default: module.ValidationModule,
  })),
);

const ExperimentHistory = lazy(() =>
  import('@/components/ExperimentHistory').then(module => ({
    default: module.ExperimentHistory,
  })),
);

const PipelineViewer = lazy(() =>
  import('@/components/PipelineViewer').then(module => ({
    default: module.PipelineViewer,
  })),
);

const Index = () => {
  const [result, setResult] =
    useState<SimulationResult | null>(null);

  const [playbackIndex, setPlaybackIndex] = useState<number | undefined>(undefined);
  const [draft, setDraft] = useState<ExperimentDraft | null>(null);
  const biome = regions.find(r => r.locations.some(l => l.name === draft?.location))?.id ?? (draft?.location === "Yellowstone, USA" ? "forest" : undefined);
  const execution = useExperiment<SimulationResult>();
  const { isRunning, run } = execution;

  const [activeTab, setActiveTab] = useState<
    'simulation' | 'validation' | 'pipeline' | 'history'
  >('simulation');

  const [config, setConfig] =
    useState<SimulationConfig | null>(null);

  const simulationError = execution.error;

  const dismissSimulationError = execution.clearError;

  const handleRunSimulation = useCallback(
    async (simConfig: SimulationConfig) => {
      setResult(null);
      setPlaybackIndex(undefined);
      setConfig(simConfig);

      const completed = await run(
        `${simConfig.location} simulation`,
        'simulation',
        serializeSimulation(simConfig),
      );

      if (completed?.status === 'completed') {
        setResult(completed.result);
      }
    },
    [run],
  );

  const tabs = [
    {
      id: 'simulation' as const,
      label: 'Simulation',
      icon: Activity,
    },
    {
      id: 'validation' as const,
      label: 'Research',
      icon: Shield,
    },
    {
      id: 'history' as const,
      label: 'Experiments',
      icon: BarChart3,
    },
    {
      id: 'pipeline' as const,
      label: 'Data Pipeline',
      icon: FlaskConical,
    },
  ];

  return (
    <div className="science-shell expedition-lab">
      {/* Header */}
      <header className="science-header">
        <div className="science-container py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="Return to homepage" className="w-10 h-10 flex items-center justify-center">
              <img
                src="/logo.png"
                alt="Rewilding Impact Simulator logo"
                className="w-10 h-10 object-contain"
              />
            </Link>

            <div>
              <h1 className="text-lg font-bold text-foreground tracking-tight">
                Rewilding Impact Simulator
              </h1>

              <p className="text-xs text-muted-foreground">
                Experimental computational ecology
              </p>
            </div>
          </div>

          <Link
            to="/#ecosystems"
            className="text-xs text-muted-foreground hover:text-primary"
          >
            Ecosystem atlas
          </Link>
        </div>

        <nav
          aria-label="Scientific workspace"
          className="science-container science-tabs"
        >
          {tabs.map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={activeTab === tab.id}
              className="science-tab"
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="science-container py-6">
        <AnimatePresence mode="wait">
          {/* Simulation Tab */}
          {activeTab === 'simulation' && (
            <motion.div
              key="simulation"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="science-workspace">
                <div className="lab-workspace-heading">
                  <div><p className="science-kicker">003-00 / Computational ecology</p><h2>Experiment station</h2></div>
                  <span className="lab-state" role="status">{isRunning ? 'EXECUTING' : simulationError ? 'REQUEST FAILED' : result ? 'RESULT AVAILABLE' : 'CONFIGURATION MODE'}</span>
                </div>
                {/* Left: Simulation Controls */}
                <div className="science-controls">
                  <SimulationControls
                    onDraftChange={setDraft}
                    onRun={handleRunSimulation}
                    isRunning={isRunning}
                  />
                </div>

                {/* Right: Simulation Results */}
                <div
                  className="science-results space-y-5"
                  aria-busy={isRunning}
                >
                  {/* Simulation Error */}
                  {simulationError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-500/30 bg-red-500/10 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />

                          <div>
                            <h3 className="font-semibold text-red-400">
                              Simulation failed
                            </h3>

                            <p className="mt-1 text-sm text-muted-foreground">
                              {simulationError}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={dismissSimulationError}
                          aria-label="Dismiss simulation error"
                          className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={dismissSimulationError}
                        className="mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}

                  {!result && !isRunning && draft && (
                    <section className="lab-atlas" aria-label="Current experiment inputs">
                      <div className="lab-site" style={biome ? { backgroundImage: `linear-gradient(0deg,#0a0c09 0%,transparent 90%),url('/media/expedition/${biome}.webp')` } : undefined}>
                        <div className="lab-site-meta"><span>01 / STUDY SITE</span><span>SCENARIO INPUT</span></div>
                        <div><p className="science-kicker">{biome ? 'Illustrative biome photography' : 'Model location'}</p><h2>{draft.location}</h2><p>{getLocationData(draft.location).habitat.join(' / ')}</p></div>
                      </div>
                      <div className="lab-metrics"><div><small>BASE TEMPERATURE / ASSUMED</small><strong>{getLocationData(draft.location).baseTemp}°C</strong></div><div><small>HORIZON</small><strong>{draft.years}<em> yr</em></strong></div><div><small>MONTE CARLO</small><strong>{draft.runs}<em> runs</em></strong></div><div><small>SEED</small><strong>{draft.seed || '—'}</strong></div></div>
                      <div className="lab-manifest"><div className="lab-manifest-head"><span>02 / POPULATION MANIFEST</span><span>{draft.species.length} SELECTED</span></div>
                      {draft.species.map((sp,i) => { const traits = getSpeciesTraits(sp.name); return <div className="lab-specimen" key={`${sp.name}-${i}`}><span className="lab-specimen-index">{String(i+1).padStart(2,'0')}</span><div><strong>{sp.name}</strong><small>{traits?.type ?? 'Unsupported'}{traits ? ` / trophic level ${traits.trophicLevel}` : ''}</small></div><div className="lab-pop"><strong>{sp.population.toLocaleString()}</strong><small>INITIAL INPUT</small></div></div>; })}
                      {!draft.species.length && <p className="p-4">Add species to configure an experiment.</p>}
                      </div>
                      <div className="lab-ready"><span>03 / EXECUTION</span><p>{simulationError ? 'Execution failed. Check the error above.' : 'Ready for configuration review. Run the experiment to generate population trajectories and uncertainty intervals.'}</p><small>Inputs are hypothetical, not observed census data. No results have been generated.</small></div>
                    </section>
                  )}

                  {/* Loading State */}
                  {isRunning && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="lab-running panel flex flex-col items-center justify-center min-h-[400px]"
                    >
                      <div className="lab-scan" aria-hidden="true" />
                      <div className="polish-execution" aria-hidden="true">
                        <span>01 / SUBMIT CONFIGURATION</span>
                        <span data-current={!execution.experiment || execution.experiment.status === 'draft'}>02 / REGISTER EXPERIMENT</span>
                        <span data-current={execution.experiment?.status === 'queued' || execution.experiment?.status === 'running'}>03 / SERVER EXECUTION</span>
                      </div>
                      <div className="w-16 h-16 rounded-full border-2 border-primary border-t-transparent motion-safe:animate-spin mb-4" />

                      <p className="text-primary font-display">
                        Server execution: {execution.experiment?.status ?? 'submitting'}
                      </p>

                      <p className="text-sm text-muted-foreground mt-1">
                        {config?.monteCarloRuns ?? 50} iterations
                        × {config?.years ?? 30} years
                      </p>
                      <button
                        type="button"
                        onClick={execution.cancel}
                        className="mt-4 rounded border border-border px-4 py-2 text-sm"
                      >
                        Cancel experiment
                      </button>
                    </div>
                  )}

                  {execution.experiment?.status === 'cancelled' && !isRunning && (
                    <div role="status" className="panel">
                      Experiment cancelled. Record retained in history.
                    </div>
                  )}

                  {/* Successful Simulation Results */}
                  {result && !isRunning && !simulationError && (
                    <>
                      <div className="polish-result-banner" role="status">+ EXECUTION COMPLETE / RESULTS RECEIVED</div>
                      <div className="science-note">
                        Results are conditional on model assumptions
                        and the selected configuration. They are not
                        independently validated ecological forecasts.
                      </div>

                      <StatusBar
                        result={result}
                        config={config}
                      />

                      {/* Population and Uncertainty */}
                      <div className="grid grid-cols-1 gap-4">
                        <PopulationChart result={result} onStepChange={setPlaybackIndex} />

                        <UncertaintyDisplay result={result} />
                      </div>

                      {/* Ecosystem Analysis */}
                      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                        <EcosystemHealthPanel result={result} />

                        <FoodWebGraph result={result} stepIndex={playbackIndex} />

                        <div className="flex flex-col gap-4">
                          <div className="panel">
                            <h3 className="data-label mb-2 flex items-center gap-2">
                              <BarChart3 className="w-4 h-4" />
                              Simulated endpoint persistence
                            </h3>

                            <div className="space-y-2">
                              {Object.entries(
                                result.survivalProbabilities
                              ).map(([sp, prob]) => (
                                <div key={sp}>
                                  <div className="flex justify-between text-sm mb-1">
                                    <span className="text-foreground">
                                      {sp}
                                    </span>

                                    <span
                                      className={
                                        prob > 0.7
                                          ? 'text-success'
                                          : prob > 0.4
                                            ? 'text-accent'
                                            : 'text-danger'
                                      }
                                    >
                                      {(prob * 100).toFixed(0)}%
                                    </span>
                                  </div>

                                  <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                                    <div
                                      className={`h-full rounded-full transition-all ${
                                        prob > 0.7
                                          ? 'bg-success'
                                          : prob > 0.4
                                            ? 'bg-accent'
                                            : 'bg-danger'
                                      }`}
                                      style={{
                                        width: `${prob * 100}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Recommendations */}
                      <RecommendationsPanel
                        recommendations={result.recommendations}
                      />
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Validation Tab */}
          {activeTab === 'validation' && (
            <motion.div
              key="validation"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Suspense fallback={
                <div role="status" className="panel">
                  Loading scientific module...
                </div>
              }>
                <ValidationModule />
              </Suspense>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div key="history">
              <Suspense fallback={
                <div role="status" className="panel">
                  Loading scientific module...
                </div>
              }>
                <ExperimentHistory />
              </Suspense>
            </motion.div>
          )}

          {/* Data Pipeline Tab */}
          {activeTab === 'pipeline' && (
            <motion.div
              key="pipeline"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Suspense fallback={
                <div role="status" className="panel">
                  Loading scientific module...
                </div>
              }>
                <PipelineViewer />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default Index;