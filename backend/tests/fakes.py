"""Implementaciones en memoria de los puertos. Todos los datos son sintéticos."""

from collections.abc import Sequence
from datetime import UTC, date, datetime

from app.composition import Container, build_container
from app.modules.etl.application.ports import EtlIssue, LoadView, NewLoad
from app.modules.etl.domain.contract import EVENTS, PROGRAMS
from app.modules.etl.domain.records import PopulationRecord
from app.modules.etl.infrastructure.table_reader import FileTableReader
from app.modules.identity.application.auth import ProviderSession
from app.modules.identity.domain.actor import Actor, Role
from app.modules.quality.application.overview import FieldIssue, SourceState
from app.modules.territory.application.ports import CatalogItem, Filters, Resources
from app.modules.territory.domain.divipola import DivipolaCatalog, Municipality
from app.modules.territory.domain.gap import Coverage

MUNICIPALITIES = [
    Municipality("05001", "Medellín", "05", "Antioquia"),
    Municipality("05045", "Apartadó", "05", "Antioquia"),
    Municipality("27001", "Quibdó", "27", "Chocó"),
]

ADMIN = Actor("u-admin", "Admin de prueba", Role.ADMINISTRADOR)
ANALYST = Actor("u-analyst", "Analista de prueba", Role.ANALISTA)
DIRECTOR = Actor("u-director", "Directivo de prueba", Role.DIRECTIVO)


class FakeAuth:
    """El token de cada usuario es su identificador; la contraseña de prueba es 'clave'."""

    def sign_in(self, email: str, password: str) -> ProviderSession | None:
        user = email.split("@")[0]
        return ProviderSession(f"u-{user}", f"u-{user}", 3600) if password == "clave" else None

    def user_id_for(self, token: str) -> str | None:
        return token if token.startswith("u-") else None


class FakeUsers:
    def __init__(self) -> None:
        self.accesses: list[tuple[str | None, bool]] = []

    def find_active(self, user_id: str) -> Actor | None:
        return {actor.id: actor for actor in (ADMIN, ANALYST, DIRECTOR)}.get(user_id)

    def record_access(self, user_id: str | None, succeeded: bool) -> None:
        self.accesses.append((user_id, succeeded))


class FakeStore:
    """Hace de repositorio territorial, de carga y de calidad sobre los mismos datos."""

    def __init__(self) -> None:
        self.published: list[NewLoad] = []
        self.views: list[LoadView] = []
        self.population_rows: dict[tuple, PopulationRecord] = {}
        self.offer_rows: dict[tuple, object] = {}

    # ── carga ──
    def publish(self, load: NewLoad) -> LoadView:
        self.published.append(load)
        for record in load.records:
            target = self.population_rows if isinstance(record, PopulationRecord) else self.offer_rows
            target[record.key] = record
        located = round(100 * load.rows_located / load.rows_read, 1) if load.rows_read else 0.0
        view = LoadView(
            len(self.published), load.dataset, load.file_name, datetime.now(UTC), load.status,
            load.rows_read, load.rows_accepted, load.rows_rejected, located,
        )
        self.views.append(view)
        return view

    def list_loads(self, limit: int) -> list[LoadView]:
        return self.views[::-1][:limit]

    def find_load(self, load_id: int) -> LoadView | None:
        return next((view for view in self.views if view.id == load_id), None)

    def issues(self, load_id: int, limit: int) -> list[EtlIssue]:
        return list(self.published[load_id - 1].issues)[:limit]

    # ── territorio ──
    @staticmethod
    def _matches(filters: Filters, municipality: str, year: int, event: str, program: str | None) -> bool:
        return (
            filters.year in (None, year)
            and filters.event in (None, event)
            and filters.municipality in (None, municipality)
            and filters.department in (None, municipality[:2])
            and (program is None or filters.program in (None, program))
        )

    @staticmethod
    def _key(by: Sequence[str], **values) -> tuple:
        return tuple(values[name] for name in by)

    def coverage(self, by: Sequence[str], filters: Filters) -> dict[tuple, Coverage]:
        result: dict[tuple, Coverage] = {}
        for (municipality, year, event), record in self.population_rows.items():
            for program, need in record.needs.items():
                if not self._matches(filters, municipality, year, event, program):
                    continue
                offer = self.offer_rows.get((municipality, year, event, program))
                key = self._key(by, municipality=municipality, year=year, event=event, program=program)
                item = Coverage.of(need, None if offer is None else offer.slots)
                result[key] = result.get(key, Coverage()) + item
        return result

    def population(self, by: Sequence[str], filters: Filters) -> dict[tuple, int]:
        result: dict[tuple, int] = {}
        for (municipality, year, event), record in self.population_rows.items():
            if self._matches(filters, municipality, year, event, None):
                key = self._key(by, municipality=municipality, year=year, event=event)
                result[key] = result.get(key, 0) + record.persons
        return result

    def resources(self, by: Sequence[str], filters: Filters) -> dict[tuple, Resources]:
        result: dict[tuple, Resources] = {}
        for (municipality, year, event, program), offer in self.offer_rows.items():
            if self._matches(filters, municipality, year, event, program):
                key = self._key(by, municipality=municipality, year=year, event=event, program=program)
                total = result.get(key, Resources())
                result[key] = Resources(
                    total.slots + offer.slots, total.assigned + offer.assigned, total.executed + offer.executed
                )
        return result

    def years(self) -> list[int]:
        return sorted({key[1] for key in self.population_rows})

    def cutoff_date(self, filters: Filters) -> date | None:
        dates = [
            record.cutoff for key, record in self.population_rows.items() if self._matches(filters, *key, None)
        ]
        return max(dates, default=None)

    def municipalities(self) -> list[Municipality]:
        return MUNICIPALITIES

    def events(self) -> list[CatalogItem]:
        return [CatalogItem(code, code.title()) for code in EVENTS]

    def programs(self) -> list[CatalogItem]:
        return [CatalogItem(code, code.title()) for code in PROGRAMS]

    def divipola_catalog(self) -> DivipolaCatalog:
        return DivipolaCatalog(MUNICIPALITIES, [("05001", "Medellin DE")])

    # ── calidad ──
    def source_states(self) -> list[SourceState]:
        states = []
        for dataset, code in (("POBLACION_VICTIMA", "CARACTERIZACION"), ("OFERTA_INSTITUCIONAL", "OFERTA")):
            loads = [load for load in self.published if load.dataset == dataset and load.quality]
            if not loads:
                states.append(SourceState(code, code, "Prueba", "Mensual", None, 0, {}, {}, []))
                continue
            last = loads[-1]
            states.append(SourceState(
                code, code, "Prueba", "Mensual", datetime.now(UTC), last.rows_accepted, last.quality,
                loads[-2].quality if len(loads) > 1 else {},
                [FieldIssue(issue.column, issue.rule, 1) for issue in last.issues],
            ))
        return states


def fake_container() -> tuple[Container, FakeStore, FakeUsers]:
    store, users = FakeStore(), FakeUsers()
    container = build_container(
        auth=FakeAuth(), users=users, territory=store, etl=store, quality=store,
        reader=FileTableReader(), database_is_up=lambda: True,
    )
    return container, store, users
