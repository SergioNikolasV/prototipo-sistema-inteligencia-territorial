"""Asigna nombre y rol a una cuenta ya creada en Supabase Auth (Authentication > Users).
La contraseña la define Supabase: este script no la pide ni la ve.

    uv run python -m scripts.registrar_usuario correo@ejemplo.test "Nombre visible" ADMINISTRADOR
"""

import argparse
import sys

from sqlalchemy import text

from app.modules.identity.domain.actor import Role
from scripts._base import engine_from_environment


def main() -> None:
    parser = argparse.ArgumentParser(description="Registra el rol de una cuenta de Supabase Auth.")
    parser.add_argument("email")
    parser.add_argument("name")
    parser.add_argument("role", choices=[role.value for role in Role])
    arguments = parser.parse_args()

    with engine_from_environment().begin() as connection:
        user_id = connection.execute(
            text("select id from auth.users where lower(email) = lower(:email)"), {"email": arguments.email}
        ).scalar()
        if user_id is None:
            sys.exit("No existe esa cuenta. Créala primero en Supabase: Authentication > Users > Add user.")
        connection.execute(
            text(
                "insert into rni.usuario (id_usuario, nombre, rol) values (:id, :name, :role) "
                "on conflict (id_usuario) do update set nombre = excluded.nombre, rol = excluded.rol, activo = true"
            ),
            {"id": user_id, "name": arguments.name, "role": arguments.role},
        )
    print(f"Cuenta registrada con el rol {arguments.role}.")


if __name__ == "__main__":
    main()
