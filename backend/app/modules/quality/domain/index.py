"""Índice de calidad: completitud 40 %, consistencia DIVIPOLA 35 %, validez 25 %."""

from enum import StrEnum


class Dimension(StrEnum):
    COMPLETITUD = "COMPLETITUD"
    CONSISTENCIA = "CONSISTENCIA"
    VALIDEZ = "VALIDEZ"


WEIGHTS = {Dimension.COMPLETITUD: 0.40, Dimension.CONSISTENCIA: 0.35, Dimension.VALIDEZ: 0.25}
MINIMUM_THRESHOLD = 70.0


def percentage(part: int, whole: int) -> float:
    return round(100 * part / whole, 2) if whole else 0.0


def global_index(scores: dict[Dimension, float]) -> float:
    return round(sum(scores[dimension] * weight for dimension, weight in WEIGHTS.items()), 1)
