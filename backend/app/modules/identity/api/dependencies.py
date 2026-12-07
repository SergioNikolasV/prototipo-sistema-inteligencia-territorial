from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.modules.identity.domain.actor import Actor
from app.shared.api.http import Services

_bearer = HTTPBearer(auto_error=False)


def get_actor(
    services: Services,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
) -> Actor:
    actor = services.resolve_actor(credentials.credentials) if credentials else None
    if actor is None:
        raise HTTPException(401, detail="unauthenticated", headers={"WWW-Authenticate": "Bearer"})
    return actor


CurrentActor = Annotated[Actor, Depends(get_actor)]
