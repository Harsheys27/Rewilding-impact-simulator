import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Play, Plus, X, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { getAvailableSpecies, getAvailableLocations, getLocationData, createSpeciesAgent } from '@/lib/dataPipeline';
import type { SimulationConfig, ClimateScenario } from '@/lib/types';
import { createSeededRandom } from '@/lib/random';

interface Props {
  onRun: (config: SimulationConfig) => void;
  isRunning: boolean;
  onDraftChange?: (draft: ExperimentDraft) => void;
}

export interface ExperimentDraft { location: string; species: SpeciesEntry[]; years: number; runs: number; climate: ClimateScenario; seed: string; }

interface SpeciesEntry {
  name: string;
  population: number;
}

export function SimulationControls({ onRun, isRunning, onDraftChange }: Props) {
  const [searchParams] = useSearchParams();

  // Parse URL params for pre-loaded species
  const urlLocation = searchParams.get('location') || '';
  const urlSpecies = searchParams.get('species') || '';

  const parseUrlSpecies = (): SpeciesEntry[] => {
    if (!urlSpecies) return [{ name: 'Gray Wolf', population: 30 }, { name: 'Elk', population: 8000 }];
    // Support format: "Name:pop,Name:pop" or just "Name"
    return urlSpecies.split(',').map(entry => {
      const [name, popStr] = entry.split(':');
      const population = Number.parseInt(popStr, 10);
      return {
        name: name.trim(),
        population: Number.isNaN(population) ? 50 : population,
      };
    }).filter(e => e.name);
  };

  const getInitialLocation = (): string => {
    if (urlLocation) {
      const available = getAvailableLocations();
      if (available.includes(urlLocation)) return urlLocation;
    }
    return 'Yellowstone, USA';
  };

  const [selectedSpecies, setSelectedSpecies] = useState<SpeciesEntry[]>(parseUrlSpecies);
  const [location, setLocation] = useState(getInitialLocation);
  const [climateScenario, setClimateScenario] = useState<ClimateScenario>('current');
  const [years, setYears] = useState(30);
  const [monteCarloRuns, setMonteCarloRuns] = useState(50);
  const [seed, setSeed] = useState('42');

const numericSeed = Number(seed);

const isValidSeed =
  seed.trim() !== '' &&
  Number.isInteger(numericSeed) &&
  numericSeed >= 0 &&
  numericSeed <= 0xffffffff;
  const [useGeneticOptimization, setUseGeneticOptimization] = useState(false);
  const [addingSpecies, setAddingSpecies] = useState(false);

  useEffect(() => { onDraftChange?.({ location, species: selectedSpecies, years, runs: monteCarloRuns, climate: climateScenario, seed }); }, [onDraftChange, location, selectedSpecies, years, monteCarloRuns, climateScenario, seed]);

  const availableSpecies = getAvailableSpecies().filter(s => !selectedSpecies.find(ss => ss.name === s));

  const invalidSpecies = selectedSpecies.filter(
    species =>
      !getAvailableSpecies().includes(species.name) ||
      !Number.isInteger(species.population) ||
      species.population < 0 ||
      species.population > 1_000_000_000,
  );

  const hasDuplicateSpecies =
    new Set(selectedSpecies.map(s => s.name)).size !==
    selectedSpecies.length;

  const handleRun = () => {
  if (
    !isValidSeed ||
    invalidSpecies.length > 0 ||
    hasDuplicateSpecies ||
    selectedSpecies.length === 0
  ) return;

  const random = createSeededRandom(
  (numericSeed ^ 0x9e3779b9) >>> 0
);
    const locData = getLocationData(location);
    const climateParams = {
      current: { scenario: 'current' as const, baseTemp: locData.baseTemp, tempChangePerYear: 0.02, precipitationChange: 1.0, extremeEventFrequency: 2 },
      rcp45: { scenario: 'rcp45' as const, baseTemp: locData.baseTemp, tempChangePerYear: 0.04, precipitationChange: 0.95, extremeEventFrequency: 4 },
      rcp85: { scenario: 'rcp85' as const, baseTemp: locData.baseTemp, tempChangePerYear: 0.08, precipitationChange: 0.85, extremeEventFrequency: 8 },
    };

    const agents = selectedSpecies
  .map(s =>
    createSpeciesAgent(
      s.name,
      s.population,
      useGeneticOptimization,
      random
    )
  )
  .filter(Boolean) as NonNullable<
    ReturnType<typeof createSpeciesAgent>
  >[];

    onRun({
  species: agents,
  climate: climateParams[climateScenario],
  years,
  location,
  monteCarloRuns,
  useGeneticOptimization,
        seed: numericSeed,
    });
  };

  return (
    <div className="panel space-y-6">
      <h2 className="data-label flex items-center gap-2">
        <Settings2 className="w-4 h-4" /> Experiment configuration
      </h2>

      {/* Location */}
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Location</label>
        <Select value={location} onValueChange={setLocation}>
          <SelectTrigger aria-label="Study location" className="bg-secondary border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {getAvailableLocations().map(loc => (
              <SelectItem key={loc} value={loc}>{loc}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Climate Scenario */}
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Climate Scenario</label>
        <Select value={climateScenario} onValueChange={(v) => setClimateScenario(v as ClimateScenario)}>
          <SelectTrigger aria-label="Climate scenario" className="bg-secondary border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="current">Current Climate</SelectItem>
            <SelectItem value="rcp45">RCP 4.5 (Moderate)</SelectItem>
            <SelectItem value="rcp85">RCP 8.5 (Severe)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Species */}
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Species ({selectedSpecies.length})</label>
        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
          {selectedSpecies.map((sp, i) => (
            <div key={`${sp.name}-${i}`} className="bg-secondary rounded-md p-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-foreground truncate">{sp.name}</span>
                <button
                  aria-label={`Remove ${sp.name}`}
                  onClick={() => setSelectedSpecies(prev => prev.filter((_, idx) => idx !== i))}
                  className="text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground w-8">Pop:</span>
                <input
                  type="number"
                  aria-label={`${sp.name} initial population`}
                  min={0}
                  max={1000000000}
                  step={1}
                  value={sp.population}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    setSelectedSpecies(prev => prev.map((s, idx) => idx === i ? { ...s, population: val } : s));
                  }}
                  className="flex-1 bg-muted border border-border rounded px-2 py-1 text-xs text-foreground"
                />
              </div>
            </div>
          ))}

          {addingSpecies && availableSpecies.length > 0 ? (
            <Select onValueChange={(v) => { setSelectedSpecies(prev => [...prev, { name: v, population: 50 }]); setAddingSpecies(false); }}>
              <SelectTrigger aria-label="Add species" className="bg-secondary border-border">
                <SelectValue placeholder="Select species..." />
              </SelectTrigger>
              <SelectContent>
                {availableSpecies.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <button
              onClick={() => setAddingSpecies(true)}
              className="w-full flex items-center justify-center gap-1 py-1.5 border border-dashed border-border rounded text-xs text-muted-foreground hover:text-primary hover:border-primary transition-colors"
              disabled={availableSpecies.length === 0}
            >
              <Plus className="w-3 h-3" /> Add Species
            </button>
          )}
        </div>
      </div>

      {/* Simulation Years */}
      <div>
        <div className="flex justify-between mb-1">
          <label className="text-xs text-muted-foreground">Simulation Duration</label>
          <span className="text-xs text-primary font-display">{years} years</span>
        </div>
        <Slider aria-label="Simulation duration in years" value={[years]} onValueChange={([v]) => setYears(v)} min={10} max={100} step={5} />
      </div>

      {/* Monte Carlo Runs */}
      <div>
        <div className="flex justify-between mb-1">
          <label className="text-xs text-muted-foreground">Monte Carlo Runs</label>
          <span className="text-xs text-primary font-display">{monteCarloRuns}</span>
        </div>
        <Slider aria-label="Monte Carlo runs" value={[monteCarloRuns]} onValueChange={([v]) => setMonteCarloRuns(v)} min={10} max={200} step={10} />
      </div>

      {/* Hypothetical genetic fitness */}

{/* Simulation Seed */}
<div className="space-y-1">
  <label
    htmlFor="simulation-seed"
    className="text-xs text-muted-foreground block"
  >
    Simulation Seed
  </label>

  <input
    id="simulation-seed"
    type="number"
    min={0}
    max={4294967295}
    step={1}
    value={seed}
    onChange={e => setSeed(e.target.value)}
    disabled={isRunning}
    aria-invalid={!isValidSeed}
    className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm text-foreground"
  />

  <p className="text-xs text-muted-foreground">
    Identical settings and seeds reproduce results.
  </p>

  {!isValidSeed && (
    <p className="text-xs text-destructive">
      Enter an integer between 0 and 4294967295.
    </p>
  )}
</div>


      <div className="flex items-center justify-between">
        <div>
          <label className="text-xs text-foreground">Hypothetical genetic fitness</label>
          <p className="text-xs text-muted-foreground">Experimental fitness adjustment; not a gene-editing model</p>
        </div>
        <Switch aria-label="Hypothetical genetic fitness" checked={useGeneticOptimization} onCheckedChange={setUseGeneticOptimization} />
      </div>

      {(invalidSpecies.length > 0 || hasDuplicateSpecies) && (
        <div role="alert" className="science-note">
          Use supported, unique species with integer populations
          between zero and one billion.
        </div>
      )}

      <p className="text-xs leading-relaxed text-muted-foreground">
        Climate scenarios and demographic parameters are
        provisional model assumptions.
      </p>

      {/* Run Button */}
      <Button
        onClick={handleRun}
        disabled={
  isRunning ||
  selectedSpecies.length === 0 ||
  !isValidSeed ||
  invalidSpecies.length > 0 ||
  hasDuplicateSpecies
}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-display"
      >
        {isRunning ? (
          <span className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
            Simulating...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Play className="w-4 h-4" /> Run Simulation
          </span>
        )}
      </Button>
    </div>
  );
}
