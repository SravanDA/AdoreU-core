"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { X, CreditCard, Smartphone, Banknote, Loader2, ArrowRight } from "lucide-react"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { toast } from "sonner"
import { calculateCheckoutIntelligenceAction, createInvoiceAction, recordPaymentAction, finalizeInvoiceAction } from "../actions/checkout.actions"
import { markAppointmentPaidAction } from "@/domains/scheduling/actions/appointment.actions"
import type { AppointmentDetail } from "@/domains/scheduling/types/appointment.types"
import { useWorkspaceId } from "@/lib/workspace-context"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  appointment: AppointmentDetail | null
  onComplete: () => void
  onOpenFullPOS: () => void
}

const PAY_METHODS = [
  { id: "cash", label: "Cash", icon: Banknote },
  { id: "card", label: "Card", icon: CreditCard },
  { id: "upi", label: "UPI", icon: Smartphone }
] as const

export function QuickCheckoutSheet({ open, onOpenChange, appointment, onComplete, onOpenFullPOS }: Props) {
  const [loading, setLoading] = useState(false)
  const [intelligence, setIntelligence] = useState<any>(null)
  const [selectedMethod, setSelectedMethod] = useState<string>("card")
  
  const { workspaceId: contextWorkspaceId } = useWorkspaceId ? { workspaceId: useWorkspaceId() } : { workspaceId: "demo-workspace" }

  useEffect(() => {
    if (open && appointment) {
      const runCalc = async () => {
        setLoading(true)
        const cart = appointment.appointmentServices.map(as => ({
          id: as.serviceId || as.id,
          name: as.service?.name || "Service",
          type: "service" as const,
          quantity: 1,
          price: Number(as.price),
          catalogPrice: Number((as as { service?: { price?: string | number } }).service?.price || as.price)
        }))
        
        const res = await calculateCheckoutIntelligenceAction(
          appointment.customerId || null,
          cart,
          "none",
          0
        )
        if (res.success) {
          setIntelligence(res.data)
        } else {
          toast.error("Failed to calculate total")
        }
        setLoading(false)
      }
      runCalc()
    } else {
      setIntelligence(null)
    }
  }, [open, appointment])

  async function handleSettle() {
    if (!appointment || !intelligence) return
    setLoading(true)
    
    try {
      const workspaceId = contextWorkspaceId
      const cart = appointment.appointmentServices.map(as => ({
        itemId: as.serviceId || as.id,
        itemName: as.service?.name || "Service",
        itemType: "service" as const,
        quantity: 1,
        unitPrice: Number(as.price),
        soldByStaffId: as.staff?.[0]?.staffId || appointment.primaryStaffId || ""
      }))

      const invoiceData = {
        workspaceId,
        customerId: appointment.customerId || "",
        items: cart,
        subtotal: intelligence.subtotal,
        discountAmount: intelligence.manualDiscountAmount,
        discountType: "none" as const,
        taxAmount: intelligence.taxAmount,
        grandTotal: intelligence.grandTotal,
        tipAmount: 0,
        tipAllocations: [],
        pricingSessionSnapshot: intelligence
      }

      const invoiceResult = await createInvoiceAction(appointment.id, invoiceData)
      if (!invoiceResult.success) throw new Error(invoiceResult.error)
      
      const invoiceId = invoiceResult.data.id

      const payRes = await recordPaymentAction({
        invoiceId,
        amount: intelligence.grandTotal,
        method: selectedMethod as "card" | "cash" | "upi"
      })
      if (!payRes.success) throw new Error(payRes.error)

      await finalizeInvoiceAction(invoiceId)
      await markAppointmentPaidAction(appointment.id)
      
      toast.success("Payment successful")
      onComplete()
    } catch (e: any) {
      toast.error(e.message || "Failed to settle payment")
    } finally {
      setLoading(false)
    }
  }

  if (!appointment) return null

  const fallbackSubtotal = appointment?.appointmentServices?.reduce((sum: number, s: any) => sum + Number(s.price || 0), 0) || 0
  const grandTotal = intelligence?.grandTotal ?? fallbackSubtotal

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent 
        side="right" 
        className="w-full sm:max-w-[420px] p-0 bg-adu-background border-l border-adu-border flex flex-col hide-scrollbar"
        showCloseButton={false}
      >
        <div className="p-6 pb-4 bg-adu-background flex items-center justify-between border-b border-adu-border/50 sticky top-0 z-20">
          <div>
            <h2 className="text-[20px] font-semibold text-adu-text flex items-center gap-2">
              Quick Checkout
            </h2>
            <p className="text-body text-adu-text-secondary mt-0.5">
              {appointment.customer?.fullName || "Walk-in"}
            </p>
          </div>
          <Button 
            variant="ghost" 
            onClick={() => onOpenChange(false)}
            className="w-10 h-10 rounded-full flex items-center justify-center text-adu-text hover:bg-adu-surface-hover shrink-0"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-adu-background flex flex-col gap-6">
          {/* Cart Summary */}
          <div className="bg-adu-surface border border-adu-border rounded-[16px] p-5">
            <h3 className="text-caption font-medium text-adu-text-secondary mb-4 uppercase tracking-wider">Services</h3>
            <div className="flex flex-col gap-4">
              {appointment.appointmentServices.map((svc: any) => (
                <div key={svc.id} className="flex justify-between items-start">
                  <div>
                    <p className="text-body font-medium text-adu-text">{svc.service?.name || "Service"}</p>
                    <p className="text-caption text-adu-text-secondary">{svc.durationMinutes} min</p>
                  </div>
                  <CurrencyDisplay amount={Number(svc.price)} className="text-body font-medium text-adu-text" />
                </div>
              ))}
            </div>

            <div className="w-full h-px bg-adu-border my-4" />

            <div className="flex justify-between items-center mb-2">
              <span className="text-body text-adu-text-secondary">Subtotal</span>
              <CurrencyDisplay amount={intelligence?.subtotal || 0} className="text-body text-adu-text-secondary" />
            </div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-body text-adu-text-secondary">Tax</span>
              <CurrencyDisplay amount={intelligence?.taxAmount || 0} className="text-body text-adu-text-secondary" />
            </div>
            
            <div className="flex justify-between items-center pt-2 border-t border-adu-border">
              <span className="text-subheading font-bold text-adu-text">Total</span>
              <CurrencyDisplay amount={grandTotal} className="text-subheading font-bold text-adu-text" />
            </div>
          </div>

          {/* Payment Methods */}
          <div>
            <h3 className="text-caption font-medium text-adu-text-secondary mb-3 uppercase tracking-wider">Payment Method</h3>
            <div className="grid grid-cols-3 gap-3">
              {PAY_METHODS.map(method => (
                <button
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id)}
                  className={`
                    flex flex-col items-center justify-center p-4 rounded-[12px] border transition-all
                    ${selectedMethod === method.id 
                      ? 'border-[#5C45FD] bg-[#5C45FD]/10 text-[#5C45FD]' 
                      : 'border-adu-border bg-adu-surface text-adu-text hover:bg-adu-surface-hover'
                    }
                  `}
                >
                  <method.icon className="w-6 h-6 mb-2" />
                  <span className="text-caption font-medium">{method.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-adu-border bg-adu-background flex flex-col gap-3">
          <Button
            onClick={handleSettle}
            disabled={loading || !intelligence || grandTotal === 0}
            className="w-full h-14 rounded-full bg-[#191919] hover:bg-[#262626] text-white flex items-center justify-center gap-2 text-subheading font-bold shadow-sm"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
              <>
                Settle <CurrencyDisplay amount={grandTotal} className="font-bold text-white" />
              </>
            )}
          </Button>

          <Button
            variant="ghost"
            onClick={() => {
              onOpenChange(false)
              onOpenFullPOS()
            }}
            className="w-full h-12 text-adu-text-secondary hover:text-adu-text flex items-center justify-center gap-2 transition-colors"
          >
            Open Full POS <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
