import { listDemoProfiles } from "@/modules/identity/composition"
import { LoginScreen } from "@/modules/identity/presentation/components/LoginScreen"

export default function LoginPage() {
  return <LoginScreen {...listDemoProfiles()} />
}
