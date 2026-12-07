"""API pública del módulo: lo único que otros módulos pueden importar."""

from app.modules.territory.domain.divipola import DivipolaCatalog, Municipality

__all__ = ["DivipolaCatalog", "Municipality"]
