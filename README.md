# Rewilding Impact Simulator

An interactive computational ecology platform for exploring species reintroduction, population dynamics, ecosystem interactions, and ecological uncertainty.

**Version:** 0.1.0 — Development  
**Status:** Under active redevelopment

## Overview

Rewilding Impact Simulator provides an experimental environment for exploring how species reintroduction may influence ecological systems through mathematical population models and stochastic simulations.

The project aims to develop a reproducible, scientifically grounded decision-support platform for ecological restoration and conservation research.

## Current Capabilities

- Interactive ecosystem and region exploration
- Species reintroduction scenario configuration
- Monte Carlo population simulations
- Climate scenario modelling
- Population trajectory visualisation
- Food-web interaction graphs
- Population survival estimates
- Ecological uncertainty visualisation
- Heuristic ecosystem health and stability indicators
- Rule-based conservation recommendations
- Experimental historical scenario comparison

## Scientific Limitations

The current implementation is an experimental prototype.

Species parameters, interaction coefficients, climate assumptions and historical comparison datasets require further sourcing, calibration and independent validation.

Simulation outputs should not be interpreted as scientifically validated predictions or used as the sole basis for real-world conservation decisions.

The current recommendation engine is rule-based and does not use a trained machine learning model.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript |
| Build system | Vite 8 |
| Styling | Tailwind CSS |
| Routing | React Router 7 |
| Animation | Framer Motion |
| Visualisation | Recharts |
| UI components | Radix UI |
| Unit testing | Vitest 4 |
| Browser testing infrastructure | Playwright |
| Package management | npm |

## Project Architecture

```text
src/
├── components/
│   └── ui/
├── hooks/
├── lib/
│   ├── dataPipeline.ts
│   ├── recommendationEngine.ts
│   ├── regionsData.ts
│   ├── simulationEngine.ts
│   ├── types.ts
│   ├── utils.ts
│   └── validationScenarios.ts
├── pages/
├── test/
├── App.tsx
└── main.tsx
```

## Getting Started

Clone the repository:

```bash
git clone https://github.com/Harsheys27/Rewilding-impact-simulator.git
cd Rewilding-impact-simulator
```

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:8080.

## Development Checks

```bash
npm run lint
npx tsc --noEmit -p tsconfig.app.json
npm run test
npm run build
npm audit
```

Automated test coverage is currently limited and will be expanded during redevelopment.

## Redevelopment Roadmap

- [x] Repository backup and branch setup
- [x] Technical baseline audit
- [ ] Code quality cleanup
- [ ] Scientific simulation engine V2
- [ ] Real ecological data integration
- [ ] Scientific validation
- [ ] Backend infrastructure
- [ ] UI/UX redevelopment
- [ ] Cinematic animations
- [ ] Production deployment

## Authors

**Divya Dahiya**  
B.Tech Biotechnology — SRM Institute of Science and Technology

Focused on biotechnology, life sciences, ecological restoration and conservation.

**Harshit Chaturvedi**  
B.Tech Computer Science and Engineering — SRM Institute of Science and Technology

Focused on software engineering, artificial intelligence and computational modelling.

## Research Disclaimer

This project is under active development and is intended for experimental, educational and research-oriented exploration. Its scientific assumptions and outputs require further validation before operational use.