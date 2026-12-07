from sqlalchemy import Connection, Engine, text

from app.modules.quality.application.overview import FieldIssue, SourceState
from app.modules.quality.domain.index import Dimension


def _scores(connection: Connection, load_id: int) -> dict[Dimension, float]:
    rows = connection.execute(
        text("select nombre_dimension, puntaje from rni.dimension_calidad where id_carga = :id"), {"id": load_id}
    )
    return {Dimension(name): float(score) for name, score in rows}


class PostgresQualityRepository:
    def __init__(self, engine: Engine) -> None:
        self._engine = engine

    def source_states(self) -> list[SourceState]:
        with self._engine.connect() as connection:
            sources = list(connection.execute(text(
                "select id_fuente, codigo, nombre, entidad_origen, periodicidad "
                "from rni.fuente_datos order by id_fuente"
            )))
            return [self._state(connection, *source) for source in sources]

    @staticmethod
    def _state(connection: Connection, source_id: int, code: str, name: str, origin: str, periodicity: str) -> SourceState:
        loads = list(connection.execute(text(
            "select id_carga, fecha, filas_exitosas from rni.carga_etl "
            "where id_fuente = :source and estado in ('EXITOSO', 'AJUSTADO') order by fecha desc limit 2"
        ), {"source": source_id}))
        if not loads:
            return SourceState(code, name, origin, periodicity, None, 0, {}, {}, [])
        load_id, updated_at, records = loads[0]
        issues = connection.execute(text(
            "select columna, regla, count(*) from rni.excepcion_etl where id_carga = :id "
            "group by columna, regla order by count(*) desc"
        ), {"id": load_id})
        return SourceState(
            code, name, origin, periodicity, updated_at, records,
            _scores(connection, load_id),
            _scores(connection, loads[1][0]) if len(loads) > 1 else {},
            [FieldIssue(column, rule, rows) for column, rule, rows in issues],
        )
