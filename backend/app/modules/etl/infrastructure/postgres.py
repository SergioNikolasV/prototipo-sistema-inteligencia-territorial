from itertools import batched

from sqlalchemy import Connection, Engine, text

from app.modules.etl.application.ports import EtlIssue, LoadView, NewLoad
from app.modules.etl.domain.contract import DatasetType
from app.modules.etl.domain.records import OfferRecord, PopulationRecord

_BATCH = 5000

_INSERT_LOAD = text("""
    insert into rni.carga_etl (id_usuario, id_fuente, archivo, hash_archivo, version_contrato, estado,
                               filas_leidas, filas_exitosas, filas_rechazadas, filas_divipola_validas)
    values (:user_id, :source_id, :file_name, :file_hash, :version, :status, :read, :accepted, :rejected, :located)
    returning id_carga
""")

_UPSERT_POPULATION = text("""
    insert into rni.poblacion_victima
        (codigo_municipio, anio, codigo_hecho, personas_caracterizadas, fecha_corte, id_carga)
    values (:municipality, :year, :event, :persons, :cutoff, :load_id)
    on conflict (codigo_municipio, anio, codigo_hecho) do update
    set personas_caracterizadas = excluded.personas_caracterizadas,
        fecha_corte = excluded.fecha_corte, id_carga = excluded.id_carga
""")

_UPSERT_NEED = text("""
    insert into rni.necesidad_programa
        (codigo_municipio, anio, codigo_hecho, codigo_programa, personas_con_necesidad)
    values (:municipality, :year, :event, :program, :need)
    on conflict (codigo_municipio, anio, codigo_hecho, codigo_programa) do update
    set personas_con_necesidad = excluded.personas_con_necesidad
""")

_UPSERT_OFFER = text("""
    insert into rni.oferta_programa
        (codigo_municipio, anio, codigo_hecho, codigo_programa, cupos_asignados,
         recursos_asignados_cop, recursos_ejecutados_cop, fecha_corte, id_carga)
    values (:municipality, :year, :event, :program, :slots, :assigned, :executed, :cutoff, :load_id)
    on conflict (codigo_municipio, anio, codigo_hecho, codigo_programa) do update
    set cupos_asignados = excluded.cupos_asignados,
        recursos_asignados_cop = excluded.recursos_asignados_cop,
        recursos_ejecutados_cop = excluded.recursos_ejecutados_cop,
        fecha_corte = excluded.fecha_corte, id_carga = excluded.id_carga
""")

_SELECT_LOADS = """
    select c.id_carga, f.tipo_dataset, c.archivo, c.fecha, c.estado,
           c.filas_leidas, c.filas_exitosas, c.filas_rechazadas, c.filas_divipola_validas
    from rni.carga_etl c join rni.fuente_datos f using (id_fuente)
"""


def _execute_many(connection: Connection, statement, rows: list[dict]) -> None:
    for chunk in batched(rows, _BATCH):
        connection.execute(statement, list(chunk))


def _view(row) -> LoadView:
    load_id, dataset, file_name, created_at, status, read, accepted, rejected, located = row
    percentage = round(100 * located / read, 1) if read else 0.0
    return LoadView(load_id, DatasetType(dataset), file_name, created_at, status, read, accepted, rejected, percentage)


class PostgresEtlRepository:
    def __init__(self, engine: Engine) -> None:
        self._engine = engine

    def publish(self, load: NewLoad) -> LoadView:
        with self._engine.begin() as connection:
            source_id = connection.execute(
                text("select id_fuente from rni.fuente_datos where tipo_dataset = :dataset order by id_fuente limit 1"),
                {"dataset": load.dataset.value},
            ).scalar_one()
            load_id = connection.execute(_INSERT_LOAD, {
                "user_id": load.user_id, "source_id": source_id, "file_name": load.file_name,
                "file_hash": load.file_hash, "version": load.contract_version, "status": load.status,
                "read": load.rows_read, "accepted": load.rows_accepted,
                "rejected": load.rows_rejected, "located": load.rows_located,
            }).scalar_one()

            _execute_many(connection, text(
                "insert into rni.excepcion_etl (id_carga, fila, columna, regla, severidad) "
                "values (:load_id, :row, :column, :rule, :severity)"
            ), [{"load_id": load_id, "row": issue.row, "column": issue.column,
                 "rule": issue.rule, "severity": issue.severity} for issue in load.issues])
            _execute_many(connection, text(
                "insert into rni.dimension_calidad (id_carga, nombre_dimension, puntaje) "
                "values (:load_id, :dimension, :score)"
            ), [{"load_id": load_id, "dimension": dimension.value, "score": score}
                for dimension, score in load.quality.items()])
            self._publish_records(connection, load_id, load.records)

            events = [("CARGA", load.rows_accepted)]
            if load.identifier_columns:
                events.append(("RECHAZO_DATOS_PERSONALES", load.identifier_columns))
            _execute_many(connection, text(
                "insert into rni.log_auditoria (id_usuario, accion, id_carga, cantidad) "
                "values (:user_id, :action, :load_id, :amount)"
            ), [{"user_id": load.user_id, "action": action, "load_id": load_id, "amount": amount}
                for action, amount in events])

            row = connection.execute(text(f"{_SELECT_LOADS} where c.id_carga = :id"), {"id": load_id}).one()
        return _view(row)

    @staticmethod
    def _publish_records(connection: Connection, load_id: int, records) -> None:
        population, needs, offer = [], [], []
        for record in records:
            base = {"municipality": record.municipality, "year": record.year, "event": record.event}
            if isinstance(record, PopulationRecord):
                population.append({**base, "persons": record.persons, "cutoff": record.cutoff, "load_id": load_id})
                needs.extend({**base, "program": program, "need": need} for program, need in record.needs.items())
            elif isinstance(record, OfferRecord):
                offer.append({**base, "program": record.program, "slots": record.slots,
                              "assigned": record.assigned, "executed": record.executed,
                              "cutoff": record.cutoff, "load_id": load_id})
        _execute_many(connection, _UPSERT_POPULATION, population)
        _execute_many(connection, _UPSERT_NEED, needs)
        _execute_many(connection, _UPSERT_OFFER, offer)

    def list_loads(self, limit: int) -> list[LoadView]:
        with self._engine.connect() as connection:
            rows = connection.execute(text(f"{_SELECT_LOADS} order by c.id_carga desc limit :limit"), {"limit": limit})
            return [_view(row) for row in rows]

    def find_load(self, load_id: int) -> LoadView | None:
        with self._engine.connect() as connection:
            row = connection.execute(text(f"{_SELECT_LOADS} where c.id_carga = :id"), {"id": load_id}).first()
        return None if row is None else _view(row)

    def issues(self, load_id: int, limit: int) -> list[EtlIssue]:
        with self._engine.connect() as connection:
            rows = connection.execute(text(
                "select fila, columna, regla, severidad from rni.excepcion_etl "
                "where id_carga = :id order by id_excepcion limit :limit"
            ), {"id": load_id, "limit": limit})
            return [EtlIssue(*row) for row in rows]
