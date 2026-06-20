// AdoreU — Root redirect to /today
import { redirect } from "next/navigation"

export default function RootPage() {
  redirect("/today")
}
