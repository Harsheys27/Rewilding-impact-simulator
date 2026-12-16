
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { regions } from '@/lib/regionsData';
import '@/styles/landing.css';

gsap.registerPlugin(ScrollTrigger);

const MEDIA = '/media/expedition/';

const chapters = [
  { code: '000-00', name: 'Home', href: '#home', media: 'hero' },
  { code: '001-00', name: 'Atlas', href: '#ecosystems', media: 'desert' },
  { code: '002-00', name: 'Species', href: '#species', media: 'wolf' },
  { code: '003-00', name: 'Methodology', href: '#methodology', media: 'forest' },
  { code: '004-00', name: 'Evidence', href: '#evidence', media: 'arctic' },
];

const specimens = [
  {
    name: 'Gray Wolf',
    latin: 'Canis lupus',
    file: 'wolf',
    region: 'arctic',
    type: 'Predator',
    description:
      'Explore predator–prey interactions through population modelling and historical Yellowstone research.',
  },
  {
    name: 'American Bison',
    latin: 'Bison bison',
    file: 'bison',
    region: 'arctic',
    type: 'Herbivore',
    description:
      'Investigate the ecological role of large herbivores within interconnected living systems.',
  },
  {
    name: 'Arctic Fox',
    latin: 'Vulpes lagopus',
    file: 'fox',
    region: 'arctic',
    type: 'Omnivore',
    description:
      'Discover a cold-adapted species and the environmental pressures shaping its habitat.',
  },
];

const sources = [
  {
    name: 'National Park Service',
    detail: 'Historical wildlife observations',
    url: 'https://www.nps.gov/yell/',
  },
  {
    name: 'NASA POWER',
    detail: 'Historical climate estimates',
    url: 'https://power.larc.nasa.gov/',
  },
  {
    name: 'GBIF',
    detail: 'Taxonomy and occurrence evidence',
    url: 'https://www.gbif.org/',
  },
];

function ChapterLabel({
  code,
  children,
}: {
  code: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rx-chapter">
      <span>{code}</span>
      <span className="rx-cross">+</span>
      <span>{children}</span>
      <span className="rx-chapter-rule" />
    </div>
  );
}

function Film({
  name,
  eager = false,
  motion = true,
}: {
  name: string;
  eager?: boolean;
  motion?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(eager);
  const [failed, setFailed] = useState(false);
  const [requested, setRequested] = useState(eager);
  useEffect(() => { if (visible) setRequested(true); }, [visible]);

  useEffect(() => {
    const video = ref.current;
    if (!video || !motion || failed) return;

    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [motion, failed]);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    if (visible && motion && !failed && requested && !document.hidden) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
    const syncVisibility = () => {
      if (document.hidden) video.pause();
      else if (visible && motion && !failed && requested) void video.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, [visible, motion, failed, requested]);

  return (
    <div className="rx-film" aria-hidden="true">
      <img
        src={`${MEDIA}${name}.webp`}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        className="rx-film-poster"
      />

      {motion && !failed && (
        <video
          ref={ref}
          src={requested ? `${MEDIA}${name}.mp4` : undefined}
          poster={`${MEDIA}${name}.webp`}
          muted
          loop
          playsInline
          preload={eager ? 'metadata' : 'none'}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [preview, setPreview] = useState('hero');
  const [activeChapter, setActiveChapter] = useState('000-00');
  const [activeRegion, setActiveRegion] = useState(0);
  useEffect(() => {
    const update = () => {
      const sections = [...chapters, { code: '005-00', href: '#field-station' }];
      let code = '000-00';
      for (const section of sections) {
        const node = document.querySelector(section.href);
        if (node && node.getBoundingClientRect().top <= window.innerHeight * .4) code = section.code;
      }
      setActiveChapter(code);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);
  const [motion, setMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  const [loading, setLoading] = useState(motion);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;

    const query = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );

    const update = () => {
      if (query.matches) {
        setMotion(false);
        setLoading(false);
      }
    };

    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!root.current || !motion) return;

    const element = root.current;
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      syncTouch: false,
    });

    lenisRef.current = lenis;

    const tick = (time: number) => lenis.raf(time * 1000);

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);

    const context = gsap.context(() => {
      const media = gsap.matchMedia();

      media.add(
        '(min-width: 901px) and (prefers-reduced-motion: no-preference)',
        () => {
          const track =
            element.querySelector<HTMLElement>('.rx-specimen-track');

          const viewport =
            element.querySelector<HTMLElement>('.rx-specimen-viewport');

          if (track && viewport) {
            const distance = () =>
              Math.max(0, track.scrollWidth - viewport.clientWidth);

            gsap.to(track, {
              x: () => -distance(),
              ease: 'none',
              scrollTrigger: {
                trigger: viewport,
                start: 'top 64px',
                end: () => `+=${distance()}`,
                scrub: 0.7,
                pin: true,
                invalidateOnRefresh: true,
              },
            });
          }

          gsap.to('.rx-hero-title', {
            scale: 4,
            opacity: 0,
            transformOrigin: '50% 65%',
            ease: 'none',
            scrollTrigger: {
              trigger: '.rx-hero',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });

          gsap.to('.rx-hero .rx-film', {
            yPercent: 22,
            scale: 1.15,
            ease: 'none',
            scrollTrigger: {
              trigger: '.rx-hero',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });

          gsap.to('.rx-stat-content', {
            y: -60,
            ease: 'none',
            scrollTrigger: {
              trigger: '.rx-statistics',
              start: 'top top',
              end: '+=70%',
              pin: true,
              scrub: true,
            },
          });
        },
      );

      gsap.utils
        .toArray<HTMLElement>('[data-count]')
        .forEach((node) => {
          const target = Number(node.dataset.count);
          const counter = { value: 0 };

          gsap.to(counter, {
            value: target,
            duration: 1.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: node,
              start: 'top 85%',
              once: true,
            },
            onUpdate: () => {
              node.textContent = String(
                Math.round(counter.value),
              ).padStart(2, '0');
            },
          });
        });

      gsap.utils
        .toArray<HTMLElement>('.rx-draw-line')
        .forEach((line) => {
          gsap.fromTo(
            line,
            { scaleX: 0 },
            {
              scaleX: 1,
              transformOrigin: 'left',
              scrollTrigger: {
                trigger: line,
                start: 'top 90%',
                end: 'top 40%',
                scrub: true,
              },
            },
          );
        });

      return () => media.revert();
    }, element);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    void document.fonts?.ready.then(() => {
      if (root.current === element) refresh();
    });

    return () => {
      window.removeEventListener('load', refresh);
      context.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [motion]);

  useEffect(() => {
    if (!loading || !motion || !root.current) return;

    const element = root.current;
    const counter = { value: 0 };

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        onComplete: () => setLoading(false),
      });

      timeline
        .to(counter, {
          value: 100,
          duration: 1.25,
          ease: 'power2.inOut',
          onUpdate: () => {
            const node = element.querySelector('.rx-loader-count');
            if (node) {
              node.textContent = String(
                Math.round(counter.value),
              ).padStart(2, '0');
            }
          },
        })
        .to('.rx-loader-information', {
          opacity: 0,
          duration: 0.2,
        })
        .to(
          '.rx-loader-left',
          { xPercent: -101, duration: 0.8, ease: 'power4.inOut' },
          'split',
        )
        .to(
          '.rx-loader-right',
          { xPercent: 101, duration: 0.8, ease: 'power4.inOut' },
          'split',
        )
        .fromTo(
          '.rx-letter',
          { yPercent: 110, rotate: 8 },
          {
            yPercent: 0,
            rotate: 0,
            stagger: 0.035,
            duration: 0.85,
            ease: 'power4.out',
          },
          'split+=0.25',
        );
    }, element);

    const fallback = window.setTimeout(
      () => setLoading(false),
      4500,
    );

    return () => {
      window.clearTimeout(fallback);
      context.revert();
    };
  }, [loading, motion]);

  useEffect(() => {
    if (menuOpen || loading) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [menuOpen, loading, motion]);

  useEffect(() => {
    if (!motion || !root.current) return;

    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) return;

    const element = root.current;
    const cursor =
      element.querySelector<HTMLElement>('.rx-cursor');

    if (!cursor) return;

    const moveX = gsap.quickTo(cursor, 'x', {
      duration: 0.18,
      ease: 'power3.out',
    });

    const moveY = gsap.quickTo(cursor, 'y', {
      duration: 0.18,
      ease: 'power3.out',
    });

    const move = (event: PointerEvent) => {
      moveX(event.clientX);
      moveY(event.clientY);
      cursor.style.opacity = '1';

      const target = event.target as HTMLElement;
      cursor.classList.toggle(
        'rx-cursor-active',
        Boolean(target.closest('a, button')),
      );
    };

    const leave = () => {
      cursor.style.opacity = '0';
    };

    element.addEventListener('pointermove', move);
    element.addEventListener('pointerleave', leave);

    return () => {
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerleave', leave);
      gsap.killTweensOf(cursor);
    };
  }, [motion]);

  const navigateChapter = (href: string) => {
    setMenuOpen(false);

    window.requestAnimationFrame(() => {
      const target = document.querySelector<HTMLElement>(href);

      if (!target) return;

      lenisRef.current?.start();

      if (motion && lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -70 });
      } else {
        target.scrollIntoView({ behavior: 'auto' });
      }

      target.focus({ preventScroll: true });
    });
  };

  const toggleMotion = () => {
    setLoading(false);
    setMotion((current) => !current);
  };

  const totalLocations = regions.reduce(
    (sum, region) => sum + region.locations.length,
    0,
  );

  return (
    <div
      ref={root}
      className={`rx-shell ${motion ? 'rx-motion' : 'rx-static'}`}
    >
      <a className="rx-skip" href="#main-content">
        Skip to content
      </a>

      <div className="rx-cursor" aria-hidden="true">
        <span>+</span>
      </div>

      {loading && (
        <div className="rx-loader" aria-hidden="true">
          <div className="rx-loader-left" />
          <div className="rx-loader-right" />
          <div className="rx-loader-information">
            <span>REWILDING / INITIALIZING</span>
            <strong className="rx-loader-count">00</strong>
            <span>EXPEDITION FILE / 000-00</span>
          </div>
        </div>
      )}

      <header className="rx-header">
        <Link to="/" className="rx-brand">
          <img src="/logo.png" width="38" height="38" alt="" />
          <span>
            REWILDING
            <small>IMPACT SIMULATOR</small>
          </span>
        </Link>

        <span className="rx-header-coordinate">
          FIELD ARCHIVE / {activeChapter}
        </span>

        <div className="rx-header-actions">
          <button
            type="button"
            onClick={toggleMotion}
            className="rx-motion-button"
            aria-pressed={!motion}
          >
            {motion ? 'PAUSE MOTION' : 'ENABLE MOTION'}
          </button>

          <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
            <Dialog.Trigger asChild>
              <button className="rx-menu-button">
                INDEX <span>{menuOpen ? '−' : '+'}</span>
              </button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="rx-menu-overlay" />

              <Dialog.Content
                className={`rx-index ${motion ? 'rx-motion' : 'rx-static'}`}
              >
                <Dialog.Title className="rx-index-title">
                  EXPEDITION INDEX
                </Dialog.Title>

                <Dialog.Description className="sr-only">
                  Navigate the Rewilding Impact Simulator.
                </Dialog.Description>

                <Dialog.Close className="rx-index-close">
                  CLOSE ×
                </Dialog.Close>

                <div className="rx-index-preview">
                  <Film key={preview} name={preview} motion={motion} />
                </div>

                <nav aria-label="Expedition navigation">
                  {chapters.map((chapter, index) => (
                    <a
                      key={chapter.code}
                      href={chapter.href}
                      style={{ animationDelay: `${index * 70}ms` }}
                      onMouseEnter={() => setPreview(chapter.media)}
                      onFocus={() => setPreview(chapter.media)}
                      onClick={(event) => {
                        event.preventDefault();
                        navigateChapter(chapter.href);
                      }}
                    >
                      <small>{chapter.code}</small>
                      <span>{chapter.name}</span>
                      <span>↗</span>
                    </a>
                  ))}

                  <Link to="/simulator">
                    <small>005-00</small>
                    <span>Simulator</span>
                    <span>↗</span>
                  </Link>
                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section id="home" className="rx-hero" tabIndex={-1}>
          <Film name="hero" eager motion={motion} />

          <div className="rx-hero-shade" />
          <div className="rx-grid-overlay" aria-hidden="true" />

          <div className="rx-hero-top">
            <span>000-00 / FIELD EXPEDITION</span>
            <span>COMPUTATIONAL ECOLOGY</span>
          </div>

          <div className="rx-hero-main">
            <p className="rx-eyebrow">
              + THE SCIENCE OF POSSIBLE FUTURES
            </p>

            <h1
              className="rx-hero-title"
              aria-label="Nature is not static"
            >
              {['NATURE IS', 'NOT STATIC.'].map((line) => (
                <span
                  className="rx-title-line"
                  key={line}
                  aria-hidden="true"
                >
                  {Array.from(line).map((letter, index) => (
                    <span className="rx-letter" key={index}>
                      {letter === ' ' ? '\u00A0' : letter}
                    </span>
                  ))}
                </span>
              ))}
            </h1>

            <div className="rx-hero-bottom">
              <p>
                Explore ecological change through reproducible
                experiments, historical evidence and the uncertainty
                of living systems.
              </p>

              <a
                href="#ecosystems"
                className="rx-action"
                onClick={(event) => {
                  event.preventDefault();
                  navigateChapter('#ecosystems');
                }}
              >
                BEGIN EXPEDITION <span>↓</span>
              </a>
            </div>
          </div>

          <div className="rx-hero-foot">
            <span>EXPERIMENTAL RESEARCH SOFTWARE</span>
            <span>NOT A VALIDATED FORECASTING SYSTEM</span>
          </div>
        </section>

        <div className="rx-ticker" aria-hidden="true">
          <div className="rx-ticker-track">
            {Array.from({ length: 4 }, (_, index) => (
              <span key={index}>
                REWILDING / MODEL / EXPERIMENT / UNDERSTAND
                &nbsp; + &nbsp;
              </span>
            ))}
          </div>
        </div>

        <section className="rx-statistics">
          <ChapterLabel code="000-01">The scale of the archive</ChapterLabel>

          <div className="rx-stat-content">
            <p className="rx-eyebrow">THE WORLD IS A LIVING SYSTEM.</p>
            <h2 className="rx-display">NOT A FIXED<br />OUTCOME.</h2>

            <div className="rx-stat-grid">
              <div>
                <strong data-count={regions.length}>
                  {String(regions.length).padStart(2, '0')}
                </strong>
                <span>BIOMES IN THE EDUCATIONAL ATLAS</span>
              </div>

              <div>
                <strong data-count={totalLocations}>
                  {String(totalLocations).padStart(2, '0')}
                </strong>
                <span>LOCATION PROFILES</span>
              </div>

              <div>
                <strong data-count={sources.length}>03</strong>
                <span>SCIENTIFIC EVIDENCE PROVIDERS</span>
              </div>
            </div>

            <p className="rx-note">
              Archive inventory, not global biodiversity statistics.
              Counts describe the application registry and do not
              indicate simulation support.
              {' '}
              <a href="https://github.com/Harsheys27/Rewilding-impact-simulator/blob/main/src/lib/regionsData.ts">
                Registry source ↗
              </a>
            </p>
          </div>
        </section>

        <section id="ecosystems" className="rx-atlas" tabIndex={-1}>
          <div className="rx-section-heading">
            <ChapterLabel code="001-00">Ecosystem atlas</ChapterLabel>
            <h2 className="rx-display">ONE PLANET.<br />MANY WORLDS.</h2>
            <p>
              Educational regional profiles. Scientific parameter
              coverage varies by species and location.
            </p>
          </div>

          <div className="rx-atlas-console">
            <nav className="rx-atlas-selector" aria-label="Ecosystem selection">
              {regions.map((region, index) => (
                <button key={region.id} type="button" aria-pressed={activeRegion === index} onClick={() => setActiveRegion(index)}>
                  <small>{String(index + 1).padStart(2, '0')}</small>{region.name}
                </button>
              ))}
            </nav>
            {regions.filter((_, index) => index === activeRegion).map((region) => (
            <article className="rx-biome" key={region.id}>
              <div className="rx-atlas-progress" aria-hidden="true" style={{width: `${(activeRegion + 1) / regions.length * 100}%`}} />
              <div className="rx-biome-image">
                <img
                  src={`${MEDIA}${region.id}.webp`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="rx-biome-shade" />

              <div className="rx-biome-top">
                <span>001-0{activeRegion + 1} / ATLAS FILE</span>
                <span>+ / {region.locations.length} PROFILES</span>
              </div>

              <div className="rx-biome-content">
                <p className="rx-eyebrow">{region.subtitle}</p>
                <h3 className="rx-biome-title">{region.name}</h3>
                <p>{region.description}</p>

                <Link
                  to={`/region/${region.id}`}
                  className="rx-action"
                >
                  EXPLORE REGION <span>↗</span>
                </Link>
              </div>
            </article>
          ))}
          <div className="rx-atlas-controls">
            <button type="button" disabled={activeRegion === 0} onClick={() => setActiveRegion(i => i - 1)}>← PREVIOUS</button>
            <span aria-live="polite">{String(activeRegion + 1).padStart(2, '0')} / {String(regions.length).padStart(2, '0')}</span>
            <button type="button" disabled={activeRegion === regions.length - 1} onClick={() => setActiveRegion(i => i + 1)}>NEXT →</button>
          </div>
          </div>
        </section>

        <section id="species" className="rx-species" tabIndex={-1}>
          <div className="rx-section-heading">
            <ChapterLabel code="002-00">Species archive</ChapterLabel>
            <h2 className="rx-display">LIFE LEAVES<br />A TRACE.</h2>
            <p>
              Selected educational specimens. Appearance in this
              archive does not establish simulation availability.
            </p>
          </div>

          <div className="rx-specimen-viewport">
            <div className="rx-specimen-track">
              {specimens.map((specimen, index) => (
                <article className="rx-specimen" key={specimen.file}>
                  <span className="rx-specimen-code">
                    SPECIMEN / 002-0{index + 1}
                  </span>

                  <h3 className="rx-specimen-name">
                    {specimen.name}
                  </h3>

                  <img
                    className="rx-specimen-image"
                    src={`${MEDIA}${specimen.file}.webp`}
                    alt={specimen.name}
                    loading="lazy"
                    decoding="async"
                  />

                  <div className="rx-specimen-data">
                    <div className="rx-draw-line" />
                    <span>{specimen.type} / SPECIES PROFILE</span>
                    <h4>{specimen.latin}</h4>
                    <p>{specimen.description}</p>
                    <Link to={`/region/${specimen.region}`}>
                      VIEW REGIONAL ARCHIVE ↗
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="methodology"
          className="rx-methodology"
          tabIndex={-1}
        >
          <ChapterLabel code="003-00">Scientific methodology</ChapterLabel>

          <h2 className="rx-display">QUESTION<br />EVERYTHING.</h2>

          <div className="rx-workflow-label">RESEARCH WORKFLOW / CONCEPTUAL DIAGRAM</div>
          <div className="rx-method-grid">
            {[
              ['01', 'MODEL', 'Population dynamics and climate scenarios.'],
              ['02', 'EXPERIMENT', 'Seeded Monte Carlo scientific workloads.'],
              ['03', 'EVALUATE', 'Historical reconstruction and sensitivity analysis.'],
              ['04', 'PRESERVE', 'Saved configurations, results and provenance.'],
            ].map(([number, title, description]) => (
              <article key={number}>
                <div className="rx-workflow-signal" aria-hidden="true"><i /></div>
                <div className="rx-draw-line" />
                <span>{number} / +</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>

          <p className="rx-note">
            A computational environment for investigating ecological
            hypotheses, not a promise of certainty.
          </p>
        </section>

        <section id="evidence" className="rx-evidence" tabIndex={-1}>
          <ChapterLabel code="004-00">Evidence and transparency</ChapterLabel>

          <h2 className="rx-display">
            EVIDENCE FIRST.<br />ASSUMPTIONS VISIBLE.
          </h2>

          <p className="rx-evidence-intro">
            Observations, derived climate records and provisional
            parameters represent different forms of evidence.
          </p>

          {sources.map((source, index) => (
            <a
              className="rx-source"
              key={source.name}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <small>004-0{index + 1}</small>
              <span>{source.name}</span>
              <small>{source.detail}</small>
              <span>↗</span>
            </a>
          ))}

          <p className="rx-disclaimer">
            Source inclusion does not imply institutional endorsement.
            Occurrence records are not population estimates.
            Historical model evaluation is limited, and independent
            scientific validation remains outstanding.
          </p>
        </section>

        <section id="field-station" className="rx-finale">
          <Film name="forest" motion={motion} />
          <div className="rx-hero-shade" />

          <div className="rx-finale-content">
            <ChapterLabel code="005-00">The field station</ChapterLabel>
            <h2 className="rx-display">THE FUTURE<br />IS UNWRITTEN.</h2>
            <Link to="/simulator" className="rx-action">
              OPEN SCIENTIFIC WORKSPACE <span>↗</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="rx-footer">
        <div className="rx-footer-brand"><strong>REWILDING.</strong><p>Experimental computational ecology. Explore hypotheses, not predictions.</p></div>
        <nav aria-label="Footer navigation">{chapters.map(chapter => <a key={chapter.code} href={chapter.href}>{chapter.name}</a>)}</nav>
        <a href="https://github.com/Harsheys27/Rewilding-impact-simulator">
          SOURCE REPOSITORY ↗
        </a>
        <a href="/media/expedition/CREDITS.txt">MEDIA CREDITS ↗</a>
      </footer>
    </div>
  );
}

export default Landing;
