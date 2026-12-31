#!/usr/bin/env bash
# Runs lint and every automated suite in parallel. Needs `supabase start` and a filled-in .env.
set -uo pipefail
cd "$(dirname "$0")/.."

logs=$(mktemp -d)
trap 'rm -rf "$logs"' EXIT
names=()
pids=()

run() {
  local name=$1
  shift
  "$@" >"$logs/$name" 2>&1 &
  names+=("$name")
  pids+=($!)
}

run mobile-lint pnpm --dir mobile lint
run mobile-types pnpm --dir mobile typecheck
run mobile-tests pnpm --dir mobile exec jest --coverage
run worker-lint uv run --directory worker ruff check .
run worker-format uv run --directory worker ruff format --check .
run worker-tests uv run --directory worker pytest --cov
run functions-lint deno lint --config supabase/deno.json
run functions-format deno fmt --check --config supabase/deno.json
run functions-tests deno test --config supabase/deno.json --env-file=.env --allow-net \
  --allow-env=EXPO_PUBLIC_SUPABASE_URL,EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,SUPABASE_SECRET_KEY \
  supabase/tests/functions supabase/tests/api
run database-tests supabase test db
run database-types scripts/db-types.sh --check

failed=0
for i in "${!pids[@]}"; do
  if wait "${pids[$i]}"; then
    echo "pass  ${names[$i]}"
  else
    echo "FAIL  ${names[$i]}"
    cat "$logs/${names[$i]}"
    failed=1
  fi
done
exit "$failed"
