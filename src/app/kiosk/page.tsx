import { SharedDeviceGateway } from "@/platform/identity/components/shared-device-gateway"
import { loadSession } from "@/lib/session"
import { redirect } from "next/navigation"

export default async function KioskPage() {
  // We need at least an active session of a manager/owner to load the members for the shared device
  try {
    const session = await loadSession()
    // Optional: check if device is registered as shared, or check capability
  } catch (e) {
    redirect("/login")
  }

  return <SharedDeviceGateway />
}
