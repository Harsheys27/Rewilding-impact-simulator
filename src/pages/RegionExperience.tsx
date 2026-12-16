import '@/styles/region-expedition.css';
import { useState, useEffect, useRef, lazy, Suspense } from 'react';
const ParticleTransition = lazy(() => import('@/components/motion/ParticleTransition'));
import { Link, useParams, useNavigate } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { motion, useReducedMotion } from 'framer-motion';
import { regions } from '@/lib/regionsData';
import type { Region, Location, ExistingSpecies, ExtinctSpecies } from '@/lib/regionsData';
import { getAvailableSpecies, getAvailableLocations } from '@/lib/dataPipeline';

type Entry = { name: string; population: number; isExtinct: boolean };
type Specimen = ExistingSpecies | ExtinctSpecies;
const media = '/media/expedition/';
const photographs: Record<string, string> = { 'Gray Wolf': 'wolf', 'American Bison': 'bison', 'Arctic Fox': 'fox' };
const films = new Set(['desert', 'forest', 'arctic']);
const initialEntries = (location: Location) => location.existingSpecies.map(s => ({ name: s.name, population: s.population, isExtinct: false }));

export default function RegionExperience() {
  const { regionId } = useParams<{ regionId: string }>();
  const region = regions.find(r => r.id === regionId);
  if (!region || !region.locations.length) return <main className="re-shell re-missing"><h1>Region unavailable.</h1><Link to="/">Return to atlas ↗</Link></main>;
  return <Expedition key={region.id} region={region} />;
}

function Expedition({ region }: { region: Region }) {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [transitionSequence, setTransitionSequence] = useState(0);
  const animated = !reduced && !paused;
  const [location, setLocation] = useState(region.locations[0]);
  const [entries, setEntries] = useState<Entry[]>(() => initialEntries(region.locations[0]));
  const [detail, setDetail] = useState<Specimen | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const hero = useRef<HTMLElement>(null);
  const available = getAvailableSpecies();
  const supported = getAvailableLocations().includes(location.name);
  const unsupported = entries.filter(e => !available.includes(e.name));
  const canRun = supported && entries.length > 0 && unsupported.length === 0;
  const index = regions.indexOf(region) + 1;
  const code = String(index).padStart(2, '0');
  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => {
    const el = video.current;
    const target = hero.current;
    if (!el || !target) return;
    if (!animated) { el.pause(); return; }
    let visible = false;
    const sync = () => {
      if (visible && !document.hidden) void el.play().catch(() => {}); else el.pause();
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(target);
    document.addEventListener("visibilitychange", sync);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync); el.pause(); };
  }, [animated]);
  function selectLocation(next: Location) {
    if (next.id === location.id) return;
    setTransitionSequence(n => n + 1);
    setDetail(null); setLocation(next); setEntries(initialEntries(next));
  }
  function toggle(s: Specimen) {
    setEntries(prev => prev.some(e => e.name === s.name) ? prev.filter(e => e.name !== s.name) : [...prev, { name: s.name, population: 'population' in s ? s.population : 50, isExtinct: !('population' in s) }]);
  }
  function run() {
    if (!canRun) return;
    navigate(`/simulator?location=${encodeURIComponent(location.name)}&species=${encodeURIComponent(entries.map(e => `${e.name}:${e.population}`).join(','))}`);
  }
  const specimen = (s: Specimen, i: number) => {
    const included = entries.some(e => e.name === s.name);
    const photo = photographs[s.name];
    return <article className="re-specimen" key={s.id}>
      <button className="re-specimen-main" onClick={() => setDetail(s)}>
        <span className="re-id">SPEC / {String(i+1).padStart(2,'0')} <span>↗</span></span>
        {photo ? <img src={`${media}${photo}.webp`} alt={s.name} loading="lazy" /> : <div className="re-taxonomy" aria-hidden="true"><span>+</span><strong>{s.scientificName.split(' ').map(w => w[0]).slice(0,2).join('')}</strong><span>+</span></div>}
        <h3>{s.name}</h3><i>{s.scientificName}</i>
        <span className="re-role">{s.type} / Trophic level {s.trophicLevel}</span>
      </button>
      <div className="re-specimen-bottom"><span>{available.includes(s.name) ? 'Engine registered' : 'Educational only'}</span><button aria-pressed={included} aria-label={`${included ? 'Remove' : 'Add'} ${s.name}`} onClick={() => toggle(s)}>{included ? '− REMOVE' : '+ ADD'}</button></div>
    </article>;
  };
  return <div className={`re-shell ${animated ? 're-animated' : 're-still'}`}>
    <header className="re-header"><Link to="/" className="re-brand"><img src="/logo.png" alt="Rewilding Impact Simulator" /></Link><span className="re-header-code">001-{code} / ECOSYSTEM ATLAS</span><button onClick={() => setPaused(p => !p)} disabled={!!reduced}>{reduced ? 'REDUCED MOTION' : paused ? 'ENABLE MOTION' : 'PAUSE MOTION'}</button><Link to="/#ecosystems">← ATLAS</Link></header>
    <section className="re-hero" ref={hero}>
      <img className="re-landscape" src={`${media}${region.id}.webp`} alt="" />
      {animated && films.has(region.id) && <video ref={video} className="re-landscape" src={`${media}${region.id}.mp4`} poster={`${media}${region.id}.webp`} muted loop playsInline preload="none" aria-hidden="true" />}
      <div className="re-shade" />
      <div className="re-hero-content"><p className="re-kicker">+ FIELD ARCHIVE / {code} — {region.subtitle}</p><motion.h1 initial={animated ? { y: 45, opacity: 0 } : false} animate={{ y: 0, opacity: 1 }} transition={{ duration: animated ? .65 : 0 }}>{region.name}</motion.h1><p>{region.description}</p><a className="re-action" href="#field-sites">ENTER FIELD SITE ↓</a></div>
      <div className="re-hero-foot"><span>BIOME {code} / 06</span><span>REGIONAL FOOTAGE · ILLUSTRATIVE</span><span>{region.locations.length} STUDY LOCATIONS</span></div>
    </section>
    <main>
      <section id="field-sites" className="re-sites"><div className="re-kicker">001 / SELECT STUDY LOCATION</div><h2>Field sites.</h2><div className="re-site-tabs" aria-label="Study locations">{region.locations.map((loc,i) => <button key={loc.id} aria-pressed={loc.id === location.id} onClick={() => selectLocation(loc)}><span>{String(i+1).padStart(2,'0')}</span>{loc.name}<span>↗</span></button>)}</div>
      <div style={{ position: 'relative' }}>
      {animated && transitionSequence > 0 && <Suspense fallback={null}><ParticleTransition image={`${media}${region.id}.webp`} sequence={transitionSequence} enabled={animated} /></Suspense>}
      <motion.div key={location.id} className="re-site-detail" initial={animated ? { clipPath: 'inset(0 100% 0 0)' } : false} animate={{ clipPath: 'inset(0 0% 0 0)' }} transition={{ duration: animated ? .5 : 0 }}><div><p className="re-kicker">ACTIVE FIELD SITE / {supported ? 'ENGINE SUPPORTED' : 'EDUCATIONAL ONLY'}</p><h3>{location.name}</h3><p>{location.habitat.join(' / ')}</p></div><div className="re-temp"><strong>{location.baseTemp}°C</strong><span>SCENARIO BASE TEMPERATURE</span></div></motion.div></div></section>
      <section className="re-archive"><p className="re-kicker">002 / LIVING REGISTRY</p><h2>Life on record.</h2><p className="re-intro">Explore the educational species registry. Select specimens to assemble your experiment.</p><div className="re-grid">{location.existingSpecies.map(specimen)}</div></section>
      <section className="re-archive re-candidates"><p className="re-kicker">003 / HYPOTHETICAL SCENARIOS</p><h2>What could return?</h2><p className="re-intro">Hypothetical reintroduction candidates. Registry classifications and viability estimates are provisional, not verified conservation assessments or release recommendations.</p><div className="re-grid">{location.extinctSpecies.map(specimen)}</div></section>
      <section className="re-experiment" id="experiment"><p className="re-kicker">004 / EXPERIMENT MANIFEST</p><h2>Assemble the future.</h2><p>{entries.length} species selected · {entries.filter(e => e.isExtinct).length} hypothetical additions</p><p className="re-notice">Regional species and population values are educational scenario inputs, not verified population censuses.</p>{!supported && <p className="re-notice">This location is not currently supported by the scientific engine.</p>}{unsupported.length > 0 && <p className="re-notice">Remove unsupported species before running: {unsupported.map(e => e.name).join(', ')}.</p>}
      <div className="re-manifest">{entries.map(e => <div key={e.name}><span>{e.name}<small>{e.isExtinct ? 'Hypothetical addition' : 'Existing registry'} · {available.includes(e.name) ? 'Registered' : 'Unsupported'}</small></span><strong>{e.population.toLocaleString()}</strong><button aria-label={`Remove ${e.name}`} onClick={() => setEntries(prev => prev.filter(x => x.name !== e.name))}>×</button></div>)}</div><button className="re-action" disabled={!canRun} onClick={run}>CONFIGURE EXPERIMENT ↗</button><p className="re-intro">Consult the Data Pipeline for documented scientific evidence and provenance.</p></section>
    </main><footer className="re-footer"><Link to="/">← RETURN TO ATLAS</Link><span>REWILDING / RESEARCH ARCHIVE</span><Link to="/simulator">RESEARCH WORKSPACE ↗</Link></footer>
    <Dialog.Root open={detail !== null} onOpenChange={open => { if (!open) setDetail(null); }}><Dialog.Portal><Dialog.Overlay className="re-overlay" />{detail && <Dialog.Content className="re-dossier"><Dialog.Close className="re-close" aria-label="Close specimen dossier">×</Dialog.Close><p className="re-kicker">SPECIMEN DOSSIER / {location.name}</p><Dialog.Title>{detail.name}</Dialog.Title><Dialog.Description>{detail.scientificName} · {detail.type}</Dialog.Description>{photographs[detail.name] && <img src={`${media}${photographs[detail.name]}.webp`} alt={detail.name} />}<dl>{Object.entries('population' in detail ? { Habitat: detail.habitat, Notes: detail.notes, 'Scenario population': detail.population.toLocaleString() } : { 'Registry period': detail.period, 'Registry extinction cause': detail.extinctionCause, Habitat: detail.habitat, Lineage: detail.evolvedFrom, 'Ecological role': detail.ecologicalRole, 'Hypothetical benefit': detail.reintroductionBenefit, 'Provisional viability score': String(detail.viability.overall) }).map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className="re-notice">Educational registry entry. Not a verified conservation assessment. {available.includes(detail.name) ? 'Species registered in engine.' : 'Species unsupported by engine.'}</p><button className="re-action" onClick={() => toggle(detail)}>{entries.some(e => e.name === detail.name) ? '− REMOVE FROM MANIFEST' : '+ ADD TO MANIFEST'}</button></Dialog.Content>}</Dialog.Portal></Dialog.Root>
  </div>;
}
