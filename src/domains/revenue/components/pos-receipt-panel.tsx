"use client"

import React from "react"
import { Printer, Share2, CheckCircle2, CalendarPlus, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { toast } from "sonner"
import { addWeeks, format } from "date-fns"

export interface PosReceiptItem {
  name: string
  quantity: number
  price: number
  taxPercent?: number
}

export interface PosReceiptData {
  invoiceNumber: string
  date: string
  clientName?: string | null
  clientPhone?: string | null
  staffName?: string | null
  items: PosReceiptItem[]
  subtotal: number
  discountAmount?: number
  cgstAmount?: number
  sgstAmount?: number
  taxAmount?: number
  tipAmount?: number
  totalAmount: number
  amountPaid?: number
  changeDue?: number
  paymentMethods?: string[]
}

export interface PosReceiptPanelProps {
  receipt?: PosReceiptData | null
  onClose?: () => void
  onRebook?: () => void
}

export function PosReceiptPanel({ receipt, onClose, onRebook }: PosReceiptPanelProps) {
  if (!receipt) {
    return (
      <div className="p-8 text-center text-adu-text-secondary text-sm">
        No active receipt data to display.
      </div>
    )
  }

  const recommendedReturnDate = addWeeks(new Date(receipt.date || new Date()), 4)

  const handlePrint = () => {
    window.print()
  }

  const handleShareWhatsApp = () => {
    if (receipt.clientPhone) {
      const cleanPhone = receipt.clientPhone.replace(/\D/g, "")
      const msg = encodeURIComponent(
        `Thank you for visiting! Here is your receipt ${receipt.invoiceNumber} for ₹${receipt.totalAmount.toLocaleString()}. We look forward to seeing you again soon!`
      )
      window.open(`https://wa.me/${cleanPhone}?text=${msg}`, "_blank")
      toast.success("Opening WhatsApp message...")
    } else {
      navigator.clipboard.writeText(
        `Receipt ${receipt.invoiceNumber} - Total: ₹${receipt.totalAmount.toLocaleString()}`
      )
      toast.success("Receipt summary copied to clipboard")
    }
  }

  return (
    <div className="flex flex-col h-full bg-adu-surface border border-adu-border rounded-[16px] overflow-hidden">
      {/* Receipt Header Actions */}
      <div className="p-4 border-b border-adu-border bg-adu-surface0 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span className="font-medium text-adu-text text-sm">Transaction Receipt</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleShareWhatsApp} className="h-8 text-xs">
            <Share2 className="w-3.5 h-3.5 mr-1.5" />
            Share WhatsApp
          </Button>
          <Button variant="default" size="sm" onClick={handlePrint} className="h-8 text-xs bg-adu-neon text-white">
            <Printer className="w-3.5 h-3.5 mr-1.5" />
            Print
          </Button>
        </div>
      </div>

      {/* Printable Paper Receipt Area */}
      <div className="flex-1 p-6 overflow-y-auto font-mono text-xs text-adu-text space-y-4 bg-white/5">
        <div className="text-center border-b border-dashed border-adu-border pb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-adu-text">AdoreU Salon & Wellness</h2>
          <p className="text-[11px] text-adu-text-secondary">Luxury Care & Hospitality</p>
          <p className="text-[10px] text-adu-text-muted mt-1">Invoice: {receipt.invoiceNumber}</p>
          <p className="text-[10px] text-adu-text-muted">{new Date(receipt.date).toLocaleString()}</p>
        </div>

        {/* Client & Staff Info */}
        <div className="text-[11px] space-y-0.5 border-b border-dashed border-adu-border pb-3">
          <div className="flex justify-between">
            <span className="text-adu-text-secondary">Client:</span>
            <span className="font-semibold text-adu-text">{receipt.clientName || "Walk-In Guest"}</span>
          </div>
          {receipt.clientPhone && (
            <div className="flex justify-between">
              <span className="text-adu-text-secondary">Phone:</span>
              <span>{receipt.clientPhone}</span>
            </div>
          )}
          {receipt.staffName && (
            <div className="flex justify-between">
              <span className="text-adu-text-secondary">Served by:</span>
              <span>{receipt.staffName}</span>
            </div>
          )}
        </div>

        {/* Line Items */}
        <div className="space-y-2 border-b border-dashed border-adu-border pb-3">
          <div className="flex justify-between font-bold text-[10px] text-adu-text-muted uppercase">
            <span>Item</span>
            <span>Qty x Rate</span>
            <span>Amount</span>
          </div>
          {receipt.items.map((item, idx) => (
            <div key={idx} className="flex justify-between text-[11px]">
              <div className="max-w-[120px] truncate">{item.name}</div>
              <div className="text-adu-text-secondary">{item.quantity} x {item.price}</div>
              <div><CurrencyDisplay amount={item.price * item.quantity} /></div>
            </div>
          ))}
        </div>

        {/* Financial Summary */}
        <div className="space-y-1.5 text-[11px] border-b border-dashed border-adu-border pb-3">
          <div className="flex justify-between text-adu-text-secondary">
            <span>Subtotal:</span>
            <span><CurrencyDisplay amount={receipt.subtotal} /></span>
          </div>
          {(receipt.discountAmount ?? 0) > 0 && (
            <div className="flex justify-between text-rose-400">
              <span>Discount:</span>
              <span>-<CurrencyDisplay amount={receipt.discountAmount || 0} /></span>
            </div>
          )}
          {(receipt.taxAmount ?? 0) > 0 && (
            <>
              <div className="flex justify-between text-adu-text-secondary">
                <span>CGST (9%):</span>
                <span><CurrencyDisplay amount={(receipt.taxAmount || 0) / 2} /></span>
              </div>
              <div className="flex justify-between text-adu-text-secondary">
                <span>SGST (9%):</span>
                <span><CurrencyDisplay amount={(receipt.taxAmount || 0) / 2} /></span>
              </div>
            </>
          )}
          {(receipt.tipAmount ?? 0) > 0 && (
            <div className="flex justify-between text-emerald-400">
              <span>Staff Tip:</span>
              <span><CurrencyDisplay amount={receipt.tipAmount || 0} /></span>
            </div>
          )}
          <div className="flex justify-between text-xs font-bold text-adu-text pt-1 border-t border-adu-border/50">
            <span>Grand Total:</span>
            <span><CurrencyDisplay amount={receipt.totalAmount} /></span>
          </div>
        </div>

        {/* Tender & Change */}
        <div className="text-[11px] space-y-1 text-adu-text-secondary">
          <div className="flex justify-between">
            <span>Payment Method:</span>
            <span className="uppercase">{receipt.paymentMethods?.join(", ") || "CASH / MANUAL"}</span>
          </div>
          {(receipt.changeDue ?? 0) > 0 && (
            <div className="flex justify-between font-bold text-adu-text">
              <span>Change Returned:</span>
              <span><CurrencyDisplay amount={receipt.changeDue || 0} /></span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center text-[10px] text-adu-text-muted pt-2">
          <p>Thank you for choosing AdoreU!</p>
          <p>GST Inclusive Tax Invoice</p>
        </div>
      </div>

      {/* Lock In Next Visit Prompt */}
      {onRebook && (
        <div className="p-4 border-t border-adu-border bg-adu-surface0 flex items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-medium text-purple-400">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Lock In Next Visit</span>
            </div>
            <p className="text-[11px] text-adu-text-secondary truncate">
              Recommended: {format(recommendedReturnDate, "EEE, dd MMM")}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={onRebook}
            className="h-8 px-3 text-xs bg-purple-600 hover:bg-purple-500 text-white font-medium shrink-0"
          >
            <CalendarPlus className="w-3.5 h-3.5 mr-1.5" />
            Rebook Now
          </Button>
        </div>
      )}
    </div>
  )
}
