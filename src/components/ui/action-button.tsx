"use client"

// AdoreU — Action Button
// A premium button wrapper that handles async loading states.
// Eliminates standard "spinners" in buttons.

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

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

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!onClick || state !== "idle" || disabled) return
    setState("processing")
    try {
      await onClick(e)
      if (!mounted.current) return
      setState("success")
      setTimeout(() => { if (mounted.current) setState("idle") }, successDuration)
    } catch {
      if (!mounted.current) return
      setState("idle")
    }
  }

  return (
    <Button
      onClick={handleClick}
      disabled={disabled || state === "processing"}
      className={cn("relative overflow-hidden", state === "success" && "bg-adu-positive text-adu-background hover:bg-adu-positive/90 border-adu-positive", className)}
      {...props}
    >
      <span
        className={cn(
          "flex items-center justify-center gap-2 transition-all duration-200",
          state === "idle" ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
        )}
      >
        {children}
      </span>
      <span
        className={cn(
          "flex items-center justify-center gap-2 absolute inset-0 transition-all duration-200",
          state === "processing" ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        )}
      >
        <span className="flex gap-1">
          <span className="w-1.5 h-1.5 bg-current rounded-full animate-pulse" style={{ animationDelay: "0ms" }} />
          <span className="w-1.5 h-1.5 bg-current rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
          <span className="w-1.5 h-1.5 bg-current rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
        </span>
        {processingText && <span className="ml-1">{processingText}</span>}
      </span>
      <span
        className={cn(
          "flex items-center justify-center gap-2 absolute inset-0 transition-all duration-200",
          state === "success" ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        )}
      >
        <Check className="w-4 h-4" />
        {successText && <span>{successText}</span>}
      </span>
    </Button>
  )
}
