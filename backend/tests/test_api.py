"""El flujo del Hito 3 de punta a punta, con la base de datos sustituida por memoria."""

import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from app.modules.etl.domain.contract import COLUMNS, DatasetType
from tests.fakes import fake_container

POPULATION = DatasetType.POBLACION_VICTIMA
OFFER = DatasetType.OFERTA_INSTITUCIONAL


def auth(user: str) -> dict:
    return {"Authorization": f"Bearer u-{user}"}


def csv_file(dataset, *rows: dict, extra: str = "") -> bytes:
    header = [*COLUMNS[dataset], *([extra] if extra else [])]
    lines = [",".join(header)]
    lines += [",".join(str(row.get(column, "")) for column in header) for row in rows]
    return "\n".join(lines).encode("utf-8-sig")


def population_row(**changes) -> dict:
    return {
        "codigo_divipola": "05001", "anio": 2025, "fecha_corte": "2025-12-31",
        "hecho_victimizante": "DESPLAZAMIENTO_FORZADO", "personas_caracterizadas": 1000,
        "necesidad_ayuda_humanitaria": 100, "necesidad_educacion": 100,
        "necesidad_vivienda": 200, "necesidad_reparacion": 100,
    } | changes


def offer_row(**changes) -> dict:
    return {
        "codigo_divipola": "05001", "anio": 2025, "fecha_corte": "2025-12-31",
        "hecho_victimizante": "DESPLAZAMIENTO_FORZADO", "programa": "VIVIENDA", "cupos_asignados": 50,
        "recursos_asignados_cop": 1_000_000, "recursos_ejecutados_cop": 400_000,
    } | changes


@pytest.fixture
def api():
    container, store, users = fake_container()
    client = TestClient(create_app(container))
    client.store, client.users = store, users
    return client


def upload(api, dataset, content: bytes, user: str = "admin", name: str = "datos.csv"):
    return api.post(
        "/api/v1/etl/loads", headers=auth(user),
        data={"dataset": dataset.value}, files={"file": (name, content, "text/csv")},
    )


def test_without_configuration_health_answers_and_the_rest_is_503():
    client = TestClient(create_app(from_environment=False))
    assert client.get("/health").json() == {"status": "ok", "database": "not_configured"}
    assert client.get("/api/v1/indicators").status_code == 503


def test_login(api):
    ok = api.post("/api/v1/auth/login", json={"email": "admin@prueba.test", "password": "clave"})
    assert ok.json()["actor"]["role"] == "ADMINISTRADOR"
    bad = api.post("/api/v1/auth/login", json={"email": "admin@prueba.test", "password": "otra"})
    assert bad.status_code == 401
    unknown = api.post("/api/v1/auth/login", json={"email": "ajeno@prueba.test", "password": "clave"})
    assert unknown.status_code == 403
    assert api.users.accesses == [("u-admin", True), (None, False)]


@pytest.mark.parametrize("path", ["/auth/me", "/catalogs", "/indicators", "/quality", "/etl/loads"])
def test_protected_routes_require_token(api, path):
    assert api.get(f"/api/v1{path}").status_code == 401


def test_only_the_administrator_uploads(api):
    content = csv_file(POPULATION, population_row())
    assert upload(api, POPULATION, content, user="analyst").status_code == 403
    assert upload(api, POPULATION, content, user="director").status_code == 403
    assert api.store.published == []
    assert api.get("/api/v1/etl/loads", headers=auth("analyst")).status_code == 200
    assert api.get("/api/v1/etl/loads", headers=auth("director")).status_code == 403


def test_upload_to_indicator(api):
    assert upload(api, POPULATION, csv_file(POPULATION, population_row())).json()["load"]["status"] == "EXITOSO"
    before = api.get("/api/v1/indicators", headers=auth("director")).json()
    assert before["summary"]["gap"] is None  # sin oferta no hay brecha que mostrar
    assert before["summary"]["level"] == "SIN_DATO"

    assert upload(api, OFFER, csv_file(OFFER, offer_row())).json()["load"]["status"] == "EXITOSO"
    after = api.get("/api/v1/indicators", headers=auth("director")).json()
    medellin = next(item for item in after["municipalities"] if item["code"] == "05001")
    assert (medellin["persons"], medellin["uncovered"], medellin["gap"], medellin["level"]) == (1000, 150, 75.0, "ALTA")
    quibdo = next(item for item in after["municipalities"] if item["code"] == "27001")
    assert (quibdo["gap"], quibdo["level"]) == (None, "SIN_DATO")
    assert after["year"] == 2025

    profile = api.get("/api/v1/municipalities/05001/profile", headers=auth("analyst")).json()
    assert profile["name"] == "Medellín"
    assert profile["summary"]["gap"] == 75.0
    assert profile["department"]["gap"] == 75.0
    assert profile["nation"]["name"] == "Colombia"
    assert len(profile["by_program"]) == 4
    assert api.get("/api/v1/municipalities/99999/profile", headers=auth("analyst")).status_code == 404


def test_bad_rows_are_discarded_and_reported_without_their_value(api):
    content = csv_file(
        POPULATION,
        population_row(),
        population_row(codigo_divipola="5045"),
        population_row(codigo_divipola="27001", personas_caracterizadas="muchas"),
        population_row(),
    )
    body = upload(api, POPULATION, content).json()["load"]
    assert body["status"] == "AJUSTADO"
    assert (body["rows_read"], body["rows_accepted"], body["rows_rejected"]) == (4, 2, 2)
    issues = api.get(f"/api/v1/etl/loads/{body['id']}/exceptions", headers=auth("analyst")).json()
    assert {(issue["row"], issue["rule"]) for issue in issues} == {
        (3, "CODIGO_COMPLETADO"), (4, "ENTERO_INVALIDO"), (5, "CLAVE_DUPLICADA"),
    }
    assert "muchas" not in str(issues)


def test_file_with_personal_data_is_rejected_whole(api):
    content = csv_file(POPULATION, population_row(cedula="000000"), extra="cedula")
    body = upload(api, POPULATION, content).json()
    assert body["load"]["status"] == "FALLA"
    assert body["unexpected_columns"] == ["cedula"]
    stored = api.store.published[0]
    assert stored.records == [] and stored.identifier_columns == 1
    assert [issue.rule for issue in stored.issues] == ["DATOS_PERSONALES"]
    assert "cedula" not in repr(stored) and "000000" not in repr(stored)


def test_missing_column_fails(api):
    body = upload(api, POPULATION, b"codigo_divipola,anio\n05001,2025").json()
    assert body["load"]["status"] == "FALLA"
    assert "personas_caracterizadas" in body["missing_columns"]


@pytest.mark.parametrize(("name", "content"), [("datos.pdf", b"x"), ("datos.csv", b"")])
def test_rejected_before_processing(api, name, content):
    assert upload(api, POPULATION, content, name=name).status_code == 422
    assert api.store.published == []


def test_corrupt_file_is_recorded_as_failure(api):
    body = upload(api, POPULATION, b"esto no es un excel", name="datos.xlsx").json()
    assert body["load"]["status"] == "FALLA"


def test_quality(api):
    empty = api.get("/api/v1/quality", headers=auth("director")).json()
    assert empty["index"] is None
    upload(api, POPULATION, csv_file(POPULATION, population_row()))
    quality = api.get("/api/v1/quality", headers=auth("director")).json()
    assert quality["index"] == 100.0
    assert quality["sources"][1]["index"] is None


def test_catalogs(api):
    body = api.get("/api/v1/catalogs", headers=auth("director")).json()
    assert [item["name"] for item in body["departments"]] == ["Antioquia", "Chocó"]
    assert len(body["programs"]) == 4


def test_invalid_filters_are_rejected(api):
    response = api.get("/api/v1/indicators", params={"department": "05'; drop"}, headers=auth("admin"))
    assert response.status_code == 422
