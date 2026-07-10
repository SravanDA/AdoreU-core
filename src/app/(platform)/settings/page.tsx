import { Suspense } from "react"
import { BusinessSettingsView } from "@/platform/workspace/components/components/business-settings-view"
import { signOut } from "@/platform/workspace/actions/auth-actions"

export const metadata = { title: "Business Settings — AdoreU" }

export default function BusinessSettingsPage() {
  return (
    <Suspense fallback={null}>
      <BusinessSettingsView onSignOut={signOut} />
    </Suspense>
  )
}
