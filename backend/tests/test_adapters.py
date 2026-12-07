import io
from datetime import date

import httpx
import pytest
from openpyxl import Workbook

from app.modules.etl.application.ports import UnreadableFile
from app.modules.etl.infrastructure.table_reader import FileTableReader
from app.modules.identity.infrastructure.supabase_auth import SupabaseAuth


def test_csv_with_semicolon_and_bom():
    table = FileTableReader().read("a.csv", "anio;municipio\r\n2025;Quibdó\r\n".encode("utf-8-sig"))
    assert (table.header, table.rows) == (["anio", "municipio"], [["2025", "Quibdó"]])


def test_xlsx_numbers_and_dates_become_text():
    workbook = Workbook()
    workbook.active.append(["anio", "fecha_corte"])
    workbook.active.append([2025.0, date(2025, 12, 31)])
    buffer = io.BytesIO()
    workbook.save(buffer)
    assert FileTableReader().read("a.xlsx", buffer.getvalue()).rows == [["2025", "2025-12-31"]]


@pytest.mark.parametrize(("name", "content"), [("a.csv", b"\xff\xfe\x00\x00"), ("a.xlsx", b"no"), ("a.csv", b"\n")])
def test_unreadable_files(name, content):
    with pytest.raises(UnreadableFile):
        FileTableReader().read(name, content)


def _supabase(handler) -> SupabaseAuth:
    client = httpx.Client(transport=httpx.MockTransport(handler))
    return SupabaseAuth("https://proyecto.test/", "clave-publica", client)


def test_supabase_sign_in():
    def handler(request: httpx.Request) -> httpx.Response:
        assert str(request.url) == "https://proyecto.test/auth/v1/token?grant_type=password"
        assert request.headers["apikey"] == "clave-publica"
        return httpx.Response(200, json={"access_token": "t", "expires_in": 3600, "user": {"id": "u1"}})

    session = _supabase(handler).sign_in("a@prueba.test", "x")
    assert (session.user_id, session.access_token) == ("u1", "t")


def test_supabase_wrong_password():
    assert _supabase(lambda request: httpx.Response(400, json={})).sign_in("a@prueba.test", "x") is None


def test_supabase_token_is_cached_and_invalid_token_rejected():
    calls = []

    def handler(request: httpx.Request) -> httpx.Response:
        calls.append(request.headers["authorization"])
        if request.headers["authorization"] == "Bearer bueno":
            return httpx.Response(200, json={"id": "u1"})
        return httpx.Response(403, json={})

    auth = _supabase(handler)
    assert auth.user_id_for("bueno") == "u1"
    assert auth.user_id_for("bueno") == "u1"
    assert auth.user_id_for("malo") is None
    assert len(calls) == 2
