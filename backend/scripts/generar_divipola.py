"""Genera data/divipola.csv a partir de las geometrías del frontend (@john-guerra/geo-colombia, MIT,
con códigos DANE). Solo hace falta volver a ejecutarlo si cambia esa fuente.

    uv run python scripts/generar_divipola.py
"""

import csv
import json
from pathlib import Path

BACKEND = Path(__file__).parents[1]
SOURCE = BACKEND.parent / "node_modules" / "@john-guerra" / "geo-colombia" / "data"
CONNECTORS = {"de", "del", "la", "las", "los", "el", "y"}


def title(name: str) -> str:
    words = name.strip().lower().split()
    result = []
    for position, word in enumerate(words):
        if word.startswith("d.c"):
            result.append(word.upper())
        elif position and word in CONNECTORS:
            result.append(word)
        else:
            result.append("-".join(part[:1].upper() + part[1:] for part in word.split("-")))
    return " ".join(result)


def features(file: str) -> list[dict]:
    return [item["properties"] for item in json.loads((SOURCE / file).read_text(encoding="utf-8"))["features"]]


def main() -> None:
    departments = {
        str(item["DPTO_CCDGO"]).zfill(2): title(item["DPTO_CNMBR"]) for item in features("departments.geo.json")
    }
    rows = sorted(
        (str(item["MPIO_CDPMP"]).zfill(5), title(item["MPIO_CNMBR"])) for item in features("municipalities.geo.json")
    )
    target = BACKEND / "data" / "divipola.csv"
    with target.open("w", encoding="utf-8", newline="") as file:
        writer = csv.writer(file, lineterminator="\n")
        writer.writerow(["codigo_dpto", "departamento", "codigo_municipio", "municipio"])
        writer.writerows((code[:2], departments[code[:2]], code, name) for code, name in rows)
    print(f"{len(rows)} municipios y {len(departments)} departamentos en {target.name}")


if __name__ == "__main__":
    main()
