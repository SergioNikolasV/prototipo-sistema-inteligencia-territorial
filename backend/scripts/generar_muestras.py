"""Genera archivos SINTÉTICOS de población y oferta para probar la carga. No son cifras reales.

    uv run python -m scripts.generar_muestras
"""

import csv
import random
from pathlib import Path

from app.modules.etl.domain.contract import COLUMNS, EVENTS, PROGRAMS, YEARS, DatasetType

BACKEND = Path(__file__).parents[1]
TARGET = BACKEND / "data" / "muestras"


def write(name: str, dataset: DatasetType, rows: list[dict], extra: tuple[str, ...] = ()) -> None:
    with (TARGET / name).open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, [*COLUMNS[dataset], *extra], lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    print(f"{name}: {len(rows)} filas")


def main() -> None:
    TARGET.mkdir(parents=True, exist_ok=True)
    random_source = random.Random(2026)  # siempre los mismos datos
    with (BACKEND / "data" / "divipola.csv").open(encoding="utf-8", newline="") as file:
        places = list(csv.DictReader(file))

    population, offer = [], []
    for place in places:
        events = [EVENTS[0], *random_source.sample(EVENTS[1:], random_source.randint(0, 1))]
        coverage = random_source.uniform(0.45, 1.0)  # propio de cada municipio: da variedad al mapa
        without_offer = random_source.random() < 0.08  # municipios «sin dato»
        size = random_source.randint(80, 6000)
        for event in events:
            for year in YEARS:
                persons = max(1, int(size * random_source.uniform(0.85, 1.15)) // (1 if event == EVENTS[0] else 5))
                base = {
                    "codigo_divipola": place["codigo_municipio"], "departamento": place["departamento"],
                    "municipio": place["municipio"], "anio": year, "fecha_corte": f"{year}-12-31",
                    "hecho_victimizante": event,
                }
                needs = {program: int(persons * random_source.uniform(0.15, 0.7)) for program in PROGRAMS}
                population.append(base | {"personas_caracterizadas": persons} | {
                    f"necesidad_{program.lower()}": need for program, need in needs.items()
                })
                if without_offer:
                    continue
                for program, need in needs.items():
                    slots = int(need * min(1.1, coverage * random_source.uniform(0.85, 1.15)))
                    assigned = slots * random_source.randint(800_000, 4_000_000)
                    offer.append(base | {
                        "programa": program, "cupos_asignados": slots, "recursos_asignados_cop": assigned,
                        "recursos_ejecutados_cop": int(assigned * random_source.uniform(0.4, 1.0)),
                    })

    write("1_poblacion.csv", DatasetType.POBLACION_VICTIMA, population)
    write("2_oferta.csv", DatasetType.OFERTA_INSTITUCIONAL, offer)

    # Casos para mostrar las validaciones. Repiten filas del primer archivo: no alteran las cifras.
    bad = [dict(row) for row in population[:5]]
    bad[1]["codigo_divipola"] = bad[1]["codigo_divipola"].lstrip("0")  # se corrige solo
    bad[2]["codigo_divipola"] = "99999"
    bad[3]["personas_caracterizadas"] = "muchas"
    bad[4]["anio"] = 2019
    write("3_poblacion_con_errores.csv", DatasetType.POBLACION_VICTIMA, bad)
    # Columna prohibida con un valor ficticio: el archivo completo debe rechazarse.
    write("4_con_columna_personal.csv", DatasetType.POBLACION_VICTIMA,
          [population[0] | {"cedula": "XXXX"}], extra=("cedula",))


if __name__ == "__main__":
    main()
