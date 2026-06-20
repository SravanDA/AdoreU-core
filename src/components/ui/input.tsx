import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-none border border-white/[0.08] bg-transparent px-2.5 py-1 text-[15px] leading-relaxed transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-[13px] font-medium tracking-wide file:font-medium file:text-white placeholder:text-white/40 focus-visible:border-white/[0.2] focus-visible:ring-1 focus-visible:ring-white/[0.1] disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-white/[0.02] disabled:opacity-50 md:text-[13px] font-medium tracking-wide",
        className
      )}
      {...props}
    />
  )
}

export { Input }
