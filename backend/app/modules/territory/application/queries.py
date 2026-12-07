"""Consultas del visor y de la ficha municipal. Todos los roles pueden consultarlas."""

from dataclasses import dataclass, replace
from datetime import date

from app.modules.identity import Actor
from app.modules.territory.application.ports import (
    CatalogItem, CatalogRepository, Filters, IndicatorRepository, Resources,
)
from app.modules.territory.domain.divipola import Municipality
from app.modules.territory.domain.gap import Coverage, Level
from app.shared.kernel.result import Err, Ok, Result


@dataclass(frozen=True)
class Indicator:
    code: str  # DIVIPOLA, código de programa, de hecho o año
    name: str
    persons: int | None
    need: int
    slots: int
    uncovered: int
    gap: float | None
    level: Level
    assigned: int
    executed: int


def _indicator(code, name: str, coverage: Coverage, resources: Resources, persons: int | None) -> Indicator:
    return Indicator(
        str(code), name, persons, coverage.need, coverage.slots, coverage.uncovered,
        coverage.gap, coverage.level, resources.assigned, resources.executed,
    )


@dataclass(frozen=True)
class Catalogs:
    departments: list[CatalogItem]
    municipalities: list[Municipality]
    years: list[int]
    events: list[CatalogItem]
    programs: list[CatalogItem]


@dataclass(frozen=True)
class Dashboard:
    year: int | None
    cutoff: date | None
    municipalities: list[Indicator]  # para colorear el mapa
    departments: list[Indicator]
    summary: Indicator  # territorio seleccionado, o la nación
    by_program: list[Indicator]
    trend: list[Indicator]  # por año


@dataclass(frozen=True)
class MunicipalityProfile:
    code: str
    name: str
    department_code: str
    department_name: str
    year: int | None
    cutoff: date | None
    summary: Indicator
    by_program: list[Indicator]
    by_event: list[Indicator]
    trend: list[Indicator]
    department: Indicator
    nation: Indicator


def _sum_resources(items) -> Resources:
    items = list(items)
    return Resources(
        sum(item.slots for item in items),
        sum(item.assigned for item in items),
        sum(item.executed for item in items),
    )


class _Reader:
    """Lo común a las dos consultas."""

    def __init__(self, indicators: IndicatorRepository, catalog: CatalogRepository) -> None:
        self._indicators = indicators
        self._catalog = catalog

    def _with_year(self, filters: Filters) -> Filters:
        if filters.year is not None:
            return filters
        years = self._indicators.years()
        return replace(filters, year=max(years) if years else None)

    def _total(self, name: str, filters: Filters, code: str = "") -> Indicator:
        return _indicator(
            code, name,
            self._indicators.coverage((), filters).get((), Coverage()),
            self._indicators.resources((), filters).get((), Resources()),
            self._indicators.population((), filters).get((), 0),
        )

    def _breakdown(self, dimension: str, names: dict, filters: Filters) -> list[Indicator]:
        coverage = self._indicators.coverage((dimension,), filters)
        resources = self._indicators.resources((dimension,), filters)
        # Las personas no se reparten por programa.
        persons = {} if dimension == "program" else self._indicators.population((dimension,), filters)
        return [
            _indicator(
                code, names.get(code, str(code)),
                coverage.get((code,), Coverage()), resources.get((code,), Resources()), persons.get((code,)),
            )
            for code in names
        ]

    def _trend(self, filters: Filters) -> list[Indicator]:
        all_years = replace(filters, year=None)
        years = sorted(self._indicators.years())
        return self._breakdown("year", {year: str(year) for year in years}, all_years)


class GetCatalogs(_Reader):
    def __call__(self, actor: Actor) -> Result[Catalogs]:
        municipalities = self._catalog.municipalities()
        departments = {item.department_code: item.department_name for item in municipalities}
        return Ok(
            Catalogs(
                [CatalogItem(code, name) for code, name in sorted(departments.items(), key=lambda pair: pair[1])],
                municipalities,
                sorted(self._indicators.years(), reverse=True),
                self._catalog.events(),
                self._catalog.programs(),
            )
        )


class GetDashboard(_Reader):
    def __call__(self, actor: Actor, filters: Filters) -> Result[Dashboard]:
        filters = self._with_year(filters)
        # El mapa muestra todo el país; departamento y municipio solo acotan el resumen.
        national = replace(filters, department=None, municipality=None)
        coverage = self._indicators.coverage(("municipality",), national)
        resources = self._indicators.resources(("municipality",), national)
        persons = self._indicators.population(("municipality",), national)

        places = self._catalog.municipalities()
        municipalities: list[Indicator] = []
        grouped: dict[str, list[tuple]] = {}
        names: dict[str, str] = {}
        for place in places:
            key = (place.code,)
            names[place.department_code] = place.department_name
            item = (coverage.get(key, Coverage()), resources.get(key, Resources()), persons.get(key))
            grouped.setdefault(place.department_code, []).append(item)
            municipalities.append(_indicator(place.code, place.name, *item))

        departments = [
            _indicator(
                code, names[code],
                sum((item[0] for item in items), Coverage()),
                _sum_resources(item[1] for item in items),
                sum(item[2] or 0 for item in items),
            )
            for code, items in grouped.items()
        ]

        programs = {item.code: item.name for item in self._catalog.programs()}
        if filters.program:
            programs = {code: name for code, name in programs.items() if code == filters.program}

        return Ok(
            Dashboard(
                year=filters.year,
                cutoff=self._indicators.cutoff_date(filters),
                municipalities=municipalities,
                departments=departments,
                summary=self._total("Selección", filters),
                by_program=self._breakdown("program", programs, filters),
                trend=self._trend(filters),
            )
        )


class GetMunicipalityProfile(_Reader):
    def __call__(self, actor: Actor, code: str, year: int | None = None) -> Result[MunicipalityProfile]:
        place = next((item for item in self._catalog.municipalities() if item.code == code), None)
        if place is None:
            return Err("not_found")
        filters = self._with_year(Filters(year=year, municipality=code))
        programs = {item.code: item.name for item in self._catalog.programs()}
        events = {item.code: item.name for item in self._catalog.events()}
        return Ok(
            MunicipalityProfile(
                code=place.code,
                name=place.name,
                department_code=place.department_code,
                department_name=place.department_name,
                year=filters.year,
                cutoff=self._indicators.cutoff_date(filters),
                summary=self._total(place.name, filters, place.code),
                by_program=self._breakdown("program", programs, filters),
                by_event=self._breakdown("event", events, filters),
                trend=self._trend(filters),
                department=self._total(
                    place.department_name,
                    Filters(year=filters.year, department=place.department_code),
                    place.department_code,
                ),
                nation=self._total("Colombia", Filters(year=filters.year)),
            )
        )
