#!/bin/sh
set -e

: "${DB_PATH:=/data/app.db}"
DB_DIR=$(dirname "$DB_PATH")
mkdir -p "$DB_DIR"

# Seed-on-empty: if the mounted volume has no DB yet, drop in the template that
# was seeded at build time. Existing data is left untouched on restarts.
if [ ! -f "$DB_PATH" ]; then
  echo "[entrypoint] no database at $DB_PATH — installing seeded template"
  cp /app/seed/app.db "$DB_PATH"
else
  echo "[entrypoint] existing database at $DB_PATH — skipping seed"
fi

exec node server/dist/index.js
