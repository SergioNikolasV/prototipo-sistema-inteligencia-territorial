import pytest

from app.modules.etl.domain.contract import COLUMNS, DatasetType, inspect_header
from app.modules.etl.domain.records import check_row
from app.modules.territory.domain.gap import Coverage, Level, classify
from tests.fakes import FakeStore

POPULATION = DatasetType.POBLACION_VICTIMA
OFFER = DatasetType.OFERTA_INSTITUCIONAL


def test_gap_is_ratio_of_sums_and_surplus_does_not_hide_shortage():
    total = Coverage.of(100, 40) + Coverage.of(100, 300)
    assert (total.uncovered, total.gap) == (60, 30.0)


def test_need_without_offer_is_no_data_never_zero():
    coverage = Coverage.of(500, None)
    assert coverage.gap is None
    assert coverage.level is Level.SIN_DATO


def test_need_without_offer_does_not_dilute_the_gap():
    assert (Coverage.of(100, 50) + Coverage.of(900, None)).gap == 50.0


@pytest.mark.parametrize(
    ("gap", "level"), [(19.9, Level.BAJA), (20.0, Level.MEDIA), (35.0, Level.MEDIA), (35.1, Level.ALTA)]
)
def test_levels(gap, level):
    assert classify(gap) is level


@pytest.mark.parametrize(
    ("code", "department", "municipality", "expected"),
    [
        ("05001", "", "", ("05001", None, None)),
        ("5001", "", "", ("05001", "CODIGO_COMPLETADO", None)),
        ("", "ANTIOQUIA", "medellin", ("05001", "HOMOLOGADO_POR_NOMBRE", None)),
        ("", "Antioquia", "Medellín D.E.", (None, None, "DIVIPOLA_NO_HOMOLOGADO")),
        ("", "Chocó", "Medellín", (None, None, "DIVIPOLA_NO_HOMOLOGADO")),
        ("99999", "Antioquia", "Medellín", (None, None, "DIVIPOLA_DESCONOCIDO")),
    ],
)
def test_divipola_resolution_does_not_guess(code, department, municipality, expected):
    result = FakeStore().divipola_catalog().resolve(code, department, municipality)
    assert (result.code, result.adjustment, result.error) == expected


def test_header_accepts_accents_and_capitals():
    header = [name.upper().replace("ANIO", "Anio") for name in COLUMNS[POPULATION]]
    assert inspect_header(POPULATION, header).ok


@pytest.mark.parametrize("column", ["Nombre", "Número de cédula", "documento_identidad", "Teléfono"])
def test_header_detects_personal_data(column):
    check = inspect_header(POPULATION, [*COLUMNS[POPULATION], column])
    assert not check.ok
    assert len(check.identifiers) == 1


def test_municipality_name_is_not_personal_data():
    assert inspect_header(POPULATION, [*COLUMNS[POPULATION], "nombre_municipio"]).identifiers == ()


def _population_row(**changes):
    row = {
        "codigo_divipola": "05001", "anio": "2025", "fecha_corte": "2025-12-31",
        "hecho_victimizante": "Desplazamiento forzado", "personas_caracterizadas": "100",
        "necesidad_ayuda_humanitaria": "10", "necesidad_educacion": "20",
        "necesidad_vivienda": "30", "necesidad_reparacion": "40",
    }
    return row | changes


def test_valid_row():
    check = check_row(POPULATION, _population_row())
    assert check.issues == []
    assert check.values["hecho_victimizante"] == "DESPLAZAMIENTO_FORZADO"


@pytest.mark.parametrize(
    ("changes", "issue"),
    [
        ({"anio": "2019"}, ("anio", "ANIO_FUERA_DE_RANGO")),
        ({"fecha_corte": "31/12/2025"}, ("fecha_corte", "FECHA_INVALIDA")),
        ({"personas_caracterizadas": "1.200"}, ("personas_caracterizadas", "ENTERO_INVALIDO")),
        ({"necesidad_vivienda": "-1"}, ("necesidad_vivienda", "ENTERO_INVALIDO")),
        ({"necesidad_vivienda": "101"}, ("necesidad_vivienda", "NECESIDAD_MAYOR_QUE_PERSONAS")),
        ({"necesidad_educacion": " "}, ("necesidad_educacion", "VALOR_VACIO")),
        ({"hecho_victimizante": "otro"}, ("hecho_victimizante", "HECHO_DESCONOCIDO")),
    ],
)
def test_row_rules(changes, issue):
    assert issue in check_row(POPULATION, _population_row(**changes)).issues


def test_executed_cannot_exceed_assigned():
    row = {
        "anio": "2025", "fecha_corte": "2025-12-31", "hecho_victimizante": "HOMICIDIO", "programa": "Educación",
        "cupos_asignados": "1", "recursos_asignados_cop": "100", "recursos_ejecutados_cop": "101",
    }
    assert check_row(OFFER, row).issues == [("recursos_ejecutados_cop", "EJECUTADO_MAYOR_QUE_ASIGNADO")]
