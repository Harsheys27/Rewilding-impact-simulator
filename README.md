# Rewilding Impact Simulator

### An experimental computational ecology platform

Explore ecological restoration, species reintroduction,
population dynamics and ecosystem uncertainty through
reproducible scientific simulations.

![Version](https://img.shields.io/badge/version-2.1.0-16836b)
![Status](https://img.shields.io/badge/status-experimental-orange)
![CI](https://github.com/Harsheys27/Rewilding-impact-simulator/actions/workflows/ci.yml/badge.svg?branch=main)

## Overview

Rewilding Impact Simulator combines mathematical ecology,
stochastic population modelling, historical environmental
data and interactive visualisation in a unified research
workspace.

The platform is designed for exploratory research,
ecological education and conservation scenario analysis.

No account or registration is required.

## Cinematic Expedition — V2.1.0

The cinematic frontend introduces a wildlife-led landing page, interactive
biome atlas, species archive, GPU-powered location transitions and an
interactive scientific field notebook. Population playback and ecological
networks use simulation results rather than fabricated data.

The scientific engine, API and database are unchanged by this frontend release.
Motion controls and responsive layouts support reduced-motion preferences.

## Capabilities

- Interactive ecosystem atlas
- Species reintroduction experiments
- Seeded Monte Carlo simulations
- Population dynamics and ecological interactions
- Climate scenario modelling
- Population persistence estimates
- Conditional uncertainty intervals
- Historical Yellowstone wolf hindcasting
- Demographic parameter calibration
- Sensitivity analysis and calibration heatmaps
- Background computational workers
- Persistent anonymous experiment archives
- JSON experiment export

## Scientific Evidence

The Yellowstone research module incorporates evidence from:

- National Park Service wildlife reports
- NASA POWER historical climate observations
- Global Biodiversity Information Facility occurrence records

Observed, derived and assumed information are distinguished
within the evidence pipeline.

Species occurrence records are not population estimates.
Demographic parameters remain provisional.

## Retrospective Evaluation

| Model | Holdout MAE (wolves) |
|---|---:|
| Original provisional model | 8.76 |
| Calibrated model | 19.07 |
| Last training observation baseline | 23.00 |
| Initial population baseline | 74.00 |

Calibration improved training fit but worsened holdout
performance. The original parameters remain the default.

These results represent a limited retrospective experiment,
not independently validated predictive accuracy.

See [Scientific evaluation](docs/science/scientific-evaluation.md).

## Architecture

    Browser
       |
    Caddy HTTPS reverse proxy
       |
       +-- React / TypeScript frontend
       |
       +-- Fastify REST API
              |
              +-- Computational workers
              |
              +-- PostgreSQL / Drizzle ORM

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Visualisation | Recharts, Three.js |
| Motion | GSAP, Lenis, Framer Motion |
| Backend | Fastify, Node.js |
| Database | PostgreSQL 17 |
| ORM | Drizzle |
| Computation | TypeScript, worker threads |
| Testing | Vitest, Node.js test runner |
| Infrastructure | Docker Compose, Caddy |
| Continuous integration | GitHub Actions |

## Local Development

Requirements:

- Node.js 24 LTS
- npm
- Docker with Docker Compose

Clone the repository:

    git clone https://github.com/Harsheys27/Rewilding-impact-simulator.git
    cd Rewilding-impact-simulator
    npm ci

Configure the development environment using .env.example.
Replace placeholder credentials with local development values.

Start the database:

    npm run db:up
    npm run db:migrate

Start the API and frontend in separate terminals:

    npm run server:dev
    npm run dev

Open http://127.0.0.1:8080.

## Engineering Verification

    npm run lint
    npx tsc --noEmit -p tsconfig.app.json
    npx tsc --noEmit -p tsconfig.node.json
    npm run server:typecheck
    npm run server:test
    npm test
    npm run build
    npm audit --omit=dev

The December 2026 cinematic release candidate passed 678 automated tests
(648 frontend and 30 backend), with no vulnerabilities reported by the
production dependency audit. Manual integration (10 checks) and responsive /
reduced-motion verification (7 checks) were reported successful by the developer.

Known engineering limitations: four moderate development dependency audit
findings and a 532.40 kB minified particle-transition chunk (132.19 kB gzip).
These measurements describe the tested release candidate, not every device.

## Production Deployment

See [Deployment guide](docs/deployment.md).

## Privacy

The application uses anonymous browser workspaces.
No account, email address or password is required.

See [Privacy and workspace information](docs/privacy.md).

## Scientific Limitations

This software is an experimental research platform,
not a validated ecological forecasting system.

Model parameters, ecological interactions, climate
assumptions and recommendation rules require further
independent scientific evaluation.

Outputs must not be used as the sole basis for real-world
conservation, ecological restoration or policy decisions.

The recommendation system is rule-based, not a trained
machine learning model.

## Authors

**Divya Dahiya**

Biotechnology — SRM Institute of Science and Technology

Life sciences, ecological restoration and conservation.

**Harshit Chaturvedi**

Computer Science and Engineering —
SRM Institute of Science and Technology

Software engineering, computational modelling and
technical infrastructure.


## Media assets

Third-party media retain their respective licenses and are excluded from the
software license. See [media provenance](public/media/expedition/CREDITS.txt).
The local media files are not included in this documentation patch. A fresh
checkout requires the corresponding assets before the cinematic experience can
be reproduced. Verify source identity and redistribution permissions before
publishing or bundling media.

## Release Status

V2.1.0 is prepared for local execution, pending final media clearance and
release verification. No public service is hosted.

See [Release status](docs/release-status.md).
