import { connection } from "next/server"
import { listDemoProfiles, signInMode } from "@/modules/identity/composition"
import { LoginScreen } from "@/modules/identity/presentation/components/login-screen"

export default async function LoginPage() {
  // El modo depende de la configuración del servidor: no puede quedar fijado al compilar.
  await connection()
  return <LoginScreen mode={signInMode} {...listDemoProfiles()} />
}
