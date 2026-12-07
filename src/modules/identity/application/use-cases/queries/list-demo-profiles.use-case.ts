import { DEFAULT_ROLE, ROLES } from "../../../domain/role"
import type { DemoProfilesDto } from "../../dto/identity.dto"

export const listDemoProfiles = (): DemoProfilesDto => ({ roles: [...ROLES], defaultRole: DEFAULT_ROLE })
