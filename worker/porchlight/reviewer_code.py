"""Gives a community the reviewer code from .env: `uv run python -m porchlight.reviewer_code`.

The code is never in the repository, which is public. Run this again after resetting the database.
"""

import secrets
import sys
from pathlib import Path

import psycopg

from porchlight.config import ENV_FILE, ConfigError, load_settings
from porchlight.db import connect

SAMPLE_COMMUNITY_ID = "10000000-0000-4000-8000-000000000001"
# No 0, 1, I, L or O, which are easy to misread when typing the code on a phone.
ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"


def generate_code() -> str:
    """Four groups of five characters: about 99 bits, far too many to guess."""
    return "-".join("".join(secrets.choice(ALPHABET) for _ in range(5)) for _ in range(4))


def add_code_to_env(env_file: Path, code: str) -> None:
    """Fills in REVIEWER_CODE and leaves every other line alone."""
    lines = env_file.read_text().splitlines()
    entry = f"REVIEWER_CODE={code}"
    for index, line in enumerate(lines):
        if line.split("=")[0].strip() == "REVIEWER_CODE":
            lines[index] = entry
            break
    else:
        lines.append(entry)
    env_file.write_text("\n".join(lines) + "\n")


def set_reviewer_code(connection: psycopg.Connection, community_id: str, code: str) -> bool:
    """Stores the code's hash. False if the community doesn't exist."""
    # Same normalization as the join-community Edge Function.
    result = connection.execute(
        "update public.communities"
        " set reviewer_code_hash = extensions.crypt(%s, extensions.gen_salt('bf')) where id = %s",
        (code.strip().upper(), community_id),
    )
    return result.rowcount == 1


def main(env_file: Path = ENV_FILE, community_id: str = SAMPLE_COMMUNITY_ID) -> int:
    try:
        settings = load_settings(env_file)
        if settings.reviewer_code is None:
            add_code_to_env(env_file, generate_code())
            settings = load_settings(env_file)
        with connect(settings) as connection:
            found = set_reviewer_code(
                connection, community_id, settings.reviewer_code.get_secret_value()
            )
    except ConfigError as error:
        print(error, file=sys.stderr)
        return 1
    except psycopg.OperationalError:
        print("Can't reach the database. Is `supabase start` running?", file=sys.stderr)
        return 1
    if not found:
        print("The community doesn't exist. Run `supabase db reset` first.", file=sys.stderr)
        return 1
    print("Reviewer code set. It is REVIEWER_CODE in .env.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
