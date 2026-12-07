"""Ejecuta cada consulta del backend contra la base real. No deja ningún cambio.

    uv run python -m scripts.verificar_base
"""

from contextlib import contextmanager
from datetime import date

from sqlalchemy import text

from app.modules.etl.application.ports import EtlIssue, NewLoad
from app.modules.etl.domain.contract import PROGRAMS, DatasetType
from app.modules.etl.domain.records import OfferRecord, PopulationRecord
from app.modules.etl.infrastructure.postgres import PostgresEtlRepository
from app.modules.identity.infrastructure.postgres import PostgresUserRepository
from app.modules.quality.domain.index import Dimension
from app.modules.quality.infrastructure.postgres import PostgresQualityRepository
from app.modules.territory.application.ports import Filters
from app.modules.territory.infrastructure.postgres import PostgresTerritoryRepository
from scripts._base import engine_from_environment


class _SameTransaction:
    """Hace que los repositorios trabajen dentro de una transacción que al final se deshace."""

    def __init__(self, connection) -> None:
        self._connection = connection

    @contextmanager
    def begin(self):
        yield self._connection

    connect = begin


def main() -> None:
    engine = engine_from_environment()
    with engine.connect() as connection:
        transaction = connection.begin()
        try:
            _check(_SameTransaction(connection), connection)
        finally:
            transaction.rollback()


def _check(engine, connection) -> None:
    territory = PostgresTerritoryRepository(engine)
    municipalities = territory.municipalities()
    print(f"Catálogos: {len(municipalities)} municipios, {len(territory.events())} hechos, "
          f"{len(territory.programs())} programas, {len(territory.years())} años con datos")
    if not municipalities:
        print("Falta ejecutar: uv run python -m scripts.cargar_catalogos")
        return

    users = PostgresUserRepository(engine)
    etl = PostgresEtlRepository(engine)
    admin = connection.execute(
        text("select id_usuario from rni.usuario where rol = 'ADMINISTRADOR' and activo limit 1")
    ).scalar()
    if admin is None:
        print("Sin administrador registrado: no se prueba la escritura (scripts.registrar_usuario).")
    else:
        users.find_active(str(admin))
        users.record_access(str(admin), succeeded=True)
        _write(etl, str(admin), municipalities[0].code)
        print("Escritura de cargas y auditoría: correcta (se deshace)")

    filters = Filters(year=2025, event="HOMICIDIO", program="VIVIENDA", department=municipalities[0].department_code,
                      municipality=municipalities[0].code)
    for by in ((), ("municipality",), ("year",), ("event",), ("program",)):
        for applied in (Filters(), filters):
            territory.coverage(by, applied)
            territory.resources(by, applied)
            if by != ("program",):
                territory.population(by, applied)
    territory.cutoff_date(filters)
    territory.divipola_catalog()
    etl.list_loads(5)
    PostgresQualityRepository(engine).source_states()
    print("Consultas de indicadores, historial y calidad: correctas")


def _write(etl: PostgresEtlRepository, user_id: str, municipality: str) -> None:
    cutoff = date(2025, 12, 31)
    population = PopulationRecord(municipality, 2025, "HOMICIDIO", cutoff, 10, {program: 5 for program in PROGRAMS})
    offer = OfferRecord(municipality, 2025, "HOMICIDIO", cutoff, "VIVIENDA", 2, 100, 50)
    for dataset, record in ((DatasetType.POBLACION_VICTIMA, population), (DatasetType.OFERTA_INSTITUCIONAL, offer)):
        load = etl.publish(NewLoad(
            user_id=user_id, dataset=dataset, file_name="verificacion.csv", file_hash="0" * 64,
            contract_version=1, status="AJUSTADO", rows_read=2, rows_accepted=1, rows_rejected=1, rows_located=2,
            issues=[EtlIssue(3, "anio", "ANIO_FUERA_DE_RANGO", "RECHAZO")], records=[record],
            quality={dimension: 100.0 for dimension in Dimension},
        ))
        etl.find_load(load.id)
        etl.issues(load.id, 10)


if __name__ == "__main__":
    main()
