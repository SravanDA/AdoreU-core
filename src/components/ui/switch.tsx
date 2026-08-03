"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

import { cn } from "@/lib/utils"


function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      render={<button />}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-[20px] border border-transparent transition-colors outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-[32px] data-[size=default]:w-[52px] data-[size=sm]:h-[24px] data-[size=sm]:w-[40px] dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:bg-adu-neon text-white border-transparent data-unchecked:bg-foreground/[0.1] dark:data-unchecked:bg-foreground/[0.1] data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block rounded-[20px] bg-adu-background ring-0 group-data-[size=default]/switch:size-6 group-data-[size=sm]/switch:size-4",
          // Use CSS transition for the translation to keep it simple, but use a fast spring equivalent
          "transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
          "group-data-[size=default]/switch:data-checked:translate-x-[24px] group-data-[size=sm]/switch:data-checked:translate-x-[20px]",
          "group-data-[size=default]/switch:data-unchecked:translate-x-[4px] group-data-[size=sm]/switch:data-unchecked:translate-x-[2px]"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
