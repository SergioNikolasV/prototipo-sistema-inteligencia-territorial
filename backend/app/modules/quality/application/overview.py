"""Calidad por fuente a partir de su última carga publicada."""

from dataclasses import dataclass
from datetime import datetime
from typing import Protocol

from app.modules.identity import Actor
from app.modules.quality.domain.index import MINIMUM_THRESHOLD, Dimension, global_index
from app.shared.kernel.result import Ok, Result


@dataclass(frozen=True)
class FieldIssue:
    column: str | None
    rule: str
    rows: int


@dataclass(frozen=True)
class SourceState:
    code: str
    name: str
    origin: str
    periodicity: str
    updated_at: datetime | None
    records: int
    scores: dict[Dimension, float]
    previous_scores: dict[Dimension, float]
    field_issues: list[FieldIssue]


@dataclass(frozen=True)
class SourceQuality:
    code: str
    name: str
    origin: str
    periodicity: str
    updated_at: datetime | None
    records: int
    index: float | None
    scores: dict[Dimension, float]
    field_issues: list[FieldIssue]


@dataclass(frozen=True)
class QualityOverview:
    index: float | None
    change: float | None  # frente a la carga anterior, en puntos
    threshold: float
    scores: dict[Dimension, float]
    sources: list[SourceQuality]


class QualityRepository(Protocol):
    def source_states(self) -> list[SourceState]: ...


def _weighted(pairs: list[tuple[dict[Dimension, float], int]]) -> dict[Dimension, float]:
    """Promedio por dimensión, ponderado por registros."""
    total = sum(weight for _, weight in pairs)
    if not total:
        return {}
    return {
        dimension: round(sum(scores[dimension] * weight for scores, weight in pairs) / total, 2)
        for dimension in Dimension
    }


class GetQualityOverview:
    def __init__(self, repository: QualityRepository) -> None:
        self._repository = repository

    def __call__(self, actor: Actor) -> Result[QualityOverview]:
        states = self._repository.source_states()
        scored = [state for state in states if state.scores and state.records]
        scores = _weighted([(state.scores, state.records) for state in scored])
        previous = _weighted(
            [(state.previous_scores, state.records) for state in scored if state.previous_scores]
        )
        index = global_index(scores) if scores else None
        return Ok(
            QualityOverview(
                index=index,
                change=round(index - global_index(previous), 1) if scores and previous else None,
                threshold=MINIMUM_THRESHOLD,
                scores=scores,
                sources=[
                    SourceQuality(
                        state.code, state.name, state.origin, state.periodicity, state.updated_at,
                        state.records, global_index(state.scores) if state.scores else None,
                        state.scores, state.field_issues,
                    )
                    for state in states
                ],
            )
        )
