import os
from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg://anne:anne@localhost:5432/anne"
    secret_key: str = "change-me-in-production"
    admin_username: str = "admin"
    admin_password: str = "admin123"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    upload_dir: str = "uploads"
    public_base_url: str = ""  # e.g. https://api.anne-enterprises.in ; empty = relative URLs
    # Vercel Blob (set automatically when a Blob store is connected to the Vercel project)
    blob_read_write_token: str = ""
    blob_store_id: str = ""

    @field_validator("database_url")
    @classmethod
    def _psycopg_driver(cls, v: str) -> str:
        # Neon / Vercel give "postgres://" or "postgresql://" URLs; SQLAlchemy needs the psycopg 3 driver name.
        for prefix in ("postgres://", "postgresql://"):
            if v.startswith(prefix):
                return "postgresql+psycopg://" + v[len(prefix):]
        return v

    @property
    def cors_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def on_vercel(self) -> bool:
        return bool(os.getenv("VERCEL"))

    @property
    def use_blob(self) -> bool:
        """Store media in Vercel Blob instead of the local uploads folder."""
        return bool(self.blob_read_write_token or self.blob_store_id)


@lru_cache
def get_settings() -> Settings:
    return Settings()
