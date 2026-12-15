# Deployment Guide

## Architecture

The production stack consists of Caddy, Fastify,
PostgreSQL and a database migration service.

The database is isolated on a private Docker network.
Public requests enter through the reverse proxy.

## Environment Configuration

Create a private .env.production file containing:

- PRODUCTION_DB_PASSWORD
- SITE_ADDRESS
- PUBLIC_ORIGIN
- HTTP_PORT
- HTTPS_PORT

Use a randomly generated hexadecimal database password.
Never commit environment files or production credentials.

For local production testing:

    SITE_ADDRESS=localhost
    PUBLIC_ORIGIN=https://localhost:8443
    HTTP_PORT=8081
    HTTPS_PORT=8443

For public deployment, configure the real domain,
HTTPS origin and standard HTTP/HTTPS ports.

## Start Production

    docker compose --env-file .env.production \
      -f compose.production.yaml \
      -p rewilding-production up -d --build

## Container Status

    docker compose --env-file .env.production \
      -f compose.production.yaml \
      -p rewilding-production ps -a

Expected:

- PostgreSQL: healthy
- Migration service: exited successfully
- API: healthy
- Reverse proxy: running

## Health Checks

- /health
- /ready

## Database Backups

    ./scripts/backup-production.sh

Backups are stored outside the repository.

Archive inspection is not equivalent to a verified
database restoration.

Production operators must establish scheduled backups,
encrypted off-site storage and recovery procedures.

## Deployment Constraints

The current execution queue is designed for a single
API process. Horizontal scaling requires additional
coordination and queue infrastructure.

Public deployment requires final security verification,
resource quotas, retention policies and operational
monitoring.

Never delete persistent Docker volumes during routine
updates.
