"""Caso de uso: validar un archivo, descartar lo que no cumple y publicar el resto."""

import hashlib
from dataclasses import dataclass

from app.modules.etl.application.ports import (
    DivipolaSource, EtlIssue, EtlRepository, LoadView, NewLoad, Table, TableReader, UnreadableFile,
)
from app.modules.etl.domain.contract import (
    CONTRACT_VERSION, TERRITORY_COLUMNS, DatasetType, inspect_header, normalize_header,
)
from app.modules.etl.domain.records import Record, build_record, check_row
from app.modules.identity import Actor, can_upload
from app.modules.quality import Dimension, percentage
from app.modules.territory import DivipolaCatalog
from app.shared.kernel.result import Err, Ok, Result

MAX_BYTES = 50 * 1024 * 1024
MAX_STORED_ISSUES = 5000


@dataclass(frozen=True)
class LoadSummary:
    load: LoadView
    missing_columns: tuple[str, ...] = ()
    unexpected_columns: tuple[str, ...] = ()  # se informan al momento; no se guardan


@dataclass
class _Processed:
    records: list[Record]
    issues: list[EtlIssue]
    read: int = 0
    rejected: int = 0
    adjusted: int = 0
    located: int = 0
    expected_cells: int = 0
    filled_cells: int = 0
    valid_cells: int = 0


class ProcessFile:
    def __init__(self, reader: TableReader, repository: EtlRepository, divipola: DivipolaSource) -> None:
        self._reader = reader
        self._repository = repository
        self._divipola = divipola

    def __call__(self, actor: Actor, dataset: DatasetType, file_name: str, content: bytes) -> Result[LoadSummary]:
        if not can_upload(actor):
            return Err("forbidden")
        if not file_name.lower().endswith((".csv", ".xlsx")):
            return Err("invalid_extension")
        if not content:
            return Err("empty_file")
        if len(content) > MAX_BYTES:
            return Err("file_too_large")

        base = {
            "user_id": actor.id,
            "dataset": dataset,
            "file_name": file_name,
            "file_hash": hashlib.sha256(content).hexdigest(),
            "contract_version": CONTRACT_VERSION,
        }
        try:
            table = self._reader.read(file_name, content)
        except UnreadableFile:
            return Ok(LoadSummary(self._fail(base, [EtlIssue(None, None, "ARCHIVO_ILEGIBLE", "RECHAZO")])))

        header = inspect_header(dataset, table.header)
        if not header.ok:
            issues = [EtlIssue(None, column, "COLUMNA_FALTANTE", "RECHAZO") for column in header.missing]
            if header.identifiers:
                issues.append(EtlIssue(None, None, "DATOS_PERSONALES", "RECHAZO"))
            elif header.unexpected:
                issues.append(EtlIssue(None, None, "COLUMNA_NO_PERMITIDA", "RECHAZO"))
            load = self._fail(base, issues, identifier_columns=len(header.identifiers))
            return Ok(LoadSummary(load, header.missing, header.unexpected))

        data = self._process_rows(dataset, table, self._divipola.divipola_catalog())
        accepted = len(data.records)
        if accepted == 0:
            status = "FALLA"
        else:
            status = "AJUSTADO" if data.rejected or data.adjusted else "EXITOSO"
        quality = {
            Dimension.COMPLETITUD: percentage(data.filled_cells, data.expected_cells),
            Dimension.CONSISTENCIA: percentage(data.located, data.read),
            Dimension.VALIDEZ: percentage(data.valid_cells, data.filled_cells),
        }
        load = self._repository.publish(
            NewLoad(
                **base, status=status, rows_read=data.read, rows_accepted=accepted,
                rows_rejected=data.rejected, rows_located=data.located,
                issues=data.issues[:MAX_STORED_ISSUES], records=data.records, quality=quality,
            )
        )
        return Ok(LoadSummary(load))

    def _fail(self, base: dict, issues: list[EtlIssue], identifier_columns: int = 0) -> LoadView:
        return self._repository.publish(
            NewLoad(
                **base, status="FALLA", rows_read=0, rows_accepted=0, rows_rejected=0, rows_located=0,
                issues=issues, records=[], quality={}, identifier_columns=identifier_columns,
            )
        )

    def _process_rows(self, dataset: DatasetType, table: Table, catalog: DivipolaCatalog) -> _Processed:
        header = [normalize_header(name) for name in table.header]
        data = _Processed(records=[], issues=[])
        seen: set[tuple] = set()
        # La fila 1 es el encabezado: la numeración coincide con la hoja de cálculo.
        for number, cells in enumerate(table.rows, start=2):
            if not any(cell.strip() for cell in cells):
                continue
            data.read += 1
            row = dict(zip(header, cells))
            check = check_row(dataset, row)
            data.expected_cells += check.expected_cells
            data.filled_cells += check.filled_cells
            data.valid_cells += check.valid_cells

            code, department, municipality = (row.get(column, "").strip() for column in TERRITORY_COLUMNS)
            place = catalog.resolve(code, department, municipality)
            problems = list(check.issues)
            if place.code is None:
                problems.append(("codigo_divipola", place.error))
            else:
                data.located += 1
            if len(cells) > len(header):
                problems.append((None, "COLUMNAS_DE_MAS"))

            if not problems:
                record = build_record(dataset, place.code, check.values)
                if record.key in seen:
                    problems.append((None, "CLAVE_DUPLICADA"))
                else:
                    seen.add(record.key)
                    data.records.append(record)
            if problems:
                data.rejected += 1
                data.issues.extend(EtlIssue(number, column, rule, "RECHAZO") for column, rule in problems)
            elif place.adjustment:
                data.adjusted += 1
                data.issues.append(EtlIssue(number, "codigo_divipola", place.adjustment, "AJUSTE"))
        return data
