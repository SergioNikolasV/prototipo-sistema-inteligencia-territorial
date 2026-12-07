from typing import Annotated

from fastapi import APIRouter, Path, Query

from app.modules.identity.api.dependencies import CurrentActor
from app.modules.territory.application.ports import Filters
from app.modules.territory.application.queries import Catalogs, Dashboard, MunicipalityProfile
from app.shared.api.http import Services, unwrap

router = APIRouter(tags=["territorio"])

Year = Annotated[int | None, Query(ge=2000, le=2100)]
Code = Annotated[str | None, Query(max_length=40, pattern="^[A-Z_]+$")]


@router.get("/catalogs")
def catalogs(actor: CurrentActor, services: Services) -> Catalogs:
    return unwrap(services.catalogs(actor))


@router.get("/indicators")
def indicators(
    actor: CurrentActor,
    services: Services,
    year: Year = None,
    event: Code = None,
    program: Code = None,
    department: Annotated[str | None, Query(pattern="^[0-9]{2}$")] = None,
    municipality: Annotated[str | None, Query(pattern="^[0-9]{5}$")] = None,
) -> Dashboard:
    return unwrap(services.dashboard(actor, Filters(year, event, program, department, municipality)))


@router.get("/municipalities/{code}/profile")
def profile(
    code: Annotated[str, Path(pattern="^[0-9]{5}$")], actor: CurrentActor, services: Services, year: Year = None
) -> MunicipalityProfile:
    return unwrap(services.profile(actor, code, year))
