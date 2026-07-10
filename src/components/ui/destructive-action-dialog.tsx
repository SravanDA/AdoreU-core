"use client"

import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface DestructiveActionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  impact: string
  actionLabel: string
  onConfirm: () => void | Promise<void>
  isProcessing?: boolean
}

export function DestructiveActionDialog({
  open,
  onOpenChange,
  title,
  impact,
  actionLabel,
  onConfirm,
  isProcessing = false,
}: DestructiveActionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-adu-critical text-[1.2rem]">{title}</DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed text-white/70 mt-2">
            {impact}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-6 flex gap-3 sm:justify-end">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isProcessing}
            className="border-white/15 text-white hover:bg-white/[0.04] rounded-[20px] h-11 px-6 text-[11px] uppercase tracking-wider font-bold shadow-none transition-colors"
          >
            Cancel
          </Button>
          <Button
            variant="default"
            onClick={onConfirm}
            disabled={isProcessing}
            className="bg-adu-critical hover:bg-adu-critical/90 rounded-[20px] h-11 px-6 text-[11px] uppercase tracking-wider font-bold shadow-none transition-colors"
          >
            {isProcessing ? "Processing..." : actionLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
