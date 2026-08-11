"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import Image from "next/image"

export function GoogleSignInButton({ 
  text = "Continue with Google", 
  className 
}: { 
  text?: string
  className?: string 
}) {
  const [loading, setLoading] = useState(false)

  const handleGoogleLogin = async () => {
    setLoading(true)
    const supabase = createClient()
    
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) throw error
    } catch (error) {
      console.error("Error signing in with Google:", error)
      setLoading(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      disabled={loading}
      onClick={handleGoogleLogin}
      className={`w-full flex items-center justify-center gap-3 h-[56px] rounded-[12px] text-[15px] font-medium border-adu-border hover:bg-adu-surface-hover ${className}`}
    >
      {loading ? (
        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        <Image
          src="/google.svg"
          alt="Google logo"
          width={20}
          height={20}
          className="w-5 h-5"
        />
      )}
      {loading ? "Connecting..." : text}
    </Button>
  )
}
