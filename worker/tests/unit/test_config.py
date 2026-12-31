import pytest

from porchlight.config import ConfigError, Settings, load_settings

VALID = {
    "EXPO_PUBLIC_SUPABASE_URL": "http://192.0.2.10:54321",
    "SUPABASE_SECRET_KEY": "test-secret-key",
    "DATABASE_URL": "postgresql://test",
    "SENDER_HASH_SECRET": "x" * 32,
    "LLM_PROVIDER": "meta",
    "MODEL_API_KEY": "test-model-key",
}


@pytest.fixture
def set_env(monkeypatch):
    def apply(**changes: str | None) -> None:
        for field in Settings.model_fields.values():
            monkeypatch.delenv(field.validation_alias, raising=False)
        for name, value in (VALID | changes).items():
            if value is not None:
                monkeypatch.setenv(name, value)

    return apply


def test_valid_settings_load(set_env):
    set_env()
    settings = load_settings(env_file=None)
    assert settings.supabase_url == VALID["EXPO_PUBLIC_SUPABASE_URL"]
    assert settings.llm_model == "muse-ember-1.1"


@pytest.mark.parametrize(
    "name",
    ["EXPO_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY", "DATABASE_URL", "SENDER_HASH_SECRET"],
)
@pytest.mark.parametrize("value", [None, ""])
def test_missing_setting_is_named(set_env, name, value):
    set_env(**{name: value})
    with pytest.raises(ConfigError, match=name):
        load_settings(env_file=None)


@pytest.mark.parametrize(
    ("provider", "key"), [("meta", "MODEL_API_KEY"), ("anthropic", "ANTHROPIC_API_KEY")]
)
def test_chosen_provider_needs_its_key(set_env, provider, key):
    set_env(LLM_PROVIDER=provider, **{key: None})
    with pytest.raises(ConfigError, match=key):
        load_settings(env_file=None)


def test_unknown_provider_is_rejected(set_env):
    set_env(LLM_PROVIDER="other")
    with pytest.raises(ConfigError, match="LLM_PROVIDER"):
        load_settings(env_file=None)


def test_error_does_not_reveal_values(set_env):
    set_env(SENDER_HASH_SECRET="too-short-secret")
    with pytest.raises(ConfigError) as caught:
        load_settings(env_file=None)
    assert "too-short-secret" not in str(caught.value)
    assert caught.value.__context__ is None


def test_secrets_are_hidden_when_printed(set_env):
    set_env()
    assert "test-secret-key" not in repr(load_settings(env_file=None))


def test_settings_load_from_a_file(set_env, tmp_path):
    set_env(DATABASE_URL=None)
    env_file = tmp_path / ".env"
    env_file.write_text("DATABASE_URL=postgresql://from-file\n")
    assert load_settings(env_file).database_url.get_secret_value() == "postgresql://from-file"
