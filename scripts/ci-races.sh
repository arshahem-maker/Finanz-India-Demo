#!/usr/bin/env bash
# A private, disposable PostgreSQL instance. No host ports, project credentials or shared database.
set -euo pipefail
container=$(docker run --network none --detach --rm -e POSTGRES_PASSWORD="$(openssl rand -hex 24)" postgres:17)
trap 'docker stop "$container" >/dev/null' EXIT
for _ in $(seq 1 60); do
  if docker exec "$container" pg_isready -h 127.0.0.1 -U postgres >/dev/null; then break; fi
  sleep 1
done
grep '^create role' supabase/tests/stub.sql | docker exec -i "$container" psql -v ON_ERROR_STOP=1 -U postgres
bash scripts/race-postgres.sh "$container"
