"""Supabase Auth: guarda las contraseñas cifradas y emite los tokens."""

import hashlib
import time

import httpx

from app.modules.identity.application.auth import ProviderSession

_CACHE_SECONDS = 60
_CACHE_LIMIT = 1000


class SupabaseAuth:
    def __init__(self, url: str, anon_key: str, client: httpx.Client | None = None) -> None:
        self._client = client or httpx.Client(timeout=10)
        self._base = f"{url.rstrip('/')}/auth/v1"
        self._key = anon_key
        self._cache: dict[str, tuple[float, str]] = {}

    def sign_in(self, email: str, password: str) -> ProviderSession | None:
        response = self._client.post(
            f"{self._base}/token",
            params={"grant_type": "password"},
            headers={"apikey": self._key},
            json={"email": email, "password": password},
        )
        if response.status_code in (400, 401, 422):
            return None
        response.raise_for_status()
        body = response.json()
        return ProviderSession(body["user"]["id"], body["access_token"], body["expires_in"])

    def user_id_for(self, token: str) -> str | None:
        digest = hashlib.sha256(token.encode()).hexdigest()
        cached = self._cache.get(digest)
        if cached and cached[0] > time.monotonic():
            return cached[1]
        response = self._client.get(
            f"{self._base}/user", headers={"apikey": self._key, "Authorization": f"Bearer {token}"}
        )
        if response.status_code in (401, 403, 404):
            self._cache.pop(digest, None)
            return None
        response.raise_for_status()
        user_id = response.json()["id"]
        if len(self._cache) >= _CACHE_LIMIT:
            self._cache.clear()
        self._cache[digest] = (time.monotonic() + _CACHE_SECONDS, user_id)
        return user_id
