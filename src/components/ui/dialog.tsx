"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { CloseButton } from "@/components/ui/close-button"


function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-adu-background/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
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

  useEffect(() => {
    const el = innerRef.current
    if (!el) return

    const animate = (open: boolean) => {
      if (open) {
        gsap.fromTo(el, { opacity: 0, scale: 0.96, y: 8, xPercent: -50, yPercent: -50 }, { opacity: 1, scale: 1, y: 0, xPercent: -50, yPercent: -50, duration: luxuryDuration.fluid, ease: luxuryEase.fluid, overwrite: true })
      } else {
        gsap.to(el, { opacity: 0, scale: 0.96, y: 8, xPercent: -50, yPercent: -50, duration: luxuryDuration.exit, ease: "power2.in", overwrite: true })
      }
    }

    animate(el.hasAttribute("data-open"))

    const observer = new MutationObserver(() => {
      animate(el.hasAttribute("data-open"))
    })
    observer.observe(el, { attributes: true, attributeFilter: ["data-open"] })
    return () => observer.disconnect()
  }, [])

  return <div {...props} ref={combinedRef} />
})
MotionPopup.displayName = "MotionPopup"

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        // Base UI waits for CSS transitions to unmount. 
        // We supply a duration-300 so it gives Framer Motion exactly 300ms to exit.
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-[28px] bg-adu-background border border-adu-border p-6 text-[14px] font-medium tracking-wide text-adu-text shadow-2xl outline-none sm:max-w-sm duration-300 transition-opacity",
          className
        )}
        render={<MotionPopup />}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={<CloseButton className="absolute top-5 right-5 z-50" />}
          />
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-6 -mb-6 flex flex-col-reverse gap-2 rounded-b-[28px] border-t border-adu-border bg-adu-surface p-6 sm:flex-row sm:justify-end mt-4",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          Close
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-heading text-[15px] leading-relaxed leading-none font-medium",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-[13px] font-medium tracking-wide text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
