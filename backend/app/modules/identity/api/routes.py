from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.modules.identity.api.dependencies import CurrentActor
from app.modules.identity.application.auth import SignedIn
from app.modules.identity.domain.actor import Actor
from app.shared.api.http import Services, unwrap

router = APIRouter(prefix="/auth", tags=["acceso"])


class Credentials(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=128)


@router.post("/login")
def login(credentials: Credentials, services: Services) -> SignedIn:
    return unwrap(services.sign_in(credentials.email, credentials.password))


@router.get("/me")
def me(actor: CurrentActor) -> Actor:
    return actor
