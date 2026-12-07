from fastapi import APIRouter

from app.modules.identity.api.dependencies import CurrentActor
from app.modules.quality.application.overview import QualityOverview
from app.shared.api.http import Services, unwrap

router = APIRouter(tags=["calidad"])


@router.get("/quality")
def quality(actor: CurrentActor, services: Services) -> QualityOverview:
    return unwrap(services.quality(actor))
