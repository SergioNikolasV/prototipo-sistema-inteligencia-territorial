"""API pública del módulo: lo único que otros módulos pueden importar."""

from app.modules.quality.domain.index import Dimension, percentage

__all__ = ["Dimension", "percentage"]
