"""Errores esperados como valores, no como excepciones."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Ok[T]:
    value: T


@dataclass(frozen=True)
class Err:
    error: str


type Result[T] = Ok[T] | Err
