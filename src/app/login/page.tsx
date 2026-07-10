// AdoreU — Luxury Login Experience
// V3: Split-Screen Architecture (Fresha-inspired, AdoreU aesthetic)

"use client"

import { useState } from "react"
import Link from "next/link"
import { signIn } from "@/platform/workspace/actions/auth-actions"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"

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
    <div className="min-h-screen bg-adu-background flex selection:bg-white/20">
      
      {/* Left Panel: High-Impact Visual */}
      <div className="hidden lg:flex w-1/2 relative bg-black items-center justify-center overflow-hidden">
        <motion.div 
          initial={{ scale: 1.05, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute inset-0 z-0"
        >
          <img 
            src="/login-hero.png" 
            alt="Luxury Salon Interior" 
            className="w-full h-full object-cover object-center opacity-80"
          />
          {/* Subtle gradient overlay to push image back slightly */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
        </motion.div>
        
        {/* AdoreU Branding Overlay */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
          className="relative z-10 flex flex-col items-center justify-center"
        >
          <img 
            src="/logo-aU.png" 
            alt="AdoreU Logo" 
            width={120} 
            height={120} 
            className="opacity-90 mix-blend-screen drop-shadow-2xl"
          />
        </motion.div>
      </div>

      {/* Right Panel: Interaction Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center px-8 sm:px-16 lg:px-24 xl:px-32 relative z-10 bg-adu-background/95 backdrop-blur-xl lg:bg-adu-background shadow-[-20px_0_40px_rgba(0,0,0,0.5)]">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          className="w-full max-w-[440px]"
        >
          {/* Mobile Logo (hidden on desktop) */}
          <div className="lg:hidden mb-12 flex justify-center">
            <img 
              src="/logo-aU.png" 
              alt="AdoreU Logo" 
              width={64} 
              height={64} 
              className="opacity-90 mix-blend-screen"
            />
          </div>

          <div className="mb-12">
            <h2 className="text-[28px] font-semibold text-white tracking-tight leading-tight">
              Welcome back
            </h2>
            <p className="text-body text-white/50 mt-2 tracking-wide font-light">
              Log in to access your operating floor.
            </p>
          </div>

          {/* Error State */}
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 px-5 py-4 bg-[#FF4B4B]/10 border border-[#FF4B4B]/20 rounded-2xl text-caption font-medium tracking-wide text-[#FF4B4B] flex items-center gap-3"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF4B4B] shrink-0" />
              {error}
            </motion.div>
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
                className="peer w-full bg-white/[0.03] hover:bg-white/[0.05] border border-white/10 text-white px-5 pt-7 pb-3 rounded-[16px] text-subheading font-light focus:outline-none focus:border-white/30 focus:bg-white/[0.05] transition-all appearance-none shadow-inner"
              />
              <label 
                htmlFor="login-email" 
                className="absolute text-caption text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-white/70 cursor-text uppercase tracking-widest font-semibold"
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
                className="peer w-full bg-white/[0.03] hover:bg-white/[0.05] border border-white/10 text-white px-5 pt-7 pb-3 rounded-[16px] text-subheading font-light focus:outline-none focus:border-white/30 focus:bg-white/[0.05] transition-all appearance-none shadow-inner"
              />
              <label 
                htmlFor="login-password" 
                className="absolute text-caption text-white/40 duration-300 transform -translate-y-3 scale-75 top-5 z-10 origin-[0] left-5 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 peer-focus:text-white/70 cursor-text uppercase tracking-widest font-semibold"
              >
                Password
              </label>
            </div>

            <div className="pt-6">
              <Button
                type="submit"
                disabled={loading}
                className="relative w-full h-[56px] rounded-[16px] overflow-hidden group disabled:opacity-50 transition-opacity" > {/* Button Background & Hover Effects */}
                <div className="absolute inset-0 bg-white transition-transform duration-300 group-hover:scale-[1.02]" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 translate-x-[-100%] group-hover:translate-x-[100%]" />
                
                {/* Button Content */}
                <div className="relative h-full flex items-center justify-center">
                  <span className="text-caption uppercase tracking-widest font-bold text-black flex items-center gap-2">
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
            <p className="text-caption2 font-medium text-white/40">
              Don&apos;t have a workspace?{" "}
              <Link href="/signup" className="text-white hover:text-white transition-colors relative after:content-[''] after:absolute after:left-0 after:bottom-[-2px] after:w-full after:h-px after:bg-white/30 hover:after:bg-white">
                Create one now
              </Link>
            </p>
          </div>

        </motion.div>
      </div>
    </div>
  )
}
