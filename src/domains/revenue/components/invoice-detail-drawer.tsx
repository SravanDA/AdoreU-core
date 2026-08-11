"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { StatusBadge } from "@/components/ui/status-badge"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"
import { getInvoiceAction } from "../actions/checkout.actions"
import { Printer, RefreshCcw, Tag } from "lucide-react"
import { format } from "date-fns"
import { Thermal80mm } from "@/lib/print/thermal-templates"
import { ThermalRenderer } from "@/lib/print/print-service"
import { RequirePermission } from "@/lib/permissions"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoiceId: string | null
}

export function InvoiceDetailDrawer({ open, onOpenChange, invoiceId }: Props) {
  const [invoice, setInvoice] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (open && invoiceId) {
      setLoading(true)
      getInvoiceAction(invoiceId).then((res) => {
        if (res.success) {
          setInvoice(res.data)
        }
        setLoading(false)
      })
    } else {
      setInvoice(null)
    }
  }, [open, invoiceId])

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false} className="fixed inset-0 flex flex-row gap-0 h-full outline-none bg-transparent p-0 justify-end !w-full">
        <div className="w-[450px] h-full flex flex-col p-0 bg-adu-background border-l border-transparent bg-clip-padding  will-change-transform relative">
        {!invoice || loading ? (
          <div className="p-6">Loading invoice details...</div>
        ) : (
          <>
            <SheetHeader className="p-6 border-b border-adu-border shrink-0">
              <div className="flex items-start justify-between">
                <div>
                  <SheetTitle className="text-heading text-adu-text">Invoice #{invoice.ref || invoice.id.slice(-6).toUpperCase()}</SheetTitle>
                  <SheetDescription className="text-body2 text-adu-text-secondary mt-1">
                    {invoice.createdAt ? format(new Date(invoice.createdAt), "dd MMM yyyy, hh:mm a") : ""}
                  </SheetDescription>
                </div>
                <StatusBadge status={invoice.status} />
              </div>
              <div className="flex gap-2 mt-6">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => ThermalRenderer.printReceipt()}>
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
                {invoice.status === "paid" && (
                  <RequirePermission code="billing:billing_controls.bill_edit">
                    <Button variant="outline" size="sm" className="flex-1 hover:text-coral-red hover:bg-coral-red/10 border-adu-border">
                      <RefreshCcw className="w-4 h-4 mr-2" />
                      Refund
                    </Button>
                  </RequirePermission>
                )}
              </div>
            </SheetHeader>

            <div className="p-6 flex-1 overflow-y-auto space-y-6">
              {/* Customer */}
              <div>
                <h3 className="text-caption2 text-adu-text-secondary mb-3">Customer</h3>
                <div className="flex items-center justify-between p-3 rounded-md border border-adu-border">
                  <span className="text-body2 text-adu-text font-medium">{invoice.customer?.fullName || "Quick Sale"}</span>
                  <span className="text-caption2 text-adu-text-secondary">{invoice.customer?.phone || ""}</span>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="text-caption2 text-adu-text-secondary mb-3">Items</h3>
                <div className="space-y-3">
                  {invoice.items?.map((item: any) => (
                    <div key={item.id} className="flex justify-between items-start">
                      <div>
                        <span className="text-body2 text-adu-text block">{item.itemName}</span>
                        <span className="text-caption2 text-adu-text-secondary">{item.quantity} x <CurrencyDisplay amount={item.unitPrice} /></span>
                        {item.soldByStaff?.fullName && (
                          <span className="text-[11px] text-adu-text-muted block mt-0.5">by {item.soldByStaff.fullName}</span>
                        )}
                      </div>
                      <span className="text-body2 text-adu-text font-medium"><CurrencyDisplay amount={item.totalPrice} /></span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="border-t border-adu-border pt-4 space-y-2">
                <div className="flex justify-between text-body2">
                  <span className="text-adu-text-secondary">Subtotal</span>
                  <span className="text-adu-text"><CurrencyDisplay amount={invoice.subtotal} /></span>
                </div>
                {Number(invoice.totalDiscount) > 0 && (
                  <div className="flex justify-between text-body2 text-primary">
                    <span className="flex items-center gap-1"><Tag className="w-3 h-3" /> Discount</span>
                    <span>-<CurrencyDisplay amount={invoice.totalDiscount} /></span>
                  </div>
                )}
                {Number(invoice.totalTax) > 0 && (
                  <div className="flex justify-between text-body2">
                    <span className="text-adu-text-secondary">Tax</span>
                    <span className="text-adu-text"><CurrencyDisplay amount={invoice.totalTax} /></span>
                  </div>
                )}
                <div className="flex justify-between text-subtitle1 pt-2 border-t border-adu-border">
                  <span className="text-adu-text">Total</span>
                  <span className="text-adu-text"><CurrencyDisplay amount={invoice.totalAmount} /></span>
                </div>
              </div>

              {/* Payments */}
              {invoice.payments && invoice.payments.length > 0 && (
                <div className="border-t border-adu-border pt-4">
                  <h3 className="text-caption2 text-adu-text-secondary mb-3">Payments</h3>
                  <div className="space-y-2">
                    {invoice.payments.map((p: any) => (
                      <div key={p.id} className="flex justify-between text-body2">
                        <span className="text-adu-text capitalize">{p.method}</span>
                        <span className="text-adu-text font-medium"><CurrencyDisplay amount={p.amount} /></span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            {invoice && (
              <Thermal80mm 
                data={{
                  invoiceNumber: invoice.invoiceNumber,
                  date: new Date(invoice.createdAt).toLocaleDateString(),
                  business: { brandName: "AdoreU Salon" },
                  guest: { name: invoice.customer?.fullName || "Quick Sale Guest", phone: invoice.customer?.phone || "" },
                  items: invoice.items?.map((i: any) => ({
                    name: i.itemName,
                    quantity: i.quantity,
                    price: Number(i.unitPrice),
                    total: Number(i.totalPrice)
                  })) || [],
                  subtotal: Number(invoice.subtotal),
                  discount: Number(invoice.discountAmount),
                  total: Number(invoice.totalAmount)
                }}
              />
            )}
          </>
        )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
