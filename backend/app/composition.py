"""Raíz de composición: el único lugar que une casos de uso con implementaciones concretas."""

from collections.abc import Callable
from dataclasses import dataclass

from app.modules.etl.application.ports import EtlRepository, TableReader
from app.modules.etl.application.process_file import ProcessFile
from app.modules.etl.application.queries import GetLoadIssues, ListLoads
from app.modules.etl.infrastructure.postgres import PostgresEtlRepository
from app.modules.etl.infrastructure.table_reader import FileTableReader
from app.modules.identity.application.auth import AuthProvider, ResolveActor, SignIn, UserRepository
from app.modules.identity.infrastructure.postgres import PostgresUserRepository
from app.modules.identity.infrastructure.supabase_auth import SupabaseAuth
from app.modules.quality.application.overview import GetQualityOverview, QualityRepository
from app.modules.quality.infrastructure.postgres import PostgresQualityRepository
from app.modules.territory.application.queries import GetCatalogs, GetDashboard, GetMunicipalityProfile
from app.modules.territory.infrastructure.postgres import PostgresTerritoryRepository
from app.shared.infrastructure.database import create_database_engine, ping
from app.shared.infrastructure.settings import load_settings


@dataclass(frozen=True)
class Container:
    sign_in: SignIn
    resolve_actor: ResolveActor
    process_file: ProcessFile
    list_loads: ListLoads
    load_issues: GetLoadIssues
    catalogs: GetCatalogs
    dashboard: GetDashboard
    profile: GetMunicipalityProfile
    quality: GetQualityOverview
    database_is_up: Callable[[], bool]


def build_container(
    *,
    auth: AuthProvider,
    users: UserRepository,
    territory,  # indicadores, catálogos y DIVIPOLA
    etl: EtlRepository,
    quality: QualityRepository,
    reader: TableReader,
    database_is_up: Callable[[], bool],
) -> Container:
    return Container(
        sign_in=SignIn(auth, users),
        resolve_actor=ResolveActor(auth, users),
        process_file=ProcessFile(reader, etl, territory),
        list_loads=ListLoads(etl),
        load_issues=GetLoadIssues(etl),
        catalogs=GetCatalogs(territory, territory),
        dashboard=GetDashboard(territory, territory),
        profile=GetMunicipalityProfile(territory, territory),
        quality=GetQualityOverview(quality),
        database_is_up=database_is_up,
    )


def container_from_environment() -> Container | None:
    settings = load_settings()
    if settings is None:
        return None
    engine = create_database_engine(settings.database_url)
    return build_container(
        auth=SupabaseAuth(settings.supabase_url, settings.supabase_anon_key),
        users=PostgresUserRepository(engine),
        territory=PostgresTerritoryRepository(engine),
        etl=PostgresEtlRepository(engine),
        quality=PostgresQualityRepository(engine),
        reader=FileTableReader(),
        database_is_up=lambda: ping(engine),
    )
