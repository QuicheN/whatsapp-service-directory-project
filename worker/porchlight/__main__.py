"""Startup check: `uv run python -m porchlight`."""

import sys

import psycopg

from porchlight.config import ConfigError, load_settings
from porchlight.db import connect


def main() -> int:
    try:
        settings = load_settings()
    except ConfigError as error:
        print(error, file=sys.stderr)
        return 1
    try:
        with connect(settings) as connection:
            connection.execute("select 1")
    except psycopg.OperationalError:
        print("Can't reach the database. Is `supabase start` running?", file=sys.stderr)
        return 1
    print(f"Worker ready: database connected, model {settings.llm_provider}/{settings.llm_model}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
