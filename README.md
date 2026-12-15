# Rewilding Impact Simulator

### An experimental computational ecology platform

Explore ecological restoration, species reintroduction,
population dynamics and ecosystem uncertainty through
reproducible scientific simulations.

![Version](https://img.shields.io/badge/version-2.0.0-16836b)
![Status](https://img.shields.io/badge/status-experimental-orange)
![CI](https://github.com/Harsheys27/Rewilding-impact-simulator/actions/workflows/ci.yml/badge.svg?branch=redevelopment-v2)

## Overview

Rewilding Impact Simulator combines mathematical ecology,
stochastic population modelling, historical environmental
data and interactive visualisation in a unified research
workspace.

The platform is designed for exploratory research,
ecological education and conservation scenario analysis.

No account or registration is required.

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
| Visualisation | Recharts |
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
    git checkout redevelopment-v2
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

The December 2026 redevelopment checkpoint passed
678 automated tests, including 30 backend integration tests.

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


## Release Status

V2 is available for local execution. No public service is hosted.

See [Release status](docs/release-status.md).
