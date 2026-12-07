"""Homologación contra DIVIPOLA. Sin coincidencia única se rechaza: no se adivina."""

from collections.abc import Iterable
from dataclasses import dataclass

from app.shared.kernel.text import normalize_name


@dataclass(frozen=True)
class Municipality:
    code: str
    name: str
    department_code: str
    department_name: str


@dataclass(frozen=True)
class Resolution:
    code: str | None
    adjustment: str | None = None
    error: str | None = None


class DivipolaCatalog:
    def __init__(self, municipalities: Iterable[Municipality], aliases: Iterable[tuple[str, str]] = ()) -> None:
        self._by_code = {item.code: item for item in municipalities}
        self._by_name: dict[tuple[str, str], set[str]] = {}
        for item in self._by_code.values():
            self._index(item.department_name, item.name, item.code)
        for code, alias in aliases:
            if code in self._by_code:
                self._index(self._by_code[code].department_name, alias, code)

    def _index(self, department: str, municipality: str, code: str) -> None:
        key = (normalize_name(department), normalize_name(municipality))
        self._by_name.setdefault(key, set()).add(code)

    def resolve(self, code: str, department: str, municipality: str) -> Resolution:
        if code:
            padded = code.zfill(5)
            if not (code.isdigit() and len(code) <= 5 and padded in self._by_code):
                return Resolution(None, error="DIVIPOLA_DESCONOCIDO")
            # Las hojas de cálculo suelen quitar el cero inicial (05001 -> 5001).
            return Resolution(padded, adjustment="CODIGO_COMPLETADO" if padded != code else None)

        matches = self._by_name.get((normalize_name(department), normalize_name(municipality)), set())
        if len(matches) != 1:
            return Resolution(None, error="DIVIPOLA_NO_HOMOLOGADO")
        return Resolution(next(iter(matches)), adjustment="HOMOLOGADO_POR_NOMBRE")
