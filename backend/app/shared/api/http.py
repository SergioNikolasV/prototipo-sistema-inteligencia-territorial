"""Traducción única de errores de negocio a HTTP y acceso a las dependencias."""

from typing import Annotated

from fastapi import Depends, HTTPException, Request

from app.composition import Container
from app.shared.kernel.result import Err, Result

_STATUS = {
    "invalid_credentials": 401,
    "forbidden": 403,
    "not_found": 404,
    "file_too_large": 413,
    "invalid_extension": 422,
    "empty_file": 422,
}


def unwrap[T](result: Result[T]) -> T:
    if isinstance(result, Err):
        raise HTTPException(_STATUS.get(result.error, 400), detail=result.error)
    return result.value


def get_container(request: Request) -> Container:
    container = request.app.state.container
    if container is None:
        raise HTTPException(503, detail="not_configured")
    return container


Services = Annotated[Container, Depends(get_container)]
