"""Carga departamentos, municipios y alias DIVIPOLA. Se puede repetir sin duplicar.

    uv run python -m scripts.cargar_catalogos
"""

import csv
from pathlib import Path

from sqlalchemy import text

from app.shared.kernel.text import normalize_name
from scripts._base import engine_from_environment

DATA = Path(__file__).parents[1] / "data"


def read(file: str) -> list[dict]:
    with (DATA / file).open(encoding="utf-8", newline="") as source:
        return list(csv.DictReader(source))


def main() -> None:
    municipalities = read("divipola.csv")
    departments = {row["codigo_dpto"]: row["departamento"] for row in municipalities}
    aliases = [
        {"codigo_municipio": row["codigo_municipio"], "alias": normalize_name(row["alias"])}
        for row in read("alias_municipio.csv")
    ]
    with engine_from_environment().begin() as connection:
        connection.execute(
            text(
                "insert into rni.departamento (codigo_divipola, nombre) values (:code, :name) "
                "on conflict (codigo_divipola) do update set nombre = excluded.nombre"
            ),
            [{"code": code, "name": name} for code, name in departments.items()],
        )
        connection.execute(
            text(
                "insert into rni.municipio (codigo_divipola, codigo_dpto, nombre) "
                "values (:codigo_municipio, :codigo_dpto, :municipio) "
                "on conflict (codigo_divipola) do update set nombre = excluded.nombre"
            ),
            municipalities,
        )
        connection.execute(
            text(
                "insert into rni.alias_municipio (codigo_municipio, alias_normalizado) "
                "values (:codigo_municipio, :alias) on conflict do nothing"
            ),
            aliases,
        )
    print(f"{len(departments)} departamentos, {len(municipalities)} municipios y {len(aliases)} alias cargados.")


if __name__ == "__main__":
    main()
