#!/usr/bin/env bash
# Writes .env for CI from the running local Supabase. The model key is a placeholder: tests fake the model.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -e .env ]; then
  echo ".env already exists; not overwriting it." >&2
  exit 1
fi

status=$(supabase status -o env 2>/dev/null)
value() { sed -nE "s/^$1=\"?([^\"]*)\"?\$/\1/p" <<<"$status"; }

cat >.env <<ENV
EXPO_PUBLIC_SUPABASE_URL=$(value API_URL)
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$(value PUBLISHABLE_KEY)
SUPABASE_SECRET_KEY=$(value SECRET_KEY)
DATABASE_URL=$(value DB_URL)
LLM_PROVIDER=meta
LLM_MODEL=muse-ember-1.1
MODEL_API_KEY=not-a-real-key
SENDER_HASH_SECRET=$(openssl rand -hex 32)
ENV
