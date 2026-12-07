from dataclasses import dataclass
from typing import Protocol

from app.modules.identity.domain.actor import Actor
from app.shared.kernel.result import Err, Ok, Result


@dataclass(frozen=True)
class ProviderSession:
    user_id: str
    access_token: str
    expires_in: int


@dataclass(frozen=True)
class SignedIn:
    access_token: str
    expires_in: int
    actor: Actor


class AuthProvider(Protocol):
    """Verifica credenciales y tokens. Las contraseñas nunca pasan a la base propia."""

    def sign_in(self, email: str, password: str) -> ProviderSession | None: ...

    def user_id_for(self, token: str) -> str | None: ...


class UserRepository(Protocol):
    def find_active(self, user_id: str) -> Actor | None: ...

    def record_access(self, user_id: str | None, succeeded: bool) -> None: ...


class SignIn:
    def __init__(self, auth: AuthProvider, users: UserRepository) -> None:
        self._auth = auth
        self._users = users

    def __call__(self, email: str, password: str) -> Result[SignedIn]:
        session = self._auth.sign_in(email, password)
        if session is None:
            self._users.record_access(None, succeeded=False)
            return Err("invalid_credentials")
        actor = self._users.find_active(session.user_id)
        if actor is None:
            return Err("forbidden")
        self._users.record_access(actor.id, succeeded=True)
        return Ok(SignedIn(session.access_token, session.expires_in, actor))


class ResolveActor:
    def __init__(self, auth: AuthProvider, users: UserRepository) -> None:
        self._auth = auth
        self._users = users

    def __call__(self, token: str) -> Actor | None:
        user_id = self._auth.user_id_for(token)
        return None if user_id is None else self._users.find_active(user_id)
