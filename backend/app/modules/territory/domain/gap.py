"""Brecha entre necesidad y cupos.

Se calcula como razón de sumas: lo que sobra en un programa no oculta lo que falta en otro,
y una necesidad sin oferta informada es «sin dato», nunca 0 %.
"""

from dataclasses import dataclass
from enum import StrEnum


class Level(StrEnum):
    ALTA = "ALTA"
    MEDIA = "MEDIA"
    BAJA = "BAJA"
    SIN_DATO = "SIN_DATO"


# Umbrales pendientes de confirmación institucional (decisión D04).
MEDIUM_FROM = 20.0
HIGH_ABOVE = 35.0


def classify(gap: float | None) -> Level:
    if gap is None:
        return Level.SIN_DATO
    if gap > HIGH_ABOVE:
        return Level.ALTA
    return Level.MEDIA if gap >= MEDIUM_FROM else Level.BAJA


@dataclass(frozen=True)
class Coverage:
    need: int = 0
    comparable_need: int = 0  # necesidad que tiene oferta informada
    slots: int = 0
    uncovered: int = 0

    @staticmethod
    def of(need: int, slots: int | None) -> "Coverage":
        if slots is None:
            return Coverage(need=need)
        return Coverage(need, need, slots, max(need - slots, 0))

    def __add__(self, other: "Coverage") -> "Coverage":
        return Coverage(
            self.need + other.need,
            self.comparable_need + other.comparable_need,
            self.slots + other.slots,
            self.uncovered + other.uncovered,
        )

    @property
    def gap(self) -> float | None:
        if self.comparable_need == 0:
            return None
        return round(100 * self.uncovered / self.comparable_need, 1)

    @property
    def level(self) -> Level:
        return classify(self.gap)
