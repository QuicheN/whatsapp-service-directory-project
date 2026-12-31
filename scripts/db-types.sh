#!/usr/bin/env bash
# Generates the app's database types from local Supabase. With --check, fails if they are out of date.
set -euo pipefail
cd "$(dirname "$0")/.."

generate() {
  supabase gen types typescript --local --schema public 2>/dev/null |
    pnpm --dir mobile exec prettier --parser typescript
}

if [ "${1:-}" = "--check" ]; then
  if ! diff <(generate) mobile/lib/database.types.ts; then
    echo "Database types are out of date. Run scripts/db-types.sh." >&2
    exit 1
  fi
else
  types=$(generate)
  printf '%s\n' "$types" >mobile/lib/database.types.ts
fi
