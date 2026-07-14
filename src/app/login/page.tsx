// AdoreU — Luxury Login Experience
// V3: Split-Screen Architecture (Fresha-inspired, AdoreU aesthetic)

"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { signIn } from "@/platform/workspace/actions/auth-actions"
import { gsap } from "gsap"
import { Button } from "@/components/ui/button"

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLDivElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (heroRef.current) gsap.to(heroRef.current, { scale: 1, opacity: 1, duration: 1.5, ease: "power2.out" })
    if (logoRef.current) gsap.to(logoRef.current, { y: 0, opacity: 1, duration: 1, delay: 0.5, ease: "power2.out" })
    if (formRef.current) gsap.to(formRef.current, { x: 0, opacity: 1, duration: 0.8, delay: 0.2, ease: "power2.out" })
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
    const result = await signIn(formData)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-adu-background flex selection:bg-adu-surface0">
      
      {/* Left Panel: High-Impact Visual */}
      <div className="hidden lg:flex w-1/2 relative bg-adu-background items-center justify-center overflow-hidden">
        <div 
          ref={heroRef}
          className="absolute inset-0 z-0"
          style={{ transform: "scale(1.05)", opacity: 0 }}
        >
          <Image 
            src="/login-hero.png" 
            alt="Luxury Salon Interior" 
            fill
            priority
            className="object-cover object-center opacity-80"
          />
          {/* Subtle gradient overlay to push image back slightly */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
        </div>
        
        {/* AdoreU Branding Overlay */}
        <div 
          ref={logoRef}
          className="relative z-10 flex flex-col items-center justify-center"
          style={{ opacity: 0, transform: "translateY(20px)" }}
        >
          <Image 
            src="/logo-aU.png" 
            alt="AdoreU Logo" 
            width={120} 
            height={120} 
            priority
            className="opacity-90 mix-blend-screen drop-shadow-2xl"
          />
        </div>
      </div>

      {/* Right Panel: Interaction Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center px-8 sm:px-16 lg:px-24 xl:px-32 relative z-10 bg-adu-background/95 backdrop-blur-xl lg:bg-adu-background shadow-[-20px_0_40px_rgba(0,0,0,0.5)]">
        <div 
          ref={formRef}
          className="w-full max-w-[440px]"
          style={{ opacity: 0, transform: "translateX(20px)" }}
        >
          {/* Mobile Logo (hidden on desktop) */}
          <div className="lg:hidden mb-12 flex justify-center">
            <Image 
              src="/logo-aU.png" 
              alt="AdoreU Logo" 
              width={64} 
              height={64} 
              priority
              className="opacity-90 mix-blend-screen"
            />
          </div>

          <div className="mb-12">
            <h2 className="text-[28px] font-semibold text-adu-text tracking-tight leading-tight">
              Welcome back
            </h2>
            <p className="text-body text-adu-text-secondary mt-2 tracking-wide font-light">
              Log in to access your operating floor.
            </p>
          </div>

          {/* Error State */}
          {error && (
            <div 
              ref={errorRef}
              className="mb-8 px-5 py-4 bg-[#FF4B4B]/10 border border-adu-border/20 rounded-2xl text-caption font-medium tracking-wide text-[#FF4B4B] flex items-center gap-3"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF4B4B] shrink-0" />
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="group relative">
              <input
                id="login-email"
                name="email"
                type="email"
                placeholder=" "
                required
                className="peer w-full bg-adu-surface hover:bg-adu-surface-hover border border-adu-border text-adu-text px-5 pt-7 pb-3 rounded-[16px] text-subheading font-light focus:outline-none focus:border-adu-border focus:bg-adu-surface-hover transition-all appearance-none shadow-inner"
              />
              <label 
                htmlFor="login-email" 
                className="absolute text-caption text-adu-text-muted duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-adu-text-secondary cursor-text uppercase tracking-widest font-semibold"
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
                className="peer w-full bg-adu-surface hover:bg-adu-surface-hover border border-adu-border text-adu-text px-5 pt-7 pb-3 rounded-[16px] text-subheading font-light focus:outline-none focus:border-adu-border focus:bg-adu-surface-hover transition-all appearance-none shadow-inner"
              />
              <label 
                htmlFor="login-password" 
                className="absolute text-caption text-adu-text-muted duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-adu-text-secondary cursor-text uppercase tracking-widest font-semibold"
              >
                Password
              </label>
            </div>

            <div className="pt-6">
              <Button
                type="submit"
                disabled={loading}
                className="relative w-full overflow-hidden group disabled:opacity-50 transition-opacity" > {/* Button Background & Hover Effects */}
                <div className="absolute inset-0 bg-white transition-transform duration-300 group-hover:scale-[1.02]" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 translate-x-[-100%] group-hover:translate-x-[100%]" />
                
                {/* Button Content */}
                <div className="relative h-full flex items-center justify-center">
                  <span className="text-caption uppercase tracking-widest font-semibold text-adu-text-inverse flex items-center gap-2">
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                        Preparing Workspace...
                      </>
                    ) : (
                      "Continue to Dashboard"
                    )}
                  </span>
                </div>
              </Button>
            </div>
          </form>

          <div className="mt-12 text-center">
            <p className="text-caption2 font-medium text-adu-text-muted">
              Don&apos;t have a workspace?{" "}
              <Link href="/signup" className="text-adu-text hover:text-adu-text transition-colors relative after:content-[''] after:absolute after:left-0 after:bottom-[-2px] after:w-full after:h-px after:bg-adu-surface0 hover:after:bg-white">
                Create one now
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  )
}
