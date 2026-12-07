from typing import Annotated

from fastapi import APIRouter, File, Form, Query, UploadFile

from app.modules.etl.application.ports import EtlIssue, LoadView
from app.modules.etl.application.process_file import MAX_BYTES, LoadSummary
from app.modules.etl.domain.contract import DatasetType
from app.modules.identity.api.dependencies import CurrentActor
from app.shared.api.http import Services, unwrap

router = APIRouter(prefix="/etl/loads", tags=["carga"])


@router.post("", status_code=201)
def upload(
    actor: CurrentActor,
    services: Services,
    dataset: Annotated[DatasetType, Form()],
    file: Annotated[UploadFile, File()],
) -> LoadSummary:
    content = file.file.read(MAX_BYTES + 1)  # nunca se lee más de lo permitido
    return unwrap(services.process_file(actor, dataset, file.filename or "", content))


@router.get("")
def loads(actor: CurrentActor, services: Services, limit: Annotated[int, Query(ge=1, le=100)] = 20) -> list[LoadView]:
    return unwrap(services.list_loads(actor, limit))


@router.get("/{load_id}/exceptions")
def exceptions(load_id: int, actor: CurrentActor, services: Services) -> list[EtlIssue]:
    return unwrap(services.load_issues(actor, load_id))
