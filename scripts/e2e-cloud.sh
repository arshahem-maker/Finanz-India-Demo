#!/usr/bin/env bash
# Cloud-mode browser checks: builds the app with cloud mode and the Radar unlock flag on, starts it, runs e2e-cloud/, and stops it.
# The Supabase URL is a test double (see e2e-cloud/double.ts). Nothing is sent to the hosted project.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PORT:-3200}"
cd "$ROOT"
export NEXT_TELEMETRY_DISABLED=1
NEXT_PUBLIC_FORCE_LOCAL_MODE=false \
NEXT_PUBLIC_RADAR_UNLOCK=true \
NEXT_PUBLIC_SUPABASE_URL=https://cloud-double.test \
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_double_only \
  npm run build >/dev/null
npm run start -- -p "$PORT" >/dev/null 2>&1 &
# npm starts the server as a child, so stop whatever is listening on the port when the run ends.
trap 'lsof -ti :"$PORT" | xargs kill 2>/dev/null || true' EXIT
for _ in $(seq 1 60); do curl -s -o /dev/null "http://localhost:$PORT/" && break; sleep 1; done
PORT="$PORT" npx playwright test -c playwright.cloud.config.ts
