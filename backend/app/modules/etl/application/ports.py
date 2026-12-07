from collections.abc import Sequence
from dataclasses import dataclass
from datetime import datetime
from typing import Protocol

from app.modules.etl.domain.contract import DatasetType
from app.modules.etl.domain.records import Record
from app.modules.quality import Dimension
from app.modules.territory import DivipolaCatalog


class UnreadableFile(Exception):
    pass


@dataclass(frozen=True)
class Table:
    header: list[str]
    rows: list[list[str]]


@dataclass(frozen=True)
class EtlIssue:
    row: int | None  # nulo: afecta a todo el archivo
    column: str | None
    rule: str
    severity: str  # RECHAZO | AJUSTE


@dataclass(frozen=True)
class NewLoad:
    """Todo lo que deja una carga. Se publica en una sola transacción."""

    user_id: str
    dataset: DatasetType
    file_name: str
    file_hash: str
    contract_version: int
    status: str
    rows_read: int
    rows_accepted: int
    rows_rejected: int
    rows_located: int
    issues: Sequence[EtlIssue]
    records: Sequence[Record]
    quality: dict[Dimension, float]
    identifier_columns: int = 0


@dataclass(frozen=True)
class LoadView:
    id: int
    dataset: DatasetType
    file_name: str
    created_at: datetime
    status: str
    rows_read: int
    rows_accepted: int
    rows_rejected: int
    divipola_percentage: float


class TableReader(Protocol):
    def read(self, file_name: str, content: bytes) -> Table: ...


class DivipolaSource(Protocol):
    def divipola_catalog(self) -> DivipolaCatalog: ...


class EtlRepository(Protocol):
    def publish(self, load: NewLoad) -> LoadView: ...

    def list_loads(self, limit: int) -> list[LoadView]: ...

    def find_load(self, load_id: int) -> LoadView | None: ...

    def issues(self, load_id: int, limit: int) -> list[EtlIssue]: ...
