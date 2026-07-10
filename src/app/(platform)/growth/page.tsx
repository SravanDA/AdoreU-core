import { Suspense } from "react"
import { GrowthHub } from "./components/growth-hub"

export const metadata = { title: "Growth — AdoreU" }

export default function GrowthPage() {
  return (
    <Suspense fallback={null}>
      <GrowthHub />
    </Suspense>
  )
}
