// AdoreU — Login
// Design: Premium dark auth. Generous spacing. Muted palette.

"use client"

import { useState } from "react"
import Link from "next/link"
import { signIn } from "@/domains/workspace/actions/auth-actions"

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const result = await signIn(formData)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-adu-background px-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-14">
          <h1
            className="text-4xl text-white mb-3"
            style={{
              fontFamily: "var(--font-logo), cursive",
              fontWeight: 600,
            }}
          >
            AdoreU
          </h1>
          <p className="text-body">
            Welcome back.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 px-4 py-3 rounded-none bg-adu-critical-muted text-[13px] font-medium tracking-wide text-adu-critical">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="login-email" className="block text-[13px] font-medium text-adu-text-secondary mb-2">
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              placeholder="you@business.com"
              required
              className="w-full px-4 py-3.5 rounded-none bg-white/[0.04] text-white text-[13px] font-medium tracking-wide placeholder:text-adu-text-muted focus:outline-none focus:ring-1 focus:ring-white/10 transition-all"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-[13px] font-medium text-adu-text-secondary mb-2">
              Password
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              placeholder="••••••••"
              required
              className="w-full px-4 py-3.5 rounded-none bg-white/[0.04] text-white text-[13px] font-medium tracking-wide placeholder:text-adu-text-muted focus:outline-none focus:ring-1 focus:ring-white/10 transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-none text-[13px] font-semibold text-adu-text-inverse bg-white hover:bg-white/90 disabled:opacity-40 transition-all mt-2"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-[13px] text-adu-text-muted mt-10">
          Don&apos;t have a workspace?{" "}
          <Link href="/signup" className="text-adu-text-secondary hover:text-white transition-colors">
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
