"""Lee CSV y XLSX en memoria: el archivo nunca se escribe en disco."""

import csv
import io
import zipfile
from datetime import date, datetime

from openpyxl import load_workbook

from app.modules.etl.application.ports import Table, UnreadableFile

MAX_ROWS = 200_000
MAX_UNCOMPRESSED_BYTES = 250 * 1024 * 1024


def _cell(value: object) -> str:
    if value is None:
        return ""
    if isinstance(value, datetime):
        return value.date().isoformat()
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    return str(value)


def _from_csv(content: bytes) -> list[list[str]]:
    text = content.decode("utf-8-sig")
    if "\x00" in text:
        raise UnreadableFile
    first_line = text.split("\n", 1)[0]
    # Excel en configuración regional colombiana exporta con punto y coma.
    delimiter = ";" if first_line.count(";") > first_line.count(",") else ","
    rows = []
    for row in csv.reader(io.StringIO(text), delimiter=delimiter, strict=True):
        rows.append(row)
        if len(rows) > MAX_ROWS + 1:
            raise UnreadableFile
    return rows


def _from_xlsx(content: bytes) -> list[list[str]]:
    with zipfile.ZipFile(io.BytesIO(content)) as archive:
        if sum(item.file_size for item in archive.infolist()) > MAX_UNCOMPRESSED_BYTES:
            raise UnreadableFile
    workbook = load_workbook(io.BytesIO(content), read_only=True, data_only=True)
    rows = []
    for values in workbook.active.iter_rows(values_only=True):
        cells = [_cell(value) for value in values]
        while cells and not cells[-1]:
            cells.pop()
        rows.append(cells)
        if len(rows) > MAX_ROWS + 1:
            raise UnreadableFile
    return rows


class FileTableReader:
    def read(self, file_name: str, content: bytes) -> Table:
        try:
            rows = _from_xlsx(content) if file_name.lower().endswith(".xlsx") else _from_csv(content)
        except UnreadableFile:
            raise
        except Exception as error:  # cualquier archivo dañado
            raise UnreadableFile from error
        if not rows or not any(rows[0]):
            raise UnreadableFile
        return Table(header=rows[0], rows=rows[1:])
