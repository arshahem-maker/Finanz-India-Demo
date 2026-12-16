#!/usr/bin/env bash
# Concurrency checks for path rewards and shop purchases on a real Postgres 17 container (local only).
# Each run creates a throwaway database, loads the Supabase stub and every migration, runs the races with two
# sessions at once, checks the outcome, and drops the database. It reaches Postgres only through `docker exec`, so it can
# only touch a container on this machine. Do not point it at a shared project: it creates and drops databases.
# Usage: scripts/race-postgres.sh [container]   (default: radar-pg; start it with the postgres:17 image)
set -euo pipefail

CONTAINER="${1:-radar-pg}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DB="race_$(date +%s)"
TMP="$(mktemp -d)"
trap 'docker exec "$CONTAINER" psql -q -U postgres -d postgres -c "drop database if exists $DB" >/dev/null 2>&1 || true; rm -rf "$TMP"' EXIT

psql_db() { docker exec -i "$CONTAINER" psql -q -v ON_ERROR_STOP=1 -U postgres -d "$DB" "$@"; }
query() { docker exec "$CONTAINER" psql -U postgres -d "$DB" -tAc "$1"; }
race() { # race <name> <session-a.sql> <session-b.sql>
  docker exec -i "$CONTAINER" psql -v ON_ERROR_STOP=1 -U postgres -d "$DB" -tA < "$2" > "$TMP/a.out" 2>&1 & local pa=$!
  docker exec -i "$CONTAINER" psql -v ON_ERROR_STOP=1 -U postgres -d "$DB" -tA < "$3" > "$TMP/b.out" 2>&1 & local pb=$!
  wait "$pa"
  wait "$pb"
}

docker exec "$CONTAINER" psql -q -U postgres -d postgres -c "create database $DB" >/dev/null
# Roles are cluster-wide, so they exist after the first database. Load the stub without its role lines.
grep -v "^create role" "$ROOT/supabase/tests/stub.sql" | psql_db
for file in "$ROOT"/supabase/migrations/*.sql; do psql_db < "$file"; done
echo "loaded $(ls "$ROOT"/supabase/migrations/*.sql | wc -l) migrations into $DB"

failures=0

# 1. Two different finishing lessons, run at the same moment. Exactly one path bonus must be paid.
psql_db < "$ROOT/supabase/race/path-two-lessons-setup.sql" >/dev/null
race "path two-lessons" "$ROOT/supabase/race/path-two-lessons-a.sql" "$ROOT/supabase/race/path-two-lessons-b.sql"
claims="$(query "select count(*) from public.path_reward_claims where user_id = '55555555-5555-4555-8555-555555555555'")"
events="$(query "select count(*) from public.events where name = 'path_completed' and user_id = '55555555-5555-4555-8555-555555555555'")"
echo "path two-lessons: claims=$claims path_completed_events=$events"
[ "$claims" = "1" ] && [ "$events" = "1" ] || { echo "FAIL: expected one claim and one event"; failures=$((failures + 1)); }

# 2. Two shop purchases on the same balance. Exactly one may spend it, and no ownership row may survive the refusal.
psql_db < "$ROOT/supabase/race/shop-setup.sql" >/dev/null
race "shop" "$ROOT/supabase/race/shop-a.sql" "$ROOT/supabase/race/shop-b.sql"
state="$(query "select 'kiwis=' || kiwis || ' purchases=' || (select string_agg(item_id, ',' order by item_id) from public.shop_purchases where user_id = '88888888-8888-4888-8888-888888888888') from public.user_stats where user_id = '88888888-8888-4888-8888-888888888888'")"
echo "shop: $state"
[ "$state" = "kiwis=30 purchases=frame-gold" ] || { echo "FAIL: expected kiwis=30 and only frame-gold"; failures=$((failures + 1)); }

if [ "$failures" -gt 0 ]; then echo "$failures check(s) failed"; exit 1; fi
echo "all race checks passed"
