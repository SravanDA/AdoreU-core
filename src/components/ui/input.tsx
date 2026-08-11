"use client"

import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, value, ...props }: React.ComponentProps<"input">) {
  // For number inputs, treat 0 as blank so placeholders can show
  const displayValue = type === "number" && (value === 0 || value === "0") ? "" : value;
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      render={<input />}
      value={displayValue}
      className={cn(
        "h-8 w-full min-w-0 rounded-[12px] border border-adu-border bg-adu-surface hover:bg-adu-surface-hover px-4 py-2 text-body font-medium transition-[color,background-color,border-color,box-shadow] duration-150 outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-caption file:font-medium file:text-adu-text placeholder:text-adu-text-muted hover:border-adu-border-subtle focus-visible:border-adu-border-subtle focus-visible:ring-4 focus-visible:ring-adu-surface-hover disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-adu-surface disabled:opacity-50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [-moz-appearance:_textfield]",
        className
      )}
      {...props}
    />
  )
}

export { Input }
