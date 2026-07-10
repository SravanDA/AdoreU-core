"use client"

import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { motion } from "framer-motion"
import { luxuryPhysics } from "@/lib/motion"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      render={<motion.input whileFocus={{ backgroundColor: "rgba(255,255,255,0.04)" }} transition={luxuryPhysics.snappy} />}
      className={cn(
        "h-11 w-full min-w-0 rounded-[12px] border border-white/15 bg-white/5 px-4 py-2 text-[14px] leading-relaxed transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-[13px] font-medium tracking-wide file:font-medium file:text-white placeholder:text-white/30 focus-visible:border-white/[0.15] focus-visible:ring-1 focus-visible:ring-white/[0.08] disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-white/[0.02] disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
