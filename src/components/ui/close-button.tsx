import * as React from "react"
import { XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export const CloseButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn("w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors shrink-0", className )} {...props} > <XIcon className="w-5 h-5" />
        <span className="sr-only">Close</span>
      </button>
    )
  }
)
CloseButton.displayName = "CloseButton"
