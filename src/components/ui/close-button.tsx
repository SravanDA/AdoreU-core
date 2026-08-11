import * as React from "react"
import { XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export const CloseButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn("w-6 h-6 rounded-full border border-adu-border flex items-center justify-center hover:bg-adu-surface-hover hover:scale-105 active:scale-90 transition-[color,background-color,transform] duration-150 shrink-0", className )} 
        {...(props as any)} 
      > 
        <XIcon className="w-5 h-5" />
        <span className="sr-only">Close</span>
      </button>
    )
  }
)
CloseButton.displayName = "CloseButton"
