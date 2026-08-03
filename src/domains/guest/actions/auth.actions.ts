"use server"

import { db } from "@/lib/db"
import { cookies } from "next/headers"

export async function loginGuestAction(workspaceSlug: string, phoneOrEmail: string) {
  const workspace = await db.workspace.findUnique({ where: { slug: workspaceSlug } })
  if (!workspace) return { success: false, error: "Workspace not found" }

  const customer = await db.customer.findFirst({
    where: {
      workspaceId: workspace.id,
      OR: [
        { phone: phoneOrEmail },
        { email: phoneOrEmail }
      ],
      deletedAt: null
    }
  })

  if (!customer) {
    return { success: false, error: "Customer not found. Please register." }
  }

  const cookieStore = await cookies()
  cookieStore.set("adoreu_guest_id", customer.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
  })

  return { success: true }
}

export async function logoutGuestAction(workspaceSlug: string) {
  const cookieStore = await cookies()
  cookieStore.delete("adoreu_guest_id")
  return { success: true }
}
