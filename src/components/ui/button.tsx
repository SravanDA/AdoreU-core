"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { motion } from "framer-motion"
import { luxuryPhysics } from "@/lib/motion"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding font-button2 tracking-wide whitespace-nowrap transition-colors outline-none select-none focus-visible:border-white/[0.2] focus-visible:ring-1 focus-visible:ring-white/[0.1] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:stroke-[1.5]",
  {
    variants: {
      variant: {
        default: "bg-white hover:bg-gray-200 text-slate-900",
        outline:
          "border-white/15 bg-transparent hover:bg-white/[0.04] aria-expanded:bg-white/[0.04] text-white",
        secondary:
          "bg-white/[0.04] hover:bg-white/[0.08] aria-expanded:bg-white/[0.04] text-white",
        ghost:
          "hover:bg-white/[0.04] aria-expanded:bg-white/[0.04] text-white",
        destructive:
          "bg-adu-critical hover:bg-adu-critical/90 focus-visible:border-adu-critical/40 text-white",
        link: " underline-offset-4 hover:underline text-white",
      },
      size: {
        default:
          "h-10 gap-2 px-5 font-button2 in-data-[slot=button-group]:rounded-full has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4 [&_svg:not([class*='size-'])]:size-4",
        xs: "h-8 gap-1.5 rounded-full px-3 text-[12px] uppercase tracking-widest in-data-[slot=button-group]:rounded-full has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 gap-2 px-4 text-[13px] font-medium in-data-[slot=button-group]:rounded-full has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3 [&_svg:not([class*='size-'])]:size-4",
        lg: "h-12 gap-3 px-8 font-button1 has-data-[icon=inline-end]:pr-6 has-data-[icon=inline-start]:pl-6",
        icon: "size-12 rounded-full [&_svg:not([class*='size-'])]:size-5",
        "icon-xs":
          "size-8 rounded-full in-data-[slot=button-group]:rounded-full [&_svg:not([class*='size-'])]:size-4",
        "icon-sm":
          "size-10 rounded-full in-data-[slot=button-group]:rounded-full",
        "icon-lg": "size-14 rounded-full [&_svg:not([class*='size-'])]:size-6",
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
  return (
    <ButtonPrimitive
      data-slot="button"
      render={
        <motion.button 
          whileHover={{ scale: 1.015 }} 
          whileTap={{ scale: 0.98 }} 
          transition={luxuryPhysics.snappy} 
        />
      }
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
