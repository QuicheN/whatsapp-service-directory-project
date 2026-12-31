#!/usr/bin/env bash
# Sets the sample community's reviewer code from .env, creating one if it is blank.
set -euo pipefail
cd "$(dirname "$0")/.."
exec uv run --directory worker python -m porchlight.reviewer_code
