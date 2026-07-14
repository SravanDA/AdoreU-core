"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

import { cn } from "@/lib/utils"

function Popover({ ...props }: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

import { useRef, useEffect } from "react"
import { gsap } from "gsap"
import { luxuryEase, luxuryDuration } from "@/lib/motion"

const MotionPopup = React.forwardRef<HTMLDivElement, any>((props, ref) => {
  const innerRef = useRef<HTMLDivElement>(null)
  const combinedRef = React.useCallback((node: HTMLDivElement) => {
    innerRef.current = node
    if (typeof ref === 'function') ref(node)
    else if (ref) (ref as React.MutableRefObject<HTMLDivElement>).current = node
  }, [ref])

  useEffect(() => {
    const el = innerRef.current
    if (!el) return

    const animate = (open: boolean) => {
      if (open) {
        gsap.fromTo(el, { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: luxuryDuration.fluid, ease: luxuryEase.fluid, overwrite: true })
      } else {
        gsap.to(el, { opacity: 0, scale: 0.95, duration: luxuryDuration.exit, ease: "power2.in", overwrite: true })
      }
    }

    animate(el.hasAttribute("data-open"))

    const observer = new MutationObserver(() => animate(el.hasAttribute("data-open")))
    observer.observe(el, { attributes: true, attributeFilter: ["data-open"] })
    return () => observer.disconnect()
  }, [])

  return <div {...props} ref={combinedRef} />
})
MotionPopup.displayName = "MotionPopup"

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          render={<MotionPopup />}
          className={cn(
            "z-50 flex w-72 origin-(--transform-origin) flex-col gap-2.5 rounded-[20px] bg-adu-surface border border-adu-border p-2.5 text-[13px] font-medium tracking-wide text-adu-text shadow-xl outline-hidden duration-300 transition-opacity",
            className
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-0.5 text-[13px] font-medium tracking-wide", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("font-medium", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
