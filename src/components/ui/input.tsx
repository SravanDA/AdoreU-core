"use client"

import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { luxuryPhysics } from "@/lib/motion"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      render={<input />}
      className={cn(
        "h-14 w-full min-w-0 rounded-[4px] border border-adu-border bg-transparent px-4 py-2 text-[16px] leading-relaxed transition-all outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-[14px] font-normal tracking-wide file:font-medium file:text-adu-text placeholder:text-adu-text/50 hover:border-adu-text focus-visible:border-2 focus-visible:border-adu-text focus-visible:ring-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-adu-surface disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
