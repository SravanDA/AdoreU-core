import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-[100px] w-full rounded-[20px] border border-adu-border bg-adu-surface hover:bg-adu-surface-hover px-4 py-3 text-body font-medium transition-all outline-none placeholder:text-adu-text-muted hover:border-adu-border-subtle focus-visible:border-adu-border-subtle focus-visible:ring-4 focus-visible:ring-adu-surface-hover disabled:cursor-not-allowed disabled:bg-adu-surface disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
