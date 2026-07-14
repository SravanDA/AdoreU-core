"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { CloseButton } from "@/components/ui/close-button"


function Sheet({ ...props }: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn("fixed inset-0 z-50 bg-adu-background/60 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-sm", className)}
      {...props}
    />
  )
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
  const side = props["data-side"] || "right"

  const getSlideFrom = () => {
    switch (side) {
      case "top":    return { y: "-100%", x: 0 }
      case "bottom": return { y: "100%",  x: 0 }
      case "left":   return { x: "-100%", y: 0 }
      default:       return { x: "100%",  y: 0 }
    }
  }

  useEffect(() => {
    const el = innerRef.current
    if (!el) return

    const animate = (open: boolean) => {
      if (open) {
        gsap.fromTo(el, { ...getSlideFrom(), opacity: 1 }, { x: 0, y: 0, opacity: 1, duration: luxuryDuration.fluid, ease: luxuryEase.fluid, overwrite: true })
      } else {
        gsap.to(el, { ...getSlideFrom(), opacity: 1, duration: luxuryDuration.exit, ease: "power2.in", overwrite: true })
      }
    }

    // Fire once on mount to set initial open state
    animate("data-open" in el.dataset || el.hasAttribute("data-open"))

    const observer = new MutationObserver(() => {
      animate(el.hasAttribute("data-open"))
    })
    observer.observe(el, { attributes: true, attributeFilter: ["data-open"] })
    return () => observer.disconnect()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div {...props} ref={combinedRef} />
})
MotionPopup.displayName = "MotionPopup"

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
}) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        // Base UI waits for CSS transitions to unmount. 
        // We supply a duration-300 so it gives Framer Motion exactly 300ms to exit.
        className={cn(
          "fixed z-50 flex flex-col gap-4 bg-adu-background bg-clip-padding text-[14px] font-medium tracking-wide text-adu-text border-none shadow-none duration-300 transition-opacity",
          "data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:rounded-t-[28px]",
          "data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:rounded-r-[28px]",
          "data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:rounded-l-[28px]",
          "data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:rounded-b-[28px]",
          className
        )}
        render={<MotionPopup />}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={<CloseButton className="absolute top-5 right-5 z-50" />}
          />
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-0.5 p-4", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(
        "font-heading text-[15px] leading-relaxed font-medium text-foreground",
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-[13px] font-medium tracking-wide text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
