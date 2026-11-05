// AdoreU — Welcoming Signup Experience
// V4: Split-Screen Architecture (Fresha-inspired, Dark Mode)

"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { signUp } from "@/platform/workspace/actions/auth-actions"
import { gsap } from "gsap"
import { useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { GoogleSignInButton } from "@/components/auth/google-signin-button"

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLDivElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (heroRef.current) gsap.to(heroRef.current, { x: 0, opacity: 1, duration: 1.2, ease: "power2.out" })
    if (logoRef.current) gsap.to(logoRef.current, { y: 0, opacity: 1, duration: 0.8, delay: 0.3, ease: "power2.out" })
    if (formRef.current) gsap.to(formRef.current, { y: 0, opacity: 1, duration: 0.8, delay: 0.4, ease: "power2.out" })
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
    // Add default values for removed fields to satisfy auth-actions temporarily
    formData.append("fullName", "New Owner")
    formData.append("mobileNumber", "0000000000")

    try {
      const result = await signUp(formData)

      if (result?.error) {
        setError(result.error)
        setLoading(false)
      }
    } catch (err: any) {
      if (err?.digest?.startsWith("NEXT_REDIRECT") || err?.message === "NEXT_REDIRECT") {
        throw err;
      }
      console.error("Signup error:", err)
      setError("An unexpected error occurred. Please try again.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-adu-background flex selection:bg-adu-neon/20">
      
      {/* Left Panel: High-Impact Visual */}
      <div 
        ref={heroRef}
        className="hidden lg:flex w-[45%] relative items-center justify-center overflow-hidden bg-adu-surface border-r border-adu-border z-10"
      >
        <div className="absolute inset-0 z-0">
          <Image 
            src="/signup-hero.png" 
            alt="Bright, welcoming salon interior" 
            fill
            priority
            className="object-cover object-center opacity-80 mix-blend-luminosity"
          />
          {/* Dark gradient to sit well with the theme */}
          <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-transparent to-transparent" />
        </div>
      </div>

      {/* Right Panel: Interaction Form */}
      <div className="w-full lg:w-[55%] flex flex-col justify-center items-center px-8 sm:px-16 lg:px-24 py-12 relative z-0 bg-adu-background overflow-y-auto text-adu-text">
        
        <div 
          ref={logoRef}
          className="w-full max-w-[440px] mb-8"
        >
          <Image 
            src="/logo-aU.png" 
            alt="AdoreU Logo" 
            width={48} 
            height={48} 
            priority
            className="mb-8 opacity-90 dark:mix-blend-screen"
          />
          <h1 className="text-[40px] font-medium tracking-tight leading-[1.1] mb-4 text-adu-text">
            Your salon.<br/>Beautifully managed.
          </h1>
          <p className="text-[15px] font-normal text-adu-text-secondary max-w-[360px] leading-relaxed">
            Join 2,000+ salons using AdoreU to simplify bookings, manage their team, and grow revenue.
          </p>
        </div>

        <div 
          ref={formRef}
          className="w-full max-w-[440px]"
        >
          {/* Instant 1-Click Guest Demo Entry */}
          <div className="mb-6 p-5 rounded-2xl bg-gradient-to-b from-adu-surface to-adu-surface-hover border border-adu-neon/40 shadow-xl shadow-adu-neon/10 relative overflow-hidden">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-adu-neon animate-pulse" />
              <span className="text-[11px] font-semibold tracking-wider text-adu-neon uppercase">
                Instant Guest Preview Ready
              </span>
            </div>
            <h3 className="text-[17px] font-medium text-adu-text tracking-tight mb-1">
              Explore Live Operating Floor
            </h3>
            <p className="text-[13px] text-adu-text-secondary font-light mb-4 leading-relaxed">
              Skip registration and jump straight into the full application with pre-loaded salon data and owner privileges.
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
              ✨ Skip Setup & Enter Live Demo →
            </Button>
          </div>

          {/* Error State */}
          {error && (
            <div 
              ref={errorRef}
              className="mb-6 px-4 py-3 bg-adu-critical/10 border border-adu-critical/20 rounded-xl text-[13px] font-medium tracking-tight text-adu-critical flex items-center gap-3"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-adu-critical shrink-0" />
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div className="flex items-center gap-4 mb-2">
              <div className="flex-1 h-px bg-adu-border" />
              <span className="text-[11px] font-medium text-adu-text-muted uppercase tracking-wider">or create an account</span>
              <div className="flex-1 h-px bg-adu-border" />
            </div>
            
            <div className="mb-6">
              <GoogleSignInButton text="Continue with Google" />
            </div>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-px bg-adu-border" />
              <span className="text-[12px] font-medium text-adu-text-muted uppercase tracking-wider">or sign up with email</span>
              <div className="flex-1 h-px bg-adu-border" />
            </div>

            <div className="group relative">
              <input
                id="signup-business"
                name="businessName"
                type="text"
                placeholder=" "
                required
                className="peer w-full bg-adu-surface hover:bg-adu-surface-hover border border-adu-border text-adu-text px-5 pt-7 pb-3 rounded-[12px] text-[16px] font-normal focus:outline-none focus:border-adu-border focus:ring-1 focus:ring-adu-border transition-all appearance-none shadow-sm"
              />
              <label 
                htmlFor="signup-business" 
                className="absolute text-[13px] text-adu-text-muted duration-200 transform -translate-y-3 scale-85 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-85 peer-focus:-translate-y-3 peer-focus:text-adu-neon cursor-text font-medium"
              >
                Business Name
              </label>
            </div>

            <div className="group relative">
              <input
                id="signup-email"
                name="email"
                type="email"
                placeholder=" "
                required
                className="peer w-full bg-adu-surface hover:bg-adu-surface-hover border border-adu-border text-adu-text px-5 pt-7 pb-3 rounded-[12px] text-[16px] font-normal focus:outline-none focus:border-adu-border focus:ring-1 focus:ring-adu-border transition-all appearance-none shadow-sm"
              />
              <label 
                htmlFor="signup-email" 
                className="absolute text-[13px] text-adu-text-muted duration-200 transform -translate-y-3 scale-85 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-85 peer-focus:-translate-y-3 peer-focus:text-adu-neon cursor-text font-medium"
              >
                Email Address
              </label>
            </div>

            <div className="group relative">
              <input
                id="signup-password"
                name="password"
                type="password"
                placeholder=" "
                required
                minLength={8}
                className="peer w-full bg-adu-surface hover:bg-adu-surface-hover border border-adu-border text-adu-text px-5 pt-7 pb-3 rounded-[12px] text-[16px] font-normal focus:outline-none focus:border-adu-border focus:ring-1 focus:ring-adu-border transition-all appearance-none shadow-sm"
              />
              <label 
                htmlFor="signup-password" 
                className="absolute text-[13px] text-adu-text-muted duration-200 transform -translate-y-3 scale-85 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-85 peer-focus:-translate-y-3 peer-focus:text-adu-neon cursor-text font-medium"
              >
                Create a Password
              </label>
            </div>

            <div className="pt-4">
              <Button
                type="submit"
                disabled={loading}
                size="lg"
                className="w-full text-[15px] font-medium bg-adu-neon text-white hover:bg-adu-neon/90 rounded-[12px] h-[56px] shadow-sm transition-all"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2" />
                    Creating your account...
                  </>
                ) : (
                  "Create my account"
                )}
              </Button>
            </div>
            
            <div className="flex items-center justify-center gap-2 pt-4 text-[12px] text-adu-text-muted font-medium">
              <span>No credit card needed</span>
              <span>·</span>
              <span>Free 14-day trial</span>
              <span>·</span>
              <span>Cancel anytime</span>
            </div>
          </form>

          <div className="mt-12 text-left border-t border-adu-border pt-8">
            <p className="text-[14px] font-medium text-adu-text-muted">
              Already have a workspace?{" "}
              <Link href="/login" className="text-adu-text hover:text-adu-neon transition-colors font-semibold">
                Sign in securely →
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  )
}
