import { listDemoProfiles } from "@/modules/identity/composition"
import { LoginScreen } from "@/modules/identity/presentation/components/login-screen"

export default function LoginPage() {
  return <LoginScreen {...listDemoProfiles()} />
}
