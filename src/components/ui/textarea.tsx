import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-[56px] w-full rounded-[4px] border border-adu-border bg-transparent px-4 py-3 text-[16px] leading-relaxed transition-all outline-none placeholder:text-adu-text/50 hover:border-adu-text focus-visible:border-2 focus-visible:border-adu-text focus-visible:ring-0 disabled:cursor-not-allowed disabled:bg-adu-surface disabled:opacity-50 font-normal tracking-wide",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
