from app.modules.etl.application.ports import EtlIssue, EtlRepository, LoadView
from app.modules.identity import Actor, can_view_loads
from app.shared.kernel.result import Err, Ok, Result


class ListLoads:
    def __init__(self, repository: EtlRepository) -> None:
        self._repository = repository

    def __call__(self, actor: Actor, limit: int = 20) -> Result[list[LoadView]]:
        if not can_view_loads(actor):
            return Err("forbidden")
        return Ok(self._repository.list_loads(limit))


class GetLoadIssues:
    def __init__(self, repository: EtlRepository) -> None:
        self._repository = repository

    def __call__(self, actor: Actor, load_id: int, limit: int = 500) -> Result[list[EtlIssue]]:
        if not can_view_loads(actor):
            return Err("forbidden")
        if self._repository.find_load(load_id) is None:
            return Err("not_found")
        return Ok(self._repository.issues(load_id, limit))
