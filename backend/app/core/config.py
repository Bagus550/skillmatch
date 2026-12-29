"""Centralised application configuration loaded from environment variables."""

from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # Database
    DATABASE_URL: str = "sqlite:///./skillmatch_dev.db"

    # Auth
    SECRET_KEY: str = "dev_secret_change_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # CORS
    CORS_ORIGINS: str = "http://localhost:5173"

    # App
    APP_ENV: str = "development"
    API_V1_PREFIX: str = "/api/v1"

    # Matching weights — stored once here, validated on startup
    WEIGHT_SKILLS: float = 0.45
    WEIGHT_POSITION: float = 0.30
    WEIGHT_EXPERIENCE: float = 0.15
    WEIGHT_LOCATION: float = 0.10

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",")]

    def validate_weights(self) -> None:
        total = self.WEIGHT_SKILLS + self.WEIGHT_POSITION + self.WEIGHT_EXPERIENCE + self.WEIGHT_LOCATION
        if abs(total - 1.0) > 1e-9:
            raise ValueError(f"Matching weights must sum to 1.0, got {total}")


settings = Settings()
settings.validate_weights()
