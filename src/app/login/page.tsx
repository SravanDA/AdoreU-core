// AdoreU — Luxury Login Experience
// V3: Split-Screen Architecture (Fresha-inspired, AdoreU aesthetic)

"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { signIn } from "@/platform/workspace/actions/auth-actions"
import { gsap } from "gsap"
import { Button } from "@/components/ui/button"
import { GoogleSignInButton } from "@/components/auth/google-signin-button"

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLDivElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (heroRef.current) gsap.from(heroRef.current, { scale: 1.05, opacity: 0, duration: 1.5, ease: "power2.out" })
    if (logoRef.current) gsap.from(logoRef.current, { y: 20, opacity: 0, duration: 1, delay: 0.5, ease: "power2.out" })
    if (formRef.current) gsap.from(formRef.current, { x: 20, opacity: 0, duration: 0.8, delay: 0.2, ease: "power2.out" })
  }, [])

  useEffect(() => {
    if (error && errorRef.current) {
      gsap.fromTo(errorRef.current, { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" })
    }
  }, [error])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const email = (formData.get("email") as string)?.trim().toLowerCase()
    const password = (formData.get("password") as string)?.trim()

    try {
      const result = await signIn(formData)

      if (result?.error) {
        setError(result.error)
        setLoading(false)
        return
      }
      
      // If we reach here, Next.js redirect() should have been called and caught below,
      // but just in case, we do nothing and wait for navigation.
    } catch (err: any) {
      // Next.js redirect() throws — let it propagate
      if (err?.digest?.startsWith("NEXT_REDIRECT") || err?.message === "NEXT_REDIRECT") {
        throw err;
      }
      console.error("Login error:", err)
      setError("An unexpected error occurred. Please try again.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex selection:bg-adu-surface0 relative">
      
      {/* Full-Screen High-Impact Visual Background */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div 
          ref={heroRef}
          className="absolute inset-0 z-0"
        >
          <Image 
            src="/login-hero.png" 
            alt="Luxury Salon Interior" 
            fill
            priority
            className="object-cover object-center opacity-70"
          />
          {/* Subtle gradient overlay to push image back slightly */}
          <div className="absolute inset-0 bg-adu-background/70 backdrop-blur-[2px]" />
        </div>
      </div>
      
      {/* Left Panel: AdoreU Branding Overlay */}
      <div className="hidden lg:flex w-1/2 relative z-10 items-center justify-center">
        <div 
          ref={logoRef}
          className="relative z-10 flex flex-col items-center justify-center"
        >
          <Image 
            src="/logo-aU.png" 
            alt="AdoreU Logo" 
            width={120} 
            height={120} 
            priority
            className="opacity-90 dark:mix-blend-screen"
          />
        </div>
      </div>

      {/* Right Panel: Interaction Form (Glassmorphism Blur) */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center px-8 sm:px-16 lg:px-24 xl:px-32 relative z-10 bg-adu-surface border-l border-adu-tint/10 shadow-[-20px_0_40px_var(--surface)]">
        <div 
          ref={formRef}
          className="w-full max-w-[440px]"
        >
          {/* Mobile Logo (hidden on desktop) */}
          <div className="lg:hidden mb-12 flex justify-center">
            <Image 
              src="/logo-aU.png" 
              alt="AdoreU Logo" 
              width={64} 
              height={64} 
              priority
              className="opacity-90 dark:mix-blend-screen"
            />
          </div>

          <div className="mb-8">
            <h2 className="text-[28px] font-medium text-adu-text tracking-tight leading-tight">
              Welcome back
            </h2>
            <p className="text-body text-adu-text-secondary mt-2 tracking-tight font-light">
              Access your salon operating floor and guest preview.
            </p>
          </div>

          {/* Instant 1-Click Guest Demo Entry */}
          <div className="mb-8 p-5 rounded-2xl bg-gradient-to-b from-adu-surface to-adu-surface-hover border border-adu-neon/40 shadow-xl shadow-adu-neon/10 relative overflow-hidden">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-adu-neon animate-pulse" />
              <span className="text-[11px] font-semibold tracking-wider text-adu-neon uppercase">
                Instant Guest Preview Ready
              </span>
            </div>
            <h3 className="text-[17px] font-medium text-adu-text tracking-tight mb-1">
              Enter Salon Operating Floor
            </h3>
            <p className="text-[13px] text-adu-text-secondary font-light mb-4 leading-relaxed">
              No login or password needed. Review the live calendar, appointment books, team members, and salon intelligence instantly.
            </p>
            <Button
              type="button"
              size="lg"
              onClick={() => {
                setLoading(true)
                window.location.href = "/calendar"
              }}
              disabled={loading}
              className="w-full h-12 text-[12px] font-semibold uppercase tracking-wider bg-adu-neon text-white hover:bg-adu-neon/90 shadow-md shadow-adu-neon/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              ✨ Enter Operating Floor (1-Click Demo) →
            </Button>
          </div>

          {/* Error State */}
          {error && (
            <div 
              ref={errorRef}
              className="mb-8 px-5 py-4 bg-destructive/10 border border-adu-border/20 rounded-xl text-caption font-medium tracking-tight text-destructive flex items-center gap-3"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
              {error}
            </div>
          )}

          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-adu-border" />
            <span className="text-[11px] font-medium text-adu-text-muted uppercase tracking-wider">or sign in with credentials</span>
            <div className="flex-1 h-px bg-adu-border" />
          </div>

          <div className="mb-6">
            <GoogleSignInButton text="Continue with Google" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="group relative">
              <input
                id="login-email"
                name="email"
                type="email"
                placeholder=" "
                required
                className="peer w-full bg-adu-surface hover:bg-adu-surface-hover border border-adu-border text-adu-text px-5 pt-7 pb-3 rounded-[16px] text-subheading font-light focus:outline-none focus:border-adu-border focus:bg-adu-surface-hover transition-all appearance-none "
              />
              <label 
                htmlFor="login-email" 
                className="absolute text-caption text-adu-text-muted duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-adu-text-secondary cursor-text uppercase tracking-tight font-medium"
              >
                Email Address
              </label>
            </div>

            <div className="group relative">
              <input
                id="login-password"
                name="password"
                type="password"
                placeholder=" "
                required
                className="peer w-full bg-adu-surface hover:bg-adu-surface-hover border border-adu-border text-adu-text px-5 pt-7 pb-3 rounded-[16px] text-subheading font-light focus:outline-none focus:border-adu-border focus:bg-adu-surface-hover transition-all appearance-none "
              />
              <label 
                htmlFor="login-password" 
                className="absolute text-caption text-adu-text-muted duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-adu-text-secondary cursor-text uppercase tracking-tight font-medium"
              >
                Password
              </label>
            </div>

            <div className="pt-6 space-y-3">
              <Button
                type="submit"
                disabled={loading}
                size="lg"
                className="w-full text-[11px] uppercase tracking-tight font-medium"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border border-black/20 border-t-black rounded-full animate-spin" />
                    Preparing Workspace...
                  </>
                ) : (
                  "Continue to Dashboard"
                )}
              </Button>
              
              {process.env.NODE_ENV !== "production" && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    document.cookie = "adoreu_dev_bypass=ted@himym.com; path=/; max-age=86400"
                    window.location.href = "/calendar"
                  }}
                  className="w-full text-[11px] uppercase tracking-tight font-medium border-adu-border text-adu-text hover:bg-adu-surface-hover"
                >
                  🚀 Developer Bypass
                </Button>
              )}
            </div>
          </form>

          <div className="mt-12 text-center">
            <p className="text-caption2 font-medium text-adu-text-muted">
              Don&apos;t have a workspace?{" "}
              <Link href="/signup" className="text-adu-text hover:text-adu-primary transition-colors font-semibold underline underline-offset-4">
                Create one now
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  )
}
