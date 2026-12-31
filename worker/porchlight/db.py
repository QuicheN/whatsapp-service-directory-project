"""Database access."""

import psycopg

from porchlight.config import Settings


def connect(settings: Settings) -> psycopg.Connection:
    return psycopg.connect(settings.database_url.get_secret_value(), connect_timeout=10)
