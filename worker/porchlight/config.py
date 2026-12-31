"""Worker settings, read from the environment or the .env file at the repository root."""

from pathlib import Path
from typing import Literal, Self

from pydantic import Field, SecretStr, ValidationError, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class ConfigError(Exception):
    """Settings are missing or invalid. The message names settings, never their values."""


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_ignore_empty=True, extra="ignore")

    supabase_url: str = Field(validation_alias="EXPO_PUBLIC_SUPABASE_URL")
    supabase_secret_key: SecretStr = Field(validation_alias="SUPABASE_SECRET_KEY")
    database_url: SecretStr = Field(validation_alias="DATABASE_URL")
    sender_hash_secret: SecretStr = Field(validation_alias="SENDER_HASH_SECRET", min_length=32)
    llm_provider: Literal["meta", "anthropic"] = Field("meta", validation_alias="LLM_PROVIDER")
    llm_model: str = Field("muse-ember-1.1", validation_alias="LLM_MODEL")
    model_api_key: SecretStr | None = Field(None, validation_alias="MODEL_API_KEY")
    anthropic_api_key: SecretStr | None = Field(None, validation_alias="ANTHROPIC_API_KEY")
    reviewer_code: SecretStr | None = Field(None, validation_alias="REVIEWER_CODE", min_length=20)

    @model_validator(mode="after")
    def provider_has_a_key(self) -> Self:
        if self.llm_provider == "meta" and self.model_api_key is None:
            raise ValueError("MODEL_API_KEY is required when LLM_PROVIDER=meta")
        if self.llm_provider == "anthropic" and self.anthropic_api_key is None:
            raise ValueError("ANTHROPIC_API_KEY is required when LLM_PROVIDER=anthropic")
        return self


def load_settings(env_file: Path | None = ENV_FILE) -> Settings:
    try:
        return Settings(_env_file=env_file)
    except ValidationError as error:
        problems = [
            f"{'.'.join(map(str, item['loc']))}: {item['msg']}" if item["loc"] else item["msg"]
            for item in error.errors(include_input=False, include_url=False)
        ]
    # Raised outside the except block so the original error, which holds values, is not chained.
    raise ConfigError("Check your .env file. " + "; ".join(problems))
