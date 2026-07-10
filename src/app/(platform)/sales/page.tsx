import { Suspense } from "react"
import { loadSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { SalesView } from "@/domains/sales/components/sales-view"

export const metadata = { title: "Sales — AdoreU" }

export default async function SalesPage() {
  const session = await loadSession()
  if (!session) redirect("/login")

  return (
    <Suspense fallback={null}>
      <SalesView />
    </Suspense>
  )
}
