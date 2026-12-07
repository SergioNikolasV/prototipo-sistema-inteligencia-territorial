from sqlalchemy import Engine, create_engine, text


def create_database_engine(url: str) -> Engine:
    if url.startswith("postgresql://"):
        url = url.replace("postgresql://", "postgresql+psycopg://", 1)
    options = {}
    if "supabase" in url and "sslmode" not in url:
        options["sslmode"] = "require"
    return create_engine(url, pool_pre_ping=True, connect_args=options)


def ping(engine: Engine) -> bool:
    try:
        with engine.connect() as connection:
            connection.execute(text("select 1"))
        return True
    except Exception:  # el detalle puede incluir la cadena de conexión: no se expone
        return False
