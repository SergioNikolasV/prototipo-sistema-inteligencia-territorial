from sqlalchemy import Engine, text

from app.modules.identity.domain.actor import Actor, Role


class PostgresUserRepository:
    def __init__(self, engine: Engine) -> None:
        self._engine = engine

    def find_active(self, user_id: str) -> Actor | None:
        with self._engine.connect() as connection:
            row = connection.execute(
                text("select nombre, rol from rni.usuario where id_usuario = :id and activo"), {"id": user_id}
            ).first()
        return None if row is None else Actor(user_id, row[0], Role(row[1]))

    def record_access(self, user_id: str | None, succeeded: bool) -> None:
        with self._engine.begin() as connection:
            connection.execute(
                text("insert into rni.log_auditoria (id_usuario, accion) values (:id, :action)"),
                {"id": user_id, "action": "INGRESO" if succeeded else "INGRESO_FALLIDO"},
            )
