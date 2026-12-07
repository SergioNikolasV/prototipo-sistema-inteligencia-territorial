"""Único punto de lectura de variables de entorno."""

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv


@dataclass(frozen=True)
class Settings:
    database_url: str
    supabase_url: str
    supabase_anon_key: str


def _read(name: str) -> str:
    load_dotenv(Path(__file__).parents[3] / ".env")
    return os.environ.get(name, "").strip()


def load_database_url() -> str:
    return _read("DATABASE_URL")


def load_settings() -> Settings | None:
    """Devuelve None si falta configuración: la API arranca y responde 503 en lo que la necesita."""
    values = [load_database_url(), _read("SUPABASE_URL"), _read("SUPABASE_ANON_KEY")]
    return Settings(*values) if all(values) else None
