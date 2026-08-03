"use client"

import { useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { logoutGuestAction } from "@/domains/guest/actions/auth.actions"

export default function LogoutPage() {
  const router = useRouter()
  const params = useParams()
  const workspaceSlug = params.workspaceSlug as string

  useEffect(() => {
    logoutGuestAction(workspaceSlug).then(() => {
      router.push(`/booking/${workspaceSlug}`)
    })
  }, [router, workspaceSlug])

  return (
    <div className="min-h-screen bg-adu-background flex items-center justify-center">
      <div className="animate-pulse text-adu-text-secondary text-subtitle2">Logging out...</div>
    </div>
  )
}
