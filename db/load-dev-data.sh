#!/bin/bash
set -euo pipefail

if [ "${LOAD_DEV_DATA:-false}" != "true" ]; then
  echo "[db] LOAD_DEV_DATA not enabled; skipping dev seed script"
  exit 0
fi

SQL_FILE="/docker-entrypoint-initdb.d/dev/init-dev.sql"

if [ ! -f "$SQL_FILE" ]; then
  echo "[db] Seed file $SQL_FILE missing; skipping"
  exit 0
fi

echo "[db] Loading dev seed data from $(basename "$SQL_FILE")"
psql --username "${POSTGRES_USER}" --dbname "${POSTGRES_DB}" -f "$SQL_FILE"
