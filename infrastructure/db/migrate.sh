#!/bin/sh
# Applies /db/migrations/*.sql in order, once each. Idempotent.
set -eu
run() { psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q "$@"; }
run -c "CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, applied_at timestamptz DEFAULT now())"
for f in $(ls /db/migrations/*.sql | sort); do
  v=$(basename "$f")
  if [ "$(run -tAc "SELECT 1 FROM schema_migrations WHERE version='$v'")" != "1" ]; then
    echo "applying $v"
    run -1 -f "$f" -c "INSERT INTO schema_migrations(version) VALUES ('$v')"
  fi
done
echo "migrations up to date"
