import { Reveal } from '@/components/motion/Reveal';
import { Link } from 'react-router-dom';

import {
  ArrowUpRight,
  ArrowDown,
  Activity,
  Database,
  FlaskConical,
  Layers,
} from 'lucide-react';

import { RegionCard } from '@/components/RegionCard';
import { regions } from '@/lib/regionsData';

import '@/styles/landing.css';

const features = [
  {
    number: '01',
    icon: Activity,
    title: 'Model ecological dynamics.',
    description:
      'Explore population change, species interactions and climate scenarios through reproducible Monte Carlo simulations.',
  },
  {
    number: '02',
    icon: Database,
    title: 'Ground experiments in evidence.',
    description:
      'Investigate historical wildlife observations, climate records and biodiversity occurrence evidence.',
  },
  {
    number: '03',
    icon: FlaskConical,
    title: 'Question the model.',
    description:
      'Compare historical reconstructions, calibration outcomes, uncertainty intervals and parameter sensitivity.',
  },
  {
    number: '04',
    icon: Layers,
    title: 'Preserve your experiments.',
    description:
      'Execute scientific workloads on the server and retrieve saved configurations, results and provenance.',
  },
];

function Topography() {
  return (
    <div className="landing-topography" aria-hidden="true">
      <svg viewBox="0 0 1000 1000" fill="none">
        {Array.from({ length: 32 }, (_, index) => {
          const radius = 70 + index * 15;

          const points = Array.from(
            { length: 121 },
            (_, step) => {
              const angle = (step / 120) * Math.PI * 2;

              const variation =
                1 +
                0.12 * Math.sin(angle * 3 + 0.7) +
                0.08 * Math.cos(angle * 5) +
                0.04 * Math.sin(angle * 9);

              const x =
                500 +
                Math.cos(angle) * radius * variation;

              const y =
                500 +
                Math.sin(angle) * radius * variation * 0.85;

              return `${x.toFixed(2)},${y.toFixed(2)}`;
            },
          ).join(' ');

          return (
            <polygon
              key={index}
              points={points}
              stroke="hsl(var(--primary))"
              strokeWidth="0.8"
              opacity={0.35 + index * 0.012}
            />
          );
        })}
      </svg>
    </div>
  );
}

const Landing = () => {
  return (
    <div className="landing-shell min-h-screen bg-background">

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-4"
      >
        Skip to content
      </a>

      <header className="landing-nav sticky top-0 z-40">
        <div className="landing-container min-h-[76px] flex items-center justify-between gap-4">

          <Link to="/" className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt=""
              width={40}
              height={40}
              className="object-contain"
            />

            <div>
              <span className="block text-sm font-semibold tracking-tight">
                REWILDING
              </span>

              <span className="block text-[9px] tracking-[0.18em] text-muted-foreground">
                IMPACT SIMULATOR
              </span>
            </div>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-8 text-xs text-muted-foreground"
          >
            <a href="#ecosystems" className="hover:text-foreground">
              Ecosystems
            </a>

            <a href="#methodology" className="hover:text-foreground">
              Methodology
            </a>

            <a href="#evidence" className="hover:text-foreground">
              Evidence
            </a>
          </nav>

          <Link
            to="/simulator"
            className="flex items-center gap-2 border border-border px-3 sm:px-5 py-3 text-xs hover:border-primary"
          >
            <span className="hidden sm:inline">
              Open workspace
            </span>

            <span className="sm:hidden">
              Simulator
            </span>

            <ArrowUpRight className="w-4 h-4" />
          </Link>

        </div>
      </header>

      <main id="main-content">

        <section className="landing-hero">

          <Topography />

          <div className="landing-container landing-hero-content">

            <p className="landing-kicker mb-8">
              Computational ecology / Experimental platform
            </p>

            <h1 className="landing-hero-title">
              Nature is not static.
              <br />
              <em>Neither is its future.</em>
            </h1>

            <p className="mt-8 max-w-xl text-base md:text-lg text-muted-foreground leading-relaxed">
              Explore how ecosystems respond to ecological
              change. Model species populations, investigate
              historical evidence and examine the uncertainty
              behind simulated futures.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row gap-3">
              <Link
                to="/simulator"
                className="landing-button"
              >
                Launch simulator
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              <a
                href="#ecosystems"
                className="landing-button landing-button-secondary"
              >
                Explore ecosystems
                <ArrowDown className="w-4 h-4" />
              </a>
            </div>

            <p className="mt-8 text-xs text-muted-foreground max-w-xl">
              Experimental research software. Not an independently
              validated ecological forecasting system.
            </p>

          </div>
        </section>

        <section className="border-b border-border">
          <div className="landing-container grid grid-cols-1 sm:grid-cols-3">

            {[
              ['01', 'MODEL', 'Population and climate dynamics'],
              ['02', 'EXPERIMENT', 'Reproducible scientific workloads'],
              ['03', 'UNDERSTAND', 'Evidence and uncertainty'],
            ].map(([number, label, detail]) => (
              <div
                key={number}
                className="py-6 sm:px-6 border-b sm:border-b-0 sm:border-r last:border-r-0 last:border-b-0 border-border"
              >
                <p className="font-data text-xs text-primary mb-2">
                  {number} / {label}
                </p>

                <p className="text-sm text-muted-foreground">
                  {detail}
                </p>
              </div>
            ))}

          </div>
        </section>

        <section
          id="ecosystems"
          className="landing-section landing-container"
        >

          <p className="landing-kicker mb-5">
            01 / Ecosystem atlas
          </p>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">

            <h2 className="landing-section-title">
              One planet.
              <br />
              Many living systems.
            </h2>

            <p className="max-w-sm text-muted-foreground text-sm leading-relaxed">
              Explore regional ecosystems and their species.
              Regional narratives provide educational context;
              scientific parameter coverage varies by species
              and location.
            </p>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {regions.map((region, index) => (
              <Reveal
                key={region.id}
                delay={(index % 3) * 80}
                className="grid"
              >
                <RegionCard
                  region={region}
                  index={index}
                />
              </Reveal>
            ))}
          </div>

        </section>

        <section
          id="methodology"
          className="landing-section border-y border-border bg-card/30"
        >
          <div className="landing-container">

            <p className="landing-kicker mb-5">
              02 / Scientific methodology
            </p>

            <h2 className="landing-section-title mb-5">
              Beyond the simulation.
            </h2>

            <p className="text-muted-foreground max-w-xl leading-relaxed mb-12">
              A computational environment for investigating
              ecological hypotheses, not a promise of certainty.
            </p>

            <div className="grid md:grid-cols-2 gap-3">
              {features.map((feature, index) => (
                <Reveal
                  key={feature.number}
                  delay={(index % 2) * 100}
                  className="grid"
                >
                <article className="landing-feature">
                  <div className="flex items-center justify-between mb-10">
                    <feature.icon
                      className="w-7 h-7 text-primary"
                      aria-hidden="true"
                    />

                    <span className="font-data text-xs text-muted-foreground">
                      / {feature.number}
                    </span>
                  </div>

                  <h3 className="font-body text-xl font-medium mb-4">
                    {feature.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-muted-foreground max-w-md">
                    {feature.description}
                  </p>
                </article>
                </Reveal>
              ))}
            </div>

          </div>
        </section>

        <section
          id="evidence"
          className="landing-section landing-container"
        >

          <p className="landing-kicker mb-5">
            03 / Evidence and transparency
          </p>

          <div className="grid lg:grid-cols-2 gap-12">

            <div>
              <h2 className="landing-section-title mb-6">
                Evidence first.
                <br />
                Assumptions visible.
              </h2>

              <p className="text-muted-foreground leading-relaxed max-w-lg">
                Observations, derived climate records and
                provisional model parameters represent different
                forms of evidence. The platform distinguishes
                these categories rather than presenting every
                input as an established scientific fact.
              </p>
            </div>

            <div className="divide-y divide-border border-y border-border">

              {[
                {
                  name: 'National Park Service',
                  description: 'Historical wildlife observations',
                  url: 'https://www.nps.gov/yell/',
                },
                {
                  name: 'NASA POWER',
                  description: 'Historical climate estimates',
                  url: 'https://power.larc.nasa.gov/',
                },
                {
                  name: 'GBIF',
                  description: 'Taxonomy and occurrence evidence',
                  url: 'https://www.gbif.org/',
                },
              ].map(source => (
                <a
                  key={source.name}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-4 py-6 hover:text-primary"
                >
                  <div>
                    <p className="font-medium">
                      {source.name}
                    </p>

                    <p className="text-xs text-muted-foreground mt-2">
                      {source.description}
                    </p>
                  </div>

                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </a>
              ))}

            </div>
          </div>

          <div className="mt-10 border-l-2 border-primary pl-5 max-w-3xl">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Source inclusion does not imply institutional
              endorsement. Occurrence records are not population
              estimates. Historical model evaluation is limited,
              and independent scientific validation remains
              outstanding.
            </p>
          </div>

        </section>

        <section className="landing-section border-t border-border">
          <div className="landing-container text-center">

            <p className="landing-kicker mb-6">
              Enter the laboratory
            </p>

            <h2 className="landing-section-title mb-8">
              Explore the possible.
            </h2>

            <Link
              to="/simulator"
              className="landing-button"
            >
              Open scientific workspace
              <ArrowUpRight className="w-4 h-4" />
            </Link>

          </div>
        </section>

      </main>

      <footer className="border-t border-border">
        <div className="landing-container py-8 flex flex-col md:flex-row justify-between gap-6">

          <div>
            <p className="text-sm font-medium">
              Rewilding Impact Simulator
            </p>

            <p className="text-xs text-muted-foreground mt-2">
              Experimental computational ecology platform.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-muted-foreground">

            <a
              href="https://github.com/Harsheys27/Rewilding-impact-simulator"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              Source repository
            </a>

            <a href="#evidence" className="hover:text-foreground">
              Data sources
            </a>

            <Link to="/simulator" className="hover:text-foreground">
              Workspace
            </Link>

          </div>
        </div>
      </footer>

    </div>
  );
};

export default Landing;
