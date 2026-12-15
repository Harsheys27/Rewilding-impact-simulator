#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")/.."

DC=(
  docker compose
  --env-file .env.production
  -f compose.production.yaml
  -p rewilding-production
)

BACKUP="${1:?Provide the path to a database backup}"

test -s "$BACKUP"

RESTORE_DB="rewilding_restore_$(date +%s)_$$"

"${DC[@]}" exec -T postgres \
  createdb -U rewilding "$RESTORE_DB"

cleanup() {
  "${DC[@]}" exec -T postgres \
    dropdb -U rewilding "$RESTORE_DB"
}

trap cleanup EXIT

"${DC[@]}" exec -T postgres \
  pg_restore --exit-on-error --no-owner \
  -U rewilding -d "$RESTORE_DB" < "$BACKUP"

"${DC[@]}" exec -T postgres \
  psql -v ON_ERROR_STOP=1 \
  -U rewilding -d "$RESTORE_DB" \
  -c "SELECT count(*) AS restored_experiments FROM experiments;"

echo "PASS: Backup restored into isolated database"
