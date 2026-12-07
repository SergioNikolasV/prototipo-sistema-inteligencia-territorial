import type { Result } from "@/shared/kernel/result"
import type { ActorDto } from "../dto/identity.dto"

export type SignInError = "invalid-credentials" | "forbidden"

export interface AuthGateway {
  signIn(email: string, password: string): Promise<Result<{ token: string; actor: ActorDto }, SignInError>>
  /** `null` si el token no vale o la cuenta ya no está activa. */
  findActor(token: string): Promise<ActorDto | null>
}
