"""Contrato versionado de los archivos. Lista cerrada de columnas: es la principal defensa
contra datos personales."""

from collections.abc import Sequence
from dataclasses import dataclass
from enum import StrEnum

from app.shared.kernel.text import normalize_name

CONTRACT_VERSION = 1
YEARS = range(2023, 2026)


class DatasetType(StrEnum):
    POBLACION_VICTIMA = "POBLACION_VICTIMA"
    OFERTA_INSTITUCIONAL = "OFERTA_INSTITUCIONAL"


EVENTS = ("DESPLAZAMIENTO_FORZADO", "HOMICIDIO", "DESAPARICION_FORZADA", "CONFINAMIENTO")
PROGRAMS = ("AYUDA_HUMANITARIA", "EDUCACION", "VIVIENDA", "REPARACION")
NEED_COLUMNS = {f"necesidad_{program.lower()}": program for program in PROGRAMS}

_COMMON = ("codigo_divipola", "departamento", "municipio", "anio", "fecha_corte", "hecho_victimizante")
COLUMNS: dict[DatasetType, tuple[str, ...]] = {
    DatasetType.POBLACION_VICTIMA: (*_COMMON, "personas_caracterizadas", *NEED_COLUMNS),
    DatasetType.OFERTA_INSTITUCIONAL: (
        *_COMMON, "programa", "cupos_asignados", "recursos_asignados_cop", "recursos_ejecutados_cop",
    ),
}
# Pueden venir vacías: se usa el código, o bien departamento y municipio.
TERRITORY_COLUMNS = ("codigo_divipola", "departamento", "municipio")

_IDENTIFIERS = {
    "NOMBRE", "NOMBRES", "APELLIDO", "APELLIDOS", "CEDULA", "DOCUMENTO", "IDENTIFICACION", "NUI",
    "NUIP", "DIRECCION", "TELEFONO", "CELULAR", "CORREO", "EMAIL", "NACIMIENTO", "HUELLA",
}


def normalize_header(header: str) -> str:
    return normalize_name(header).lower().replace(" ", "_")


def _is_identifier(column: str) -> bool:
    words = set(column.upper().split("_"))
    return bool(words & _IDENTIFIERS) and not words & {"MUNICIPIO", "DEPARTAMENTO"}


@dataclass(frozen=True)
class HeaderCheck:
    missing: tuple[str, ...]
    unexpected: tuple[str, ...]
    identifiers: tuple[str, ...]

    @property
    def ok(self) -> bool:
        return not (self.missing or self.unexpected)


def inspect_header(dataset: DatasetType, header: Sequence[str]) -> HeaderCheck:
    present = [normalize_header(name) for name in header]
    expected = COLUMNS[dataset]
    repeated = {name for name in present if present.count(name) > 1}
    unexpected = tuple(dict.fromkeys(name for name in present if name not in expected or name in repeated))
    return HeaderCheck(
        missing=tuple(name for name in expected if name not in present),
        unexpected=unexpected,
        identifiers=tuple(name for name in unexpected if _is_identifier(name)),
    )
