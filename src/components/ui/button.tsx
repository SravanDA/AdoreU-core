"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { useRef } from "react"
import { gsap } from "gsap"
import { luxuryEase, luxuryDuration } from "@/lib/motion"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button relative overflow-hidden inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding font-button2 tracking-wide whitespace-nowrap transition-colors outline-none select-none focus-visible:border-adu-border focus-visible:ring-1 focus-visible:ring-white/[0.1] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:stroke-[1.5]",
  {
    variants: {
      variant: {
        default: "bg-white text-[#191919] hover:bg-[#E6E6E6] active:bg-[#CCCCCC] shadow-sm",
        outline:
          "border border-adu-border bg-transparent text-adu-text hover:bg-white/10 active:bg-white/15",
        secondary:
          "bg-[#262626] text-adu-text hover:bg-[#333333] active:bg-[#404040]",
        ghost:
          "bg-transparent text-adu-text hover:bg-white/10 active:bg-white/15",
        destructive:
          "bg-adu-critical text-adu-text hover:bg-adu-critical/90 active:bg-adu-critical/80 shadow-sm",
        link: "underline-offset-4 hover:underline text-adu-text",
      },
      size: {
        default:
          "h-10 gap-2 px-6 font-button2 rounded-full [&_svg:not([class*='size-'])]:size-4.5",
        xs: "h-8 gap-1.5 px-3 text-[12px] uppercase tracking-widest rounded-full [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 gap-2 px-4 text-[13px] font-medium rounded-full [&_svg:not([class*='size-'])]:size-4",
        lg: "h-12 gap-2 px-8 font-button1 rounded-full [&_svg:not([class*='size-'])]:size-5",
        icon: "size-10 rounded-full flex items-center justify-center [&_svg:not([class*='size-'])]:size-5",
        "icon-xs":
          "size-8 rounded-full flex items-center justify-center [&_svg:not([class*='size-'])]:size-4",
        "icon-sm":
          "size-10 rounded-full flex items-center justify-center",
        "icon-lg": "size-12 rounded-full flex items-center justify-center [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  const ref = useRef<HTMLButtonElement>(null)
  return (
    <ButtonPrimitive
      ref={ref}
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      onMouseEnter={() => gsap.to(ref.current, { scale: 1.015, duration: luxuryDuration.snappy, ease: luxuryEase.snappy, overwrite: true })}
      onMouseLeave={() => gsap.to(ref.current, { scale: 1, duration: luxuryDuration.snappy, ease: luxuryEase.snappy, overwrite: true })}
      onMouseDown={() => gsap.to(ref.current, { scale: 0.97, duration: 0.1, ease: "power2.out", overwrite: true })}
      onMouseUp={() => gsap.to(ref.current, { scale: 1.015, duration: luxuryDuration.snappy, ease: luxuryEase.snappy, overwrite: true })}
      {...props}
    />
  )
}

export { Button, buttonVariants }
