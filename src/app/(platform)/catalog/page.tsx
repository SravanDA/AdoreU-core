import { Suspense } from "react"
import { CatalogView } from "./components/catalog-view"
export const metadata = { title: "Catalog — AdoreU" }

export default function CatalogPage() {
  return (
    <Suspense fallback={null}>
      <CatalogView />
    </Suspense>
  )
}
