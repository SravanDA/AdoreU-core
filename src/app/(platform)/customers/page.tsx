import { Suspense } from "react"
import { CustomersHub } from "@/domains/guest/components/customers-hub"
export const metadata = { title: "Clients — AdoreU" }

export default async function RelationshipsPage() {
  return (
    <Suspense fallback={null}>
      <CustomersHub />
    </Suspense>
  )
}

