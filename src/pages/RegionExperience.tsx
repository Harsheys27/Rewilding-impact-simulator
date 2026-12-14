import '@/styles/workspace.css';
import { getAvailableSpecies, getAvailableLocations } from '@/lib/dataPipeline';
import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, MapPin, Plus, Minus, Play } from 'lucide-react';
import { regions } from '@/lib/regionsData';
import type { ExtinctSpecies, ExistingSpecies } from '@/lib/regionsData';
import { SpeciesCard } from '@/components/SpeciesCard';
import { SpeciesModal } from '@/components/SpeciesModal';
import { Button } from '@/components/ui/button';

type SpeciesForSim = { name: string; population: number; isExtinct: boolean };

const RegionExperience = () => {
  const { regionId } = useParams<{ regionId: string }>();
  const navigate = useNavigate();
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [selectedSpecies, setSelectedSpecies] = useState<ExtinctSpecies | null>(null);
  const [simulationList, setSimulationList] = useState<SpeciesForSim[]>([]);
  const [initialized, setInitialized] = useState<string | null>(null);

  const region = regions.find(r => r.id === regionId);

  const activeLocation = useMemo(() => {
    if (!region) return null;
    if (selectedLocation) return region.locations.find(l => l.id === selectedLocation) || null;
    return region.locations[0] || null;
  }, [region, selectedLocation]);

  // Auto-populate existing species when location changes
  if (activeLocation && initialized !== activeLocation.id) {
    const initial: SpeciesForSim[] = activeLocation.existingSpecies.map(s => ({
      name: s.name,
      population: s.population,
      isExtinct: false,
    }));
    setSimulationList(initial);
    setInitialized(activeLocation.id);
  }

  if (!region) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Region not found</p>
          <button onClick={() => navigate('/')} className="text-primary underline">Go back</button>
        </div>
      </div>
    );
  }

  const addExtinctToSim = (sp: ExtinctSpecies) => {
    if (simulationList.find(s => s.name === sp.name)) return;
    setSimulationList(prev => [...prev, { name: sp.name, population: 50, isExtinct: true }]);
  };

  const removeFromSim = (name: string) => {
    setSimulationList(prev => prev.filter(s => s.name !== name));
  };

  const isInSim = (name: string) => simulationList.some(s => s.name === name);

  const unsupportedSpecies = simulationList.filter(
    species => !getAvailableSpecies().includes(species.name),
  );

  const supportedLocation = Boolean(
    activeLocation &&
    getAvailableLocations().includes(activeLocation.name),
  );

  const canRun =
    simulationList.length > 0 &&
    unsupportedSpecies.length === 0 &&
    supportedLocation;

  const handleRunSimulation = () => {
    if (!canRun) return;
    const speciesParam = simulationList.map(s => `${s.name}:${s.population}`).join(',');
    navigate(`/simulator?location=${encodeURIComponent(activeLocation?.name ?? '')}&species=${encodeURIComponent(speciesParam)}`);
  };

  return (
    <div className="science-shell">
      {/* Header */}
      <header className="science-header">
        <div className="science-container py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            aria-label="Return to ecosystem atlas"
            className="w-9 h-9 rounded-full bg-secondary/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-display">{region.subtitle}</p>
            <h1 className="text-xl font-bold font-display text-foreground">{region.name}</h1>
          </div>
        </div>
      </header>

      <section className="atlas-hero">
        <div
          aria-hidden="true"
          className={`absolute inset-0 -z-20 bg-gradient-to-br ${region.gradient} opacity-30`}
        />
        <div className="science-container">
          <p className="science-kicker mb-5">
            Ecosystem atlas / {region.subtitle}
          </p>
          <h1 className="science-title mb-6">
            {region.name}
          </h1>
          <p className="max-w-xl text-muted-foreground leading-relaxed">
            {region.description}
          </p>
          <p className="mt-6 text-xs text-primary">
            {region.locations.length} study locations
          </p>
        </div>
      </section>

      <main className="science-container py-8">
        {/* Location tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {region.locations.map(loc => (
            <button
              key={loc.id}
              onClick={() => setSelectedLocation(loc.id)}
              aria-pressed={activeLocation?.id === loc.id}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-display transition-all ${
                activeLocation?.id === loc.id
                  ? 'bg-primary/20 text-primary border border-primary/30'
                  : 'bg-secondary/50 text-muted-foreground border border-border/30 hover:text-foreground hover:border-border'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              {loc.name}
            </button>
          ))}
        </div>

        {activeLocation && (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeLocation.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {/* Existing ecosystem */}
              <section className="mb-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                  <h2 className="atlas-section-heading text-foreground">Existing species</h2>
                  <span className="text-xs text-muted-foreground bg-secondary/60 px-2 py-0.5 rounded-full">
                    {activeLocation.existingSpecies.length} species
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {activeLocation.existingSpecies.map((sp, i) => (
                    <ExistingSpeciesCard
                      key={sp.id}
                      species={sp}
                      index={i}
                      inSim={isInSim(sp.name)}
                      onRemove={() => removeFromSim(sp.name)}
                      onAdd={() => setSimulationList(prev => [...prev, { name: sp.name, population: sp.population, isExtinct: false }])}
                    />
                  ))}
                </div>
              </section>

              {/* Extinct species for reintroduction */}
              <section className="mb-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: region.accentColor }} />
                  <h2 className="atlas-section-heading text-foreground">Hypothetical reintroduction candidates</h2>
                  <span className="text-xs text-muted-foreground bg-secondary/60 px-2 py-0.5 rounded-full">
                    {activeLocation.extinctSpecies.length} species
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {activeLocation.extinctSpecies.map((sp, i) => (
                    <SpeciesCard
                      key={sp.id}
                      species={sp}
                      index={i}
                      onClick={() => setSelectedSpecies(sp)}
                      inSim={isInSim(sp.name)}
                      onToggleSim={() => isInSim(sp.name) ? removeFromSim(sp.name) : addExtinctToSim(sp)}
                    />
                  ))}
                </div>
              </section>

              {/* Simulation panel */}
              <section className="panel border-primary/20 mb-8">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-display font-semibold text-foreground text-base">Ecosystem Simulation</h3>
                    <p className="text-xs text-muted-foreground">
                      {simulationList.length} species loaded · {simulationList.filter(s => s.isExtinct).length} reintroduced
                    </p>
                  </div>
                  <Button
                    onClick={handleRunSimulation}
                    disabled={!canRun}
                    className="gap-2 font-display"
                  >
                    <Play className="w-4 h-4" /> Configure experiment
                  </Button>
                </div>
                <div className="science-note mb-4">
                  Regional species and population values are
                  educational scenario inputs, not verified
                  population censuses.
                  {!supportedLocation && (
                    <p className="mt-2">
                      This location is not currently supported
                      by the scientific engine.
                    </p>
                  )}
                  {unsupportedSpecies.length > 0 && (
                    <p className="mt-2">
                      Remove unsupported species before running:
                      {' '}
                      {unsupportedSpecies.map(s => s.name).join(', ')}.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {simulationList.map(sp => (
                    <span
                      key={sp.name}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-display ${
                        sp.isExtinct
                          ? 'bg-accent/15 text-accent border border-accent/30'
                          : 'bg-primary/10 text-primary border border-primary/20'
                      }`}
                    >
                      {sp.name}
                      <span className="text-muted-foreground">({sp.population})</span>
                      <button
                        onClick={() => removeFromSim(sp.name)}
                        aria-label={`Remove ${sp.name}`}
                        className="ml-1 hover:text-destructive transition-colors"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </section>

              {/* Data source */}
              <p className="text-xs text-muted-foreground leading-relaxed">
                Educational regional profiles. Consult the Data Pipeline for documented scientific evidence and provenance.
              </p>
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* Species Modal */}
      <SpeciesModal
        species={selectedSpecies}
        regionId={region.id}
        locationName={activeLocation?.name ?? ''}
        onClose={() => setSelectedSpecies(null)}
        onAddToSim={(sp) => addExtinctToSim(sp)}
        inSim={selectedSpecies ? isInSim(selectedSpecies.name) : false}
      />
    </div>
  );
};

function ExistingSpeciesCard({
  species,
  index,
  inSim,
  onRemove,
  onAdd,
}: {
  species: ExistingSpecies;
  index: number;
  inSim: boolean;
  onRemove: () => void;
  onAdd: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="atlas-species flex items-start gap-3"
    >
      <span className="text-3xl select-none">{species.image}</span>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-foreground truncate">{species.name}</h4>
        <p className="text-[10px] text-muted-foreground italic truncate">{species.scientificName}</p>
        <p className="text-[10px] text-muted-foreground mt-1 line-clamp-1">{species.notes}</p>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-[10px] text-primary bg-primary/10 px-1.5 py-0.5 rounded font-display">
            Scenario input: {species.population.toLocaleString()}
          </span>
          <span className="text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded capitalize font-display">
            {species.type}
          </span>
        </div>
      </div>
      <button
        onClick={inSim ? onRemove : onAdd}
        className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
          inSim
            ? 'bg-destructive/15 text-destructive hover:bg-destructive/25'
            : 'bg-primary/10 text-primary hover:bg-primary/20'
        }`}
        aria-label={inSim ? `Remove ${species.name}` : `Add ${species.name}`}
        title={inSim ? 'Remove from simulation' : 'Add to simulation'}
      >
        {inSim ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
      </button>
    </motion.div>
  );
}

export default RegionExperience;
