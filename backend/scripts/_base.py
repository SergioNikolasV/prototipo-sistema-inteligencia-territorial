"""Lo común a los scripts que escriben en la base."""

import sys

from sqlalchemy import Engine

from app.shared.infrastructure.database import create_database_engine
from app.shared.infrastructure.settings import load_database_url


def engine_from_environment() -> Engine:
    url = load_database_url()
    if not url:
        sys.exit("Falta DATABASE_URL en backend/.env (copia .env.example).")
    return create_database_engine(url)
