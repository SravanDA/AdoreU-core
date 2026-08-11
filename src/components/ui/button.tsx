"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button relative overflow-hidden inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding font-button2 tracking-tight whitespace-nowrap transition-[color,background-color,border-color,opacity] duration-150 outline-none select-none active:scale-[0.97] hover:scale-[1.015] focus-visible:border-adu-border focus-visible:ring-1 focus-visible:ring-white/[0.1] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:stroke-[1.5]",
  {
    variants: {
      variant: {
        default: "bg-adu-text text-adu-background border-transparent hover:opacity-90 active:opacity-100",
        outline:
          "border border-adu-border bg-transparent text-adu-text hover:bg-adu-surface-hover active:bg-adu-surface-active",
        secondary:
          "border border-adu-border bg-transparent text-adu-text hover:bg-adu-surface-hover active:bg-adu-surface-active",
        ghost:
          "bg-transparent text-adu-text hover:bg-adu-surface-hover active:bg-adu-surface-active",
        accent:
          "bg-adu-neon text-white border-transparent hover:opacity-90 active:opacity-100",
        destructive:
          "bg-adu-critical text-adu-text hover:bg-adu-critical/90 active:bg-adu-critical/80",
        link: "underline-offset-4 hover:underline text-adu-text",
      },
      size: {
        default:
          "h-10 gap-2 px-6 font-button2 rounded-full [&_svg:not([class*='size-'])]:size-5",
        xs: "h-10 gap-1.5 px-4 text-[12px] uppercase tracking-tight rounded-full [&_svg:not([class*='size-'])]:size-4",
        sm: "h-10 gap-2 px-4 text-[13px] font-medium rounded-full [&_svg:not([class*='size-'])]:size-5",
        lg: "h-10 gap-2 px-8 font-button1 rounded-full [&_svg:not([class*='size-'])]:size-6",
        icon: "size-10 rounded-full flex items-center justify-center [&_svg:not([class*='size-'])]:size-5",
        "icon-xs":
          "size-10 rounded-full flex items-center justify-center [&_svg:not([class*='size-'])]:size-4",
        "icon-sm":
          "size-10 rounded-full flex items-center justify-center [&_svg:not([class*='size-'])]:size-4",
        "icon-lg": "size-10 rounded-full flex items-center justify-center [&_svg:not([class*='size-'])]:size-6",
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
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
