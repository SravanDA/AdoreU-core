"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { loginGuestAction } from "@/domains/guest/actions/auth.actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function GuestLoginPage() {
  const params = useParams()
  const router = useRouter()
  const workspaceSlug = params.workspaceSlug as string

  const [identifier, setIdentifier] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!identifier) return
    setLoading(true)

    const res = await loginGuestAction(workspaceSlug, identifier)
    setLoading(false)

    if (res.success) {
      toast.success("Successfully logged in!")
      router.push(`/booking/${workspaceSlug}/dashboard`)
    } else {
      toast.error(res.error || "Failed to login")
    }
  }

  return (
    <div className="min-h-screen bg-adu-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-adu-surface rounded-2xl border border-adu-border p-6 shadow-sm">
        <div className="flex items-center mb-6">
          <Link href={`/booking/${workspaceSlug}`}>
            <Button variant="ghost" className="w-10 h-10 p-0 rounded-full">
              <ArrowLeft className="w-5 h-5 text-adu-text-secondary" />
            </Button>
          </Link>
          <h1 className="text-h4 text-adu-text flex-1 text-center pr-10">Client Portal</h1>
        </div>

        <p className="text-body text-adu-text-secondary text-center mb-8">
          Enter your phone number or email to view your appointments, wallet, and memberships.
        </p>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-subtitle2 text-adu-text">Phone or Email</label>
            <Input 
              placeholder="e.g. 9876543210 or nisha@example.com" 
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="h-12"
            />
          </div>

          <Button type="submit" disabled={loading || !identifier} className="w-full h-12 text-subtitle2 font-semibold">
            {loading ? "Verifying..." : "Continue"}
          </Button>
        </form>
      </div>
    </div>
  )
}
