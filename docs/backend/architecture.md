# Backend Architecture

## Stack

- Node.js and TypeScript
- Fastify REST API
- PostgreSQL 17
- Drizzle ORM and versioned SQL migrations
- Zod request validation
- Docker Compose

## Local development

Create .env using .env.example as a template.
Use a randomly generated database password.

npm run db:up
npm run db:migrate
npm run server:dev

The API listens on localhost port 3001.
PostgreSQL listens on localhost port 5433.

## Persistence

Experiment configurations are stored in PostgreSQL JSONB.
New experiments have draft status and no scientific result.

Results cannot be submitted through the draft creation API.
Scientific execution will be implemented separately.

## Verification

npm run server:typecheck
npm run server:test

Integration tests require a running, migrated local database.
Tests clean up the experiment records they create.

## Limitations

This is a local development backend.
Authentication and user ownership are not implemented.
Do not expose the API publicly.

Draft configurations are structurally validated but are
not yet validated against scientific execution requirements.

Server-side computation, job scheduling, cancellation,
rate limiting, OpenAPI documentation and frontend
integration remain pending.

The engine version is a manually maintained identifier,
not a cryptographic provenance fingerprint.

Independent scientific validation remains outstanding.

## Known development dependency advisory

Drizzle Kit transitively includes an affected esbuild
version associated with GHSA-67mh-4wv8-2f99.

The full dependency audit reports four moderate findings.
The production-only dependency audit reports zero findings
at the time of implementation.

A forced downgrade is not applied because it introduces
breaking migration tooling changes.

Remediation remains pending before production release.

## Scientific execution

POST /api/v1/experiments/:id/run
POST /api/v1/experiments/:id/cancel

Draft experiments undergo scientific validation before
entering the execution queue.

The existing TypeScript simulation engine executes in
Node.js worker threads rather than the API main thread.

Completed results and resolved simulation parameters
are persisted in PostgreSQL.

The initial research protocol is the existing Yellowstone
calibration and sensitivity experiment.

## Job lifecycle

draft -> queued -> running -> completed

Queued and running experiments can be cancelled.
Execution errors and timeouts produce failed status.

Interrupted queued and running experiments are marked
failed during normal server startup recovery.

## Operational limits

- Single API process
- One concurrent worker
- Maximum 20 queued jobs
- 120-second execution timeout
- 512 MB worker old-generation heap limit

These limits are provisional and require load testing.
The worker heap limit is not a total process memory limit.

## Reproducibility

Simulation seeds, resolved agents, configuration and
engine version are recorded with completed results.

The engine version remains manually maintained.
Cryptographic source and dataset fingerprints are pending.

## Outstanding work

Distributed execution, durable automatic retries,
database outage recovery, authentication, user ownership,
rate limiting and frontend integration remain pending.

Scientific results are experimental and are not
independently validated forecasts.

## Frontend integration

The React simulator and research laboratory submit
experiments to Fastify through the Vite same-origin proxy.

The frontend polls persisted execution status and renders
results returned by the scientific backend.

Saved experiment history supports pagination, retrieval,
status refresh, cancellation and full JSON export.

Leaving a page stops polling but does not automatically
cancel the server-side experiment.

## Local security controls

- Localhost-only development services
- Fastify security headers
- Request rate limiting
- Request body size limits
- Restricted browser write origins

These controls do not replace authentication or
per-user authorization.

The experiment API remains a trusted single-user
local development service.

Do not expose it publicly before implementing
authentication, ownership and deployment safeguards.
