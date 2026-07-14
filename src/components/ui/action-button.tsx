"use client"

// AdoreU — Action Button
// A premium button wrapper that handles async loading states with physical,
// micro-motion feedback (Idle -> Processing -> Success -> Idle).
// Eliminates standard "spinners" in buttons.

import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { gsap } from "gsap"
import { luxuryEase, luxuryDuration } from "@/lib/motion"

interface ActionButtonProps extends Omit<React.ComponentProps<typeof Button>, "onClick"> {
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => Promise<void> | void
  successDuration?: number
  processingText?: string
  successText?: string
}

export function ActionButton({
  children,
  onClick,
  successDuration = 1500,
  processingText,
  successText,
  className,
  disabled,
  ...props
}: ActionButtonProps) {
  const [state, setState] = useState<"idle" | "processing" | "success">("idle")
  const mounted = useRef(true)
  const idleRef = useRef<HTMLSpanElement>(null)
  const processingRef = useRef<HTMLSpanElement>(null)
  const successRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const crossfadeTo = useCallback((next: "idle" | "processing" | "success") => {
    const map = { idle: idleRef, processing: processingRef, success: successRef }
    // Hide all, then show next
    Object.entries(map).forEach(([key, ref]) => {
      if (!ref.current) return
      if (key === next) {
        gsap.fromTo(ref.current, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: luxuryDuration.snappy, ease: luxuryEase.snappy, overwrite: true })
      } else {
        gsap.to(ref.current, { opacity: 0, y: 10, duration: 0.1, ease: "power2.in", overwrite: true })
      }
    })
    setState(next)
  }, [])

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!onClick || state !== "idle" || disabled) return
    crossfadeTo("processing")
    try {
      await onClick(e)
      if (!mounted.current) return
      crossfadeTo("success")
      setTimeout(() => { if (mounted.current) crossfadeTo("idle") }, successDuration)
    } catch {
      if (!mounted.current) return
      crossfadeTo("idle")
    }
  }

  return (
    <Button
      onClick={handleClick}
      disabled={disabled || state === "processing"}
      className={cn("relative overflow-hidden", state === "success" && "bg-adu-positive text-adu-background hover:bg-adu-positive/90 border-adu-positive", className)}
      {...props}
    >
      <span ref={idleRef} className="flex items-center justify-center gap-2" style={{ opacity: state === "idle" ? 1 : 0 }}>
        {children}
      </span>
      <span ref={processingRef} className="flex items-center justify-center gap-2 absolute inset-0" style={{ opacity: state === "processing" ? 1 : 0 }}>
        <span className="flex gap-1">
          <span className="w-1.5 h-1.5 bg-current rounded-full animate-pulse" style={{ animationDelay: "0ms" }} />
          <span className="w-1.5 h-1.5 bg-current rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
          <span className="w-1.5 h-1.5 bg-current rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
        </span>
        {processingText && <span className="ml-1">{processingText}</span>}
      </span>
      <span ref={successRef} className="flex items-center justify-center gap-2 absolute inset-0" style={{ opacity: state === "success" ? 1 : 0 }}>
        <Check className="w-4 h-4" />
        {successText && <span>{successText}</span>}
      </span>
    </Button>
  )
}


