import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-none border border-white/[0.08] bg-transparent px-2.5 py-2 text-[15px] leading-relaxed transition-colors outline-none placeholder:text-white/40 focus-visible:border-white/[0.2] focus-visible:ring-1 focus-visible:ring-white/[0.1] disabled:cursor-not-allowed disabled:bg-white/[0.02] disabled:opacity-50 md:text-[13px] font-medium tracking-wide",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
