#!/usr/bin/env bash

set -euo pipefail
umask 077

cd "$(dirname "$0")/.."

BACKUP_DIR="${HOME}/rewilding-backups/production"

mkdir -p "$BACKUP_DIR"

BACKUP="$BACKUP_DIR/rewilding-$(date +%Y%m%d-%H%M%S).dump"

docker compose \
  --env-file .env.production \
  -f compose.production.yaml \
  -p rewilding-production \
  exec -T postgres \
  pg_dump -U rewilding -d rewilding -Fc \
  > "${BACKUP}.tmp"

test -s "${BACKUP}.tmp"

docker compose \
  --env-file .env.production \
  -f compose.production.yaml \
  -p rewilding-production \
  exec -T postgres \
  pg_restore --list \
  < "${BACKUP}.tmp" > /dev/null

mv "${BACKUP}.tmp" "$BACKUP"

echo "Backup created and archive inspected:"
ls -lh "$BACKUP"
