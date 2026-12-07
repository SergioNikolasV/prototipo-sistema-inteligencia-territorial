from dataclasses import dataclass
from enum import StrEnum


class Role(StrEnum):
    ADMINISTRADOR = "ADMINISTRADOR"
    ANALISTA = "ANALISTA"
    DIRECTIVO = "DIRECTIVO"


@dataclass(frozen=True)
class Actor:
    id: str
    name: str
    role: Role


def can_upload(actor: Actor) -> bool:
    return actor.role is Role.ADMINISTRADOR


def can_view_loads(actor: Actor) -> bool:
    return actor.role in (Role.ADMINISTRADOR, Role.ANALISTA)
