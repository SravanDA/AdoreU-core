import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"
import { db } from "@/lib/db"

export interface GuestSessionValue {
  customer: {
    id: string
    fullName: string
    email?: string | null
    phone: string
  }
  workspaceId: string
  workspaceSlug: string
}

export const loadGuestSession = cache(async (workspaceSlug: string): Promise<GuestSessionValue | null> => {
  const cookieStore = await cookies()
  const guestId = cookieStore.get("adoreu_guest_id")?.value

  if (!guestId) {
    return null
  }

  const workspace = await db.workspace.findUnique({
    where: { slug: workspaceSlug },
    select: { id: true, slug: true }
  })

  if (!workspace) return null

  const customer = await db.customer.findFirst({
    where: { id: guestId, workspaceId: workspace.id }
  })

  if (!customer) {
    return null
  }

  return {
    customer: {
      id: customer.id,
      fullName: customer.fullName,
      email: customer.email,
      phone: customer.phone,
    },
    workspaceId: workspace.id,
    workspaceSlug: workspace.slug
  }
})

export const requireGuestAuth = async (workspaceSlug: string) => {
  const session = await loadGuestSession(workspaceSlug)
  if (!session) {
    redirect(`/booking/${workspaceSlug}/login`)
  }
  return session
}
