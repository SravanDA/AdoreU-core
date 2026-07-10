import { Suspense } from "react"
import { TeamHub } from "@/domains/team/components/team-hub"
export const metadata = { title: "Team — AdoreU" }

export default function TeamPage() {
  return (
    <Suspense fallback={null}>
      <TeamHub />
    </Suspense>
  )
}
