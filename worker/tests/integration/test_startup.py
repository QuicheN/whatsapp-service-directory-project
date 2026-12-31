"""Needs `supabase start`."""

from pydantic import SecretStr

from porchlight import __main__ as cli
from porchlight.config import load_settings
from porchlight.db import connect


def test_worker_connects_to_local_supabase():
    with connect(load_settings()) as connection:
        assert connection.execute("select current_database()").fetchone() == ("postgres",)


def test_startup_check_succeeds(capsys):
    assert cli.main() == 0
    assert "Worker ready" in capsys.readouterr().out


def test_unreachable_database_gives_a_clear_message(monkeypatch, capsys):
    settings = load_settings().model_copy(
        update={"database_url": SecretStr("postgresql://postgres@127.0.0.1:1/postgres")}
    )
    monkeypatch.setattr(cli, "load_settings", lambda: settings)
    assert cli.main() == 1
    assert "supabase start" in capsys.readouterr().err
