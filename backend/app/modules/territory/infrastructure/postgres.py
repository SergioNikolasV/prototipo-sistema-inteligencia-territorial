from collections.abc import Sequence
from datetime import date

from sqlalchemy import Engine, text

from app.modules.territory.application.ports import CatalogItem, Filters, Key, Resources
from app.modules.territory.domain.divipola import DivipolaCatalog, Municipality
from app.modules.territory.domain.gap import Coverage

# Lista cerrada: los nombres de columna nunca salen de la entrada del usuario.
_COLUMNS = {"municipality": "codigo_municipio", "year": "anio", "event": "codigo_hecho", "program": "codigo_programa"}


def _where(filters: Filters, with_program: bool = True) -> tuple[str, dict]:
    clauses: list[str] = []
    params: dict = {}
    fields = ["year", "event", "municipality"] + (["program"] if with_program else [])
    for name in fields:
        value = getattr(filters, name)
        if value is not None:
            clauses.append(f"{_COLUMNS[name]} = :{name}")
            params[name] = value
    if filters.department is not None:
        clauses.append("left(codigo_municipio, 2) = :department")
        params["department"] = filters.department
    return ("where " + " and ".join(clauses) if clauses else ""), params


class PostgresTerritoryRepository:
    def __init__(self, engine: Engine) -> None:
        self._engine = engine
        self._municipalities: list[Municipality] = []

    def _rows(self, query: str, params: dict | None = None) -> list:
        with self._engine.connect() as connection:
            return list(connection.execute(text(query), params or {}))

    def _grouped(self, source: str, sums: Sequence[str], by: Sequence[str], where: str, params: dict) -> dict[Key, tuple]:
        keys = [_COLUMNS[name] for name in by]
        group = f"group by {', '.join(keys)}" if keys else ""
        selected = ", ".join([*keys, *(f"coalesce({expression}, 0)" for expression in sums)])
        rows = self._rows(f"select {selected} from {source} {where} {group}", params)
        size = len(keys)
        return {
            tuple(value.strip() if isinstance(value, str) else value for value in row[:size]):
            tuple(int(value) for value in row[size:])
            for row in rows
        }

    def coverage(self, by: Sequence[str], filters: Filters) -> dict[Key, Coverage]:
        sums = (
            "sum(personas_con_necesidad)",
            "sum(personas_con_necesidad) filter (where cupos_asignados is not null)",
            "sum(cupos_asignados)",
            "sum(personas_sin_cubrir)",
        )
        grouped = self._grouped("rni.indicador_territorial", sums, by, *_where(filters))
        return {key: Coverage(*values) for key, values in grouped.items()}

    def population(self, by: Sequence[str], filters: Filters) -> dict[Key, int]:
        grouped = self._grouped(
            "rni.poblacion_victima", ("sum(personas_caracterizadas)",), by, *_where(filters, with_program=False)
        )
        return {key: values[0] for key, values in grouped.items()}

    def resources(self, by: Sequence[str], filters: Filters) -> dict[Key, Resources]:
        sums = ("sum(cupos_asignados)", "sum(recursos_asignados_cop)", "sum(recursos_ejecutados_cop)")
        grouped = self._grouped("rni.oferta_programa", sums, by, *_where(filters))
        return {key: Resources(*values) for key, values in grouped.items()}

    def years(self) -> list[int]:
        return [row[0] for row in self._rows("select distinct anio from rni.poblacion_victima order by anio")]

    def cutoff_date(self, filters: Filters) -> date | None:
        where, params = _where(filters, with_program=False)
        return self._rows(f"select max(fecha_corte) from rni.poblacion_victima {where}", params)[0][0]

    def municipalities(self) -> list[Municipality]:
        if not self._municipalities:  # catálogo estático: se lee una vez
            rows = self._rows(
                "select m.codigo_divipola, m.nombre, m.codigo_dpto, d.nombre "
                "from rni.municipio m join rni.departamento d on d.codigo_divipola = m.codigo_dpto "
                "order by m.nombre"
            )
            self._municipalities = [Municipality(code.strip(), name, dpto.strip(), dpto_name)
                                    for code, name, dpto, dpto_name in rows]
        return self._municipalities

    def events(self) -> list[CatalogItem]:
        return [CatalogItem(*row) for row in
                self._rows("select codigo_hecho, nombre from rni.hecho_victimizante order by nombre")]

    def programs(self) -> list[CatalogItem]:
        return [CatalogItem(*row) for row in
                self._rows("select codigo_programa, nombre from rni.programa order by nombre")]

    def divipola_catalog(self) -> DivipolaCatalog:
        aliases = self._rows("select codigo_municipio, alias_normalizado from rni.alias_municipio")
        return DivipolaCatalog(self.municipalities(), [(code.strip(), alias) for code, alias in aliases])
