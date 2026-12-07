"""API del Sistema de Inteligencia Territorial. Solo la consume el servidor de Next.js."""

from fastapi import APIRouter, FastAPI, Request

from app.composition import Container, container_from_environment
from app.modules.etl.api.routes import router as etl_router
from app.modules.identity.api.routes import router as identity_router
from app.modules.quality.api.routes import router as quality_router
from app.modules.territory.api.routes import router as territory_router


def create_app(container: Container | None = None, *, from_environment: bool = True) -> FastAPI:
    app = FastAPI(title="Sistema de Inteligencia Territorial (RNI)", version="0.1.0")
    app.state.container = container or (container_from_environment() if from_environment else None)

    api = APIRouter(prefix="/api/v1")
    for router in (identity_router, etl_router, territory_router, quality_router):
        api.include_router(router)
    app.include_router(api)

    @app.get("/health")
    def health(request: Request) -> dict[str, str]:
        services: Container | None = request.app.state.container
        if services is None:
            return {"status": "ok", "database": "not_configured"}
        return {"status": "ok", "database": "up" if services.database_is_up() else "down"}

    return app


app = create_app()
