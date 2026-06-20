import { CustomerListView } from "@/domains/customers/components/customer-list-view"
import { listCustomersAction } from "@/domains/customers/actions/customer.actions"

export const metadata = { title: "Relationships — AdoreU" }

export default async function RelationshipsPage() {
  const result = await listCustomersAction({ page: 1, pageSize: 25 })
  const initialData = result.success ? (result.data as any) : { customers: [], total: 0 }
  
  return <CustomerListView initialData={initialData} />
}
