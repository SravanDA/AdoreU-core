import { loadSession } from "@/lib/session"
import { MagicClient } from "./magic-client"

export default async function MagicMomentPage() {
  const session = await loadSession()
  return <MagicClient businessName={session.workspace.name} />
}
