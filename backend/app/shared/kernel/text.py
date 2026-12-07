import re
import unicodedata


def normalize_name(text: str) -> str:
    """Mayúsculas, sin tildes ni puntuación y con un solo espacio entre palabras."""
    decomposed = unicodedata.normalize("NFKD", text)
    plain = "".join(char for char in decomposed if not unicodedata.combining(char))
    return " ".join(re.sub(r"[^A-Z0-9]+", " ", plain.upper()).split())
