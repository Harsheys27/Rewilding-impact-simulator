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
