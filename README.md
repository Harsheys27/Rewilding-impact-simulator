# REWILDING IMPACT SIMULATOR

### Computational Ecology · Ecological Restoration · Scientific Simulation

**Nature is not static. Neither is our understanding of it.**

<p align="center">
  <img src="docs/assets/screenshots/hero.png" alt="Rewilding Impact Simulator Cinematic Expedition" width="100%" />
</p>


![Version](https://img.shields.io/badge/RELEASE-V2.1.0-D4FF3F?style=for-the-badge&labelColor=101210)
![Status](https://img.shields.io/badge/STATUS-EXPERIMENTAL-D4FF3F?style=for-the-badge&labelColor=101210)
![Tests](https://img.shields.io/badge/TESTS-678_PASSED-D4FF3F?style=for-the-badge&labelColor=101210)

[![CI](https://github.com/Harsheys27/Rewilding-impact-simulator/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Harsheys27/Rewilding-impact-simulator/actions)

An experimental computational ecology platform exploring the consequences of species reintroduction, ecological restoration, climate variability and ecosystem uncertainty through reproducible scientific simulations.

**Explore ecosystems. Construct experiments. Investigate outcomes. Question assumptions.**

[Overview](#01--overview) · [Capabilities](#03--capabilities) · [Scientific-framework](#04--scientific-framework) · [Architecture](#07--system-architecture) · [Installation](#11--getting-started)

---

## 01 / Overview

Ecosystems are complex, interconnected and continuously evolving systems. The introduction or disappearance of a species can influence population dynamics, trophic relationships, resource availability and ecological stability.

Understanding these relationships requires more than static environmental data.

Rewilding Impact Simulator brings together computational modelling, stochastic simulations, historical environmental observations and interactive scientific visualisation within a unified research workspace.

The project is designed to support:

- Exploratory computational ecology
- Ecological restoration scenario analysis
- Species reintroduction experiments
- Environmental science education
- Reproducible ecological modelling
- Investigation of scientific uncertainty

Rather than presenting ecological outcomes as predetermined facts, the platform encourages users to investigate how different assumptions and environmental conditions influence simulated outcomes.

---

## 02 / Cinematic Expedition

### V2.1.0 — A new interface for exploring the natural world

Cinematic Expedition reimagines the interaction between scientific software and the natural environment.

The experience combines cinematic wildlife media, editorial typography, GPU-powered visual effects and interactive scientific instrumentation.

| Experience | Description |
|---|---|
| Expedition | Cinematic entry into the research platform |
| Ecosystem Atlas | Interactive exploration of six biome categories |
| Species Archive | Editorial exploration of selected wildlife |
| Regional Experience | Location-specific ecological information |
| Field Notebook | Interactive scientific experiment configuration |
| Population Observatory | Animated population trajectories |
| Ecological Network | Interactive visualisation of species relationships |
| Research Workspace | Historical experiments and model evaluation |
| Evidence Pipeline | Environmental data and scientific provenance |

The interface incorporates scroll-driven animation, smooth navigation, interactive timelines, responsive layouts and reduced-motion controls.

Scientific results remain independent of decorative visual effects.

### Visual Experience


<p align="center">
  <img src="docs/assets/screenshots/region.png" alt="Cinematic regional ecosystem exploration" width="100%" />
</p>

*Regional ecosystem exploration and ecological field sites.*


<p align="center">
  <img src="docs/assets/screenshots/simulator.png" alt="Scientific experiment configuration" width="100%" />
</p>

*Interactive computational experiment station.*

### Responsive Experience

<p align="center">
  <img src="docs/assets/screenshots/mobile.png"
       alt="Responsive mobile interface" width="280" />
</p>


---

## 03 / Capabilities

### Ecological exploration

- Six biome categories and sixteen location profiles
- Location-specific environmental context
- Species information and ecological relationships
- Explicit identification of unsupported simulation scenarios

### Computational simulation

- Seeded stochastic population modelling
- Monte Carlo experiments
- Species reintroduction scenarios
- Population persistence estimation
- Ecological interaction modelling
- Climate scenario analysis
- Conditional uncertainty intervals

### Scientific research

- Historical Yellowstone wolf hindcasting
- Demographic parameter calibration
- Sensitivity analysis
- Calibration heatmaps
- Baseline model comparisons
- Retrospective evaluation

### Scientific visualisation

- Interactive population trajectories
- Year-by-year simulation playback
- Timeline scrubbing
- Ecological network visualisation
- GPU-powered ecosystem transitions
- Interactive scientific results

### Experiment management

- Persistent anonymous experiment workspaces
- Background computational execution
- Experiment history
- Reproducible configuration through random seeds
- JSON experiment export

---

## 04 / Scientific Framework

### Computational Results


<p align="center">
  <img src="docs/assets/screenshots/population.png" alt="Simulated population trajectories" width="100%" />
</p>

*Illustrative Arctic experiment: four species, 30 simulated years,
50 Monte Carlo runs and random seed 42.*


<p align="center">
  <img src="docs/assets/screenshots/food-web.png" alt="Uncertainty analysis and trophic network" width="100%" />
</p>

*Conditional simulation intervals, species persistence and
modelled ecological interactions.*

These outputs are simulated experimental results, not observed
population counts or independently validated ecological forecasts.


The simulation platform integrates population dynamics, ecological interactions, environmental assumptions and stochastic variability.

### Experimental workflow

```mermaid
flowchart TD
    A[Select Ecosystem] --> B[Configure Species]
    B --> C[Define Environmental Conditions]
    C --> D[Validate Scientific Configuration]
    D --> E[Seeded Monte Carlo Simulation]
    E --> F[Population Dynamics]
    E --> G[Ecological Interactions]
    F --> H[Aggregate Simulation Results]
    G --> H
    H --> I[Population Trajectories]
    H --> J[Conditional Uncertainty]
    H --> K[Persistence Estimates]
    I --> L[Scientific Analysis]
    J --> L
    K --> L
```

Simulation results are conditional on the selected model, input parameters and environmental assumptions.

Repeated stochastic experiments investigate variability within the model rather than establish certainty about future ecological conditions.

### Scientific principles

| Principle | Application |
|---|---|
| Population dynamics | Investigation of population change over time |
| Ecological interactions | Relationships between species |
| Stochastic modelling | Representation of modelled variability |
| Monte Carlo methods | Repeated simulation under controlled configurations |
| Sensitivity analysis | Investigation of parameter influence |
| Historical hindcasting | Retrospective comparison with observations |
| Reproducibility | Seeded experimental execution |
| Uncertainty analysis | Conditional interpretation of simulated outcomes |

---

## 05 / Scientific Evidence

<p align="center">
  <img src="docs/assets/screenshots/pipeline.png" alt="Scientific evidence and data provenance" width="100%" />
</p>


The Yellowstone research module incorporates environmental and ecological evidence from three major scientific data providers.

| Provider | Application |
|---|---|
| [National Park Service](https://www.nps.gov/yell/) | Historical wildlife observations |
| [NASA POWER](https://power.larc.nasa.gov/) | Historical environmental and climate observations |
| [GBIF](https://www.gbif.org/) | Biodiversity occurrence records |

### Evidence integrity

The evidence pipeline distinguishes observed, derived, estimated, assumed and synthetic information.

Scientific provenance is treated as an essential component of the research workflow.

Important distinctions:

- Species occurrence records are not population estimates.
- Historical climate observations are not future climate forecasts.
- Provisional demographic parameters are not independently validated species characteristics.
- Simulated trajectories are not observed ecological outcomes.

---

## 06 / Retrospective Evaluation

<p align="center">
  <img src="docs/assets/screenshots/research.png" alt="Historical model evaluation workspace" width="100%" />
</p>


### Yellowstone gray wolf population experiment

The historical research module investigates the behaviour of the provisional population model against available Yellowstone wolf observations.

The experiment includes baseline comparisons, demographic parameter calibration and separate training and holdout evaluation periods.

### Holdout performance

| Model | Mean Absolute Error |
|---|---:|
| Original provisional model | 8.76 wolves |
| Calibrated model | 19.07 wolves |
| Last training observation baseline | 23.00 wolves |
| Initial population baseline | 74.00 wolves |

### Interpretation

The calibrated model improved training fit but performed worse on the holdout observations.

Consequently, the original provisional parameters remain the default configuration.

This outcome illustrates why parameter calibration must be evaluated against observations excluded from the calibration process.

The results represent a limited retrospective experiment and must not be interpreted as independent validation of future predictive accuracy.

Further investigation requires additional observations, independently sourced demographic parameters and external ecological evaluation.

[Read the scientific evaluation](docs/science/scientific-evaluation.md)

---

## 07 / System Architecture

The platform separates scientific computation, interactive visualisation, API communication and persistent experiment storage.

```mermaid
flowchart TD
    U[Researcher / User] --> P[Caddy HTTPS Reverse Proxy]
    P --> F[React and TypeScript Frontend]
    P --> A[Fastify REST API]

    F --> V[Scientific Visualisation]
    F --> M[Cinematic Motion and WebGL]
    F --> E[Experiment Configuration]

    E --> A
    A --> Q[Background Computational Workers]
    A --> D[Drizzle ORM]
    D --> DB[(PostgreSQL)]

    Q --> S[Scientific Simulation Engine]
    S --> PD[Population Dynamics]
    S --> EI[Ecological Interactions]
    S --> MC[Monte Carlo Execution]
    S --> R[Scientific Results]

    R --> Q
    Q --> A
    A --> F
```

### Architectural principles

- Separation of scientific computation and presentation
- Server-side experiment validation
- Background computational execution
- Persistent experiment storage
- Reproducible simulation configurations
- Anonymous workspace isolation
- Explicit scientific limitations
- Modular application architecture

---

## 08 / Technology Stack

### Frontend

![React](https://img.shields.io/badge/React-101210?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-101210?style=for-the-badge&logo=typescript&logoColor=3178C6)
![Vite](https://img.shields.io/badge/Vite-101210?style=for-the-badge&logo=vite&logoColor=646CFF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-101210?style=for-the-badge&logo=tailwindcss&logoColor=06B6D4)

### Visualisation and motion

![Three.js](https://img.shields.io/badge/Three.js-101210?style=for-the-badge&logo=threedotjs&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-101210?style=for-the-badge&logo=gsap&logoColor=88CE02)
![Recharts](https://img.shields.io/badge/Recharts-101210?style=for-the-badge)
![Lenis](https://img.shields.io/badge/Lenis-101210?style=for-the-badge)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-101210?style=for-the-badge)

### Backend and infrastructure

![Node.js](https://img.shields.io/badge/Node.js-101210?style=for-the-badge&logo=nodedotjs&logoColor=5FA04E)
![Fastify](https://img.shields.io/badge/Fastify-101210?style=for-the-badge&logo=fastify&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-101210?style=for-the-badge&logo=postgresql&logoColor=4169E1)
![Drizzle](https://img.shields.io/badge/Drizzle_ORM-101210?style=for-the-badge&logo=drizzle&logoColor=C5F74F)
![Docker](https://img.shields.io/badge/Docker-101210?style=for-the-badge&logo=docker&logoColor=2496ED)
![Caddy](https://img.shields.io/badge/Caddy-101210?style=for-the-badge&logo=caddy&logoColor=white)

### Testing and automation

![Vitest](https://img.shields.io/badge/Vitest-101210?style=for-the-badge&logo=vitest&logoColor=6E9F18)
![ESLint](https://img.shields.io/badge/ESLint-101210?style=for-the-badge&logo=eslint&logoColor=8080F2)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-101210?style=for-the-badge&logo=githubactions&logoColor=2088FF)

---

## 09 / Repository Organisation

```text
Rewilding-impact-simulator/
│
├── src/
│   ├── components/       Application components
│   ├── data/             Scientific datasets
│   ├── lib/              Scientific models and utilities
│   ├── pages/            Application experiences
│   └── styles/           Visual and motion systems
│
├── server/               API and computational backend
├── public/               Public application assets
├── scripts/              Development and media utilities
├── docs/                 Technical and scientific documentation
│
├── README.md
├── CHANGELOG.md
├── package.json
└── package-lock.json
```

---

## 10 / Engineering Verification

The V2.1.0 release candidate underwent automated testing, integration verification and responsive interface checks.

| Verification | Recorded result |
|---|---|
| Frontend tests | 648 passed |
| Frontend test suites | 27 passed |
| Backend tests | 30 passed |
| Total automated tests | 678 passed |
| Manual integration checks | 10 passed |
| Manual responsive and motion checks | 7 passed |
| TypeScript verification | Passed |
| ESLint verification | Passed |
| Production build | Successful |
| Production dependency audit | Zero reported vulnerabilities |

Manual verification results were reported by the developer. Automated results describe the tested release candidate.

### Verification coverage

- Scientific input validation
- Population dynamics
- Ecological interactions
- Deterministic random seeds
- Simulation performance
- Historical experiments
- Parameter calibration
- API validation
- Experiment persistence
- Computational worker consistency
- Request rate limiting
- Anonymous workspace isolation

### Known engineering limitations

- Four moderate development dependency audit findings remain documented.
- The particle-transition bundle exceeds the default Vite chunk-size warning threshold.
- Full media reproduction and fresh-checkout media compatibility require further verification.
- Recorded performance measurements do not establish performance across every device.

---

## 11 / Getting Started

The platform is intended for local execution.

### Prerequisites

- Node.js 24 LTS
- npm
- Docker
- Docker Compose
- Git

### Clone the repository

```bash
git clone https://github.com/Harsheys27/Rewilding-impact-simulator.git

cd Rewilding-impact-simulator

npm ci
```

### Configure the environment

Use `.env.example` as the configuration reference.

```bash
cp .env.example .env
```

Replace placeholder credentials with appropriate local development values.

Do not commit environment files containing secrets.

### Start the database

Ensure Docker is running.

```bash
npm run db:up
npm run db:migrate
```

### Start the backend

In the first terminal:

```bash
npm run server:dev
```

### Start the frontend

In a second terminal:

```bash
npm run dev
```

Open:

```text
http://127.0.0.1:8080
```

### Run engineering checks

```bash
npm run lint

npx tsc --noEmit -p tsconfig.app.json

npx tsc --noEmit -p tsconfig.node.json

npm run server:typecheck

npm test

npm run server:test

npm run build

npm audit --omit=dev
```

For production configuration, refer to the [deployment guide](docs/deployment.md).

---

## 12 / Cinematic Media

The cinematic experience uses separately prepared wildlife photographs, landscape imagery and video assets.

Third-party media files are intentionally excluded from the Git repository.

The corresponding source information is documented in the [media provenance manifest](public/media/expedition/CREDITS.txt).

### Media preparation

The repository includes a Python-based media processing utility.

Requirements:

- Python
- FFmpeg
- Pillow
- rembg with CPU support

The utility processes manually downloaded source assets. It is not an automatic media downloader.

Expected input filename stems inside the `raw/` directory:

| Media type | Filename stems |
|---|---|
| Videos | hero-video, forest-video, desert-video, wolf-video, arctic-video |
| Landscape photographs | rainforest, island, coastal |
| Species photographs | wolf-cut, bison-cut, fox-cut |

Use the original source information to identify the appropriate assets and verify their licenses before downloading or publishing them.

The current preparation script overwrites the attribution manifest and existing generated media. Preserve the manifest and existing assets before executing it.

The complete cinematic presentation requires locally prepared media. Fresh-checkout fallback behaviour remains subject to verification.

Third-party media retain their respective licenses and are excluded from the project's software license.

---

## 13 / Privacy and Security

The application supports anonymous browser workspaces.

No account, email address or password is required for local use.

The backend incorporates experiment ownership isolation, input validation, request size restrictions, origin checks, security headers and rate limiting.

These mechanisms are not a substitute for an independent security assessment.

[Privacy and workspace documentation](docs/privacy.md)

---

## 14 / Scientific Limitations

Rewilding Impact Simulator is an experimental computational research platform.

It is not an independently validated ecological forecasting system.

Current limitations include:

- Provisional demographic parameters
- Simplified ecological interaction models
- Limited historical evaluation data
- Conditional rather than independently calibrated predictive uncertainty
- Incomplete species and location support
- Environmental scenario assumptions
- Limited external scientific validation

The recommendation system is rule-based rather than a trained machine learning model.

Simulation outputs must not be used as the sole basis for real-world conservation interventions, species reintroductions, environmental policy or ecological restoration decisions.

Scientific transparency and responsible interpretation remain central to the project.

---

## 15 / Development Roadmap

| Development milestone | Status |
|---|---|
| Scientific simulation engine | Implemented |
| Historical environmental data integration | Implemented |
| Retrospective scientific evaluation | Implemented |
| Persistent experiment infrastructure | Implemented |
| Cinematic frontend redevelopment | Implemented |
| Interactive scientific visualisation | Implemented |
| GPU-powered ecosystem transitions | Implemented |
| V2.1.0 Git release tag | Created |
| Reproducible media verification | Pending |
| Expanded demographic evidence | Future research |
| Independent ecological validation | Future research |
| Public deployment | Not currently planned |

---

## 16 / Authors

### Divya Dahiya

**Biotechnology — SRM Institute of Science and Technology**

Life sciences, ecological restoration and conservation.

### Harshit Chaturvedi

**Computer Science and Engineering — SRM Institute of Science and Technology**

Software engineering, computational modelling and technical infrastructure.

[GitHub](https://github.com/Harsheys27)

---

## 17 / Documentation

- [Scientific evaluation](docs/science/scientific-evaluation.md)
- [Deployment guide](docs/deployment.md)
- [Privacy and workspace information](docs/privacy.md)
- [Release status](docs/release-status.md)
- [Media provenance](public/media/expedition/CREDITS.txt)
- [Changelog](CHANGELOG.md)
- [Version 2.1.0](https://github.com/Harsheys27/Rewilding-impact-simulator/tree/v2.1.0)

---

**REWILDING IMPACT SIMULATOR**

*Built at the intersection of computer science, biotechnology and ecological research.*

**Explore the wild. Model the unknown. Question everything.**

V2.1.0 — CINEMATIC EXPEDITION

Experimental research software · 2026