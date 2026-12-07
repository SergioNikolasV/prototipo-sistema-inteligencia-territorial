"""Validación de una fila. Devuelve el registro tipado o las reglas incumplidas (nunca el valor)."""

from collections.abc import Mapping
from dataclasses import dataclass, field
from datetime import date

from app.modules.etl.domain.contract import (
    COLUMNS, EVENTS, NEED_COLUMNS, PROGRAMS, TERRITORY_COLUMNS, YEARS, DatasetType,
)
from app.shared.kernel.text import normalize_name

MAX_INTEGER = 2_000_000_000
MAX_MONEY = 10**15


@dataclass(frozen=True)
class PopulationRecord:
    municipality: str
    year: int
    event: str
    cutoff: date
    persons: int
    needs: dict[str, int]

    @property
    def key(self) -> tuple:
        return (self.municipality, self.year, self.event)


@dataclass(frozen=True)
class OfferRecord:
    municipality: str
    year: int
    event: str
    cutoff: date
    program: str
    slots: int
    assigned: int
    executed: int

    @property
    def key(self) -> tuple:
        return (self.municipality, self.year, self.event, self.program)


type Record = PopulationRecord | OfferRecord


@dataclass
class RowCheck:
    """Resultado de revisar una fila, sin contar el territorio."""

    issues: list[tuple[str, str]] = field(default_factory=list)  # (columna, regla)
    values: dict[str, object] = field(default_factory=dict)
    expected_cells: int = 0
    filled_cells: int = 0
    valid_cells: int = 0


def _integer(text: str, maximum: int = MAX_INTEGER) -> int | None:
    # "1.200" es ambiguo (¿mil doscientos o uno coma dos?): se rechaza.
    return int(text) if text.isascii() and text.isdigit() and int(text) <= maximum else None


def _code(text: str, catalog: tuple[str, ...]) -> str | None:
    code = normalize_name(text).replace(" ", "_")
    return code if code in catalog else None


def _parse(column: str, text: str) -> tuple[object | None, str]:
    if column == "anio":
        year = _integer(text)
        return (year if year in YEARS else None), "ANIO_FUERA_DE_RANGO"
    if column == "fecha_corte":
        try:
            return date.fromisoformat(text), "FECHA_INVALIDA"
        except ValueError:
            return None, "FECHA_INVALIDA"
    if column == "hecho_victimizante":
        return _code(text, EVENTS), "HECHO_DESCONOCIDO"
    if column == "programa":
        return _code(text, PROGRAMS), "PROGRAMA_DESCONOCIDO"
    maximum = MAX_MONEY if column.startswith("recursos_") else MAX_INTEGER
    return _integer(text, maximum), "ENTERO_INVALIDO"


def check_row(dataset: DatasetType, row: Mapping[str, str]) -> RowCheck:
    check = RowCheck()
    for column in COLUMNS[dataset]:
        if column in TERRITORY_COLUMNS:
            continue
        check.expected_cells += 1
        text = row.get(column, "").strip()
        if not text:
            check.issues.append((column, "VALOR_VACIO"))
            continue
        check.filled_cells += 1
        value, rule = _parse(column, text)
        if value is None:
            check.issues.append((column, rule))
        else:
            check.valid_cells += 1
            check.values[column] = value

    values = check.values
    if dataset is DatasetType.POBLACION_VICTIMA and "personas_caracterizadas" in values:
        for column in NEED_COLUMNS:
            if values.get(column, 0) > values["personas_caracterizadas"]:
                check.issues.append((column, "NECESIDAD_MAYOR_QUE_PERSONAS"))
    if values.get("recursos_ejecutados_cop", 0) > values.get("recursos_asignados_cop", MAX_MONEY):
        check.issues.append(("recursos_ejecutados_cop", "EJECUTADO_MAYOR_QUE_ASIGNADO"))
    return check


def build_record(dataset: DatasetType, municipality: str, values: Mapping) -> Record:
    """Solo para filas sin incidencias."""
    common = (municipality, values["anio"], values["hecho_victimizante"], values["fecha_corte"])
    if dataset is DatasetType.POBLACION_VICTIMA:
        needs = {program: values[column] for column, program in NEED_COLUMNS.items()}
        return PopulationRecord(*common, values["personas_caracterizadas"], needs)
    return OfferRecord(
        *common, values["programa"], values["cupos_asignados"],
        values["recursos_asignados_cop"], values["recursos_ejecutados_cop"],
    )
