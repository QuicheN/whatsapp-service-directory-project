from porchlight import __main__ as cli
from porchlight.config import ConfigError


def test_bad_settings_stop_startup_with_a_message(monkeypatch, capsys):
    def fail():
        raise ConfigError("Check your .env file. DATABASE_URL: Field required")

    monkeypatch.setattr(cli, "load_settings", fail)
    assert cli.main() == 1
    assert "DATABASE_URL" in capsys.readouterr().err
