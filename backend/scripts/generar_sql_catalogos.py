"""Genera supabase/scripts/01_catalogos.sql desde los CSV, para cargarlo en el editor SQL de Supabase.

    uv run python -m scripts.generar_sql_catalogos
"""

from pathlib import Path

from app.shared.kernel.text import normalize_name
from scripts.cargar_catalogos import read

TARGET = Path(__file__).parents[2] / "supabase" / "scripts" / "01_catalogos.sql"


def quote(value: str) -> str:
    return "'" + value.replace("'", "''") + "'"


def insert(table: str, columns: str, rows: list[tuple[str, ...]], conflict: str) -> str:
    values = ",\n".join("  (" + ", ".join(quote(value) for value in row) + ")" for row in rows)
    return f"insert into {table} ({columns}) values\n{values}\non conflict {conflict};\n"


def main() -> None:
    municipalities = read("divipola.csv")
    departments = sorted({(row["codigo_dpto"], row["departamento"]) for row in municipalities})
    parts = [
        "-- Departamentos, municipios y alias DIVIPOLA. Se puede repetir sin duplicar.\n"
        "-- Generado por backend/scripts/generar_sql_catalogos.py: no editar a mano.\n",
        "begin;\n",
        insert("rni.departamento", "codigo_divipola, nombre", departments,
               "(codigo_divipola) do update set nombre = excluded.nombre"),
        insert("rni.municipio", "codigo_divipola, codigo_dpto, nombre",
               [(row["codigo_municipio"], row["codigo_dpto"], row["municipio"]) for row in municipalities],
               "(codigo_divipola) do update set nombre = excluded.nombre"),
        insert("rni.alias_municipio", "codigo_municipio, alias_normalizado",
               [(row["codigo_municipio"], normalize_name(row["alias"])) for row in read("alias_municipio.csv")],
               "do nothing"),
        "commit;\n",
        "select (select count(*) from rni.departamento) as departamentos,\n"
        "       (select count(*) from rni.municipio) as municipios,\n"
        "       (select count(*) from rni.alias_municipio) as alias;\n",
    ]
    TARGET.parent.mkdir(parents=True, exist_ok=True)
    TARGET.write_text("\n".join(parts), encoding="utf-8", newline="\n")
    print(f"{TARGET.name}: {len(departments)} departamentos y {len(municipalities)} municipios")


if __name__ == "__main__":
    main()
