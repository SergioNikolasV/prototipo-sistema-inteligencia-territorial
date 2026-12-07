from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date
from typing import Protocol

from app.modules.territory.domain.divipola import Municipality
from app.modules.territory.domain.gap import Coverage

# Dimensiones por las que se puede agrupar.
type Dimension = str  # "municipality" | "year" | "event" | "program"
type Key = tuple


@dataclass(frozen=True)
class Filters:
    year: int | None = None
    event: str | None = None
    program: str | None = None
    department: str | None = None
    municipality: str | None = None


@dataclass(frozen=True)
class Resources:
    slots: int = 0
    assigned: int = 0
    executed: int = 0


@dataclass(frozen=True)
class CatalogItem:
    code: str
    name: str


class IndicatorRepository(Protocol):
    """Agrega en la fuente; devuelve {llave del grupo: valor}. Sin agrupar, la llave es ()."""

    def coverage(self, by: Sequence[Dimension], filters: Filters) -> dict[Key, Coverage]: ...

    def population(self, by: Sequence[Dimension], filters: Filters) -> dict[Key, int]:
        """El filtro de programa no aplica: las personas no se reparten por programa."""
        ...

    def resources(self, by: Sequence[Dimension], filters: Filters) -> dict[Key, Resources]: ...

    def years(self) -> list[int]: ...

    def cutoff_date(self, filters: Filters) -> date | None: ...


class CatalogRepository(Protocol):
    def municipalities(self) -> list[Municipality]: ...

    def events(self) -> list[CatalogItem]: ...

    def programs(self) -> list[CatalogItem]: ...
