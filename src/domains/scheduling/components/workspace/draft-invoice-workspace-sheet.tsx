"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { ActionButton } from "@/components/ui/action-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FileText, ArrowRight, Check, Tag, CreditCard, Receipt } from "lucide-react"
import { calculateCheckoutIntelligenceAction, createInvoiceAction, finalizeInvoiceAction, recordPaymentAction } from "@/domains/revenue/actions/checkout.actions"
import { markAppointmentPaidAction } from "@/domains/scheduling/actions/appointment.actions"
import { verifyPinAction } from "@/platform/identity/actions/pin.actions"
import { PinEntryDialog } from "@/platform/identity/components/pin-entry-dialog"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { toast } from "sonner"
import { CurrencyDisplay } from "@/components/ui/currency-display"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  appointment: any
  onComplete: () => void
}

const PAY_METHODS = [
  { key: "cash", label: "Cash", icon: "💵" },
  { key: "card", label: "Card", icon: "💳" },
  { key: "upi", label: "UPI", icon: "📱" },
] as const

export function DraftInvoiceWorkspaceSheet({ open, onOpenChange, appointment, onComplete }: Props) {
  const [loading, setLoading] = useState(false)
  const [intelligence, setIntelligence] = useState<any>(null)
  
  const [discountValue, setDiscountValue] = useState<number>(0)
  const [discountType, setDiscountType] = useState<"none" | "fixed" | "percentage">("none")
  const [payments, setPayments] = useState<{ method: string; amount: number }[]>([])
  
  const [settlementView, setSettlementView] = useState(false)
  const [pinOpen, setPinOpen] = useState(false)
  const [pendingDiscountValue, setPendingDiscountValue] = useState<{ type: "fixed" | "percentage", value: number } | null>(null)
  const [staffList, setStaffList] = useState<any[]>([])

  useEffect(() => {
    if (open) {
      listTeamMembersAction({}).then(res => res.success && setStaffList(res.data))
    }
  }, [open])
  
  const cart = appointment?.appointmentServices?.map((as: any) => ({
    id: as.service.id || as.serviceId,
    name: as.service.name || "Service",
    price: Number(as.price),
    type: "service",
    quantity: 1,
    staffId: as.staff?.id || as.staffId,
    staffName: as.staff?.fullName || "Unassigned"
  })) || []

  useEffect(() => {
    if (open && appointment) {
      setSettlementView(false)
      setPayments([])
      setDiscountType("none")
      setDiscountValue(0)
    }
  }, [open, appointment])

  useEffect(() => {
    if (!open || !appointment) return
    const timer = setTimeout(async () => {
      const res = await calculateCheckoutIntelligenceAction(
        appointment.customerId || null, 
        cart, 
        discountType, 
        discountValue
      )
      if (res.success) setIntelligence(res.data)
    }, 300)
    return () => clearTimeout(timer)
  }, [open, appointment, discountType, discountValue])

  const subtotal = intelligence?.subtotal || 0
  const discountAmount = intelligence?.manualDiscountAmount || 0
  const packageSavings = intelligence?.packageSavings || 0
  const membershipSavings = intelligence?.membershipSavings || 0
  const taxAmount = intelligence?.taxAmount || 0
  const grandTotal = intelligence?.grandTotal || 0
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)
  const balanceDue = Math.max(0, grandTotal - totalPaid)

  function addPayment(method: string, amount: number) {
    if (amount <= 0) return
    setPayments(prev => {
      const ex = prev.find(p => p.method === method)
      if (ex) return prev.map(p => p.method === method ? { ...p, amount: p.amount + amount } : p)
      return [...prev, { method, amount }]
    })
  }

  function removePayment(method: string) {
    setPayments(prev => prev.filter(p => p.method !== method))
  }

  async function executeSettlement() {
    if (cart.length === 0 || balanceDue > 0) return
    setLoading(true)

    const items = cart.map((c: any) => ({
      itemType: c.type,
      itemId: c.id,
      itemName: c.name,
      quantity: c.quantity,
      unitPrice: Number(c.price),
      soldByStaffId: c.staffId,
    }))

    const createRes = await createInvoiceAction(appointment.id, {
      customerId: appointment.customerId,
      items,
      discountType,
      discountValue,
      tipAllocations: [],
      packageRedemptions: intelligence?.packageRedemptions || [],
      membershipUsages: intelligence?.membershipUsages || [],
    })

    if (createRes.success) {
      const invId = (createRes.data as { id: string }).id
      await finalizeInvoiceAction(invId)
      
      for (const p of payments) {
        await recordPaymentAction({
          invoiceId: invId,
          amount: p.amount,
          method: (["membership", "gift_card", "custom"].includes(p.method) ? "other" : p.method) as "cash" | "card" | "upi" | "wallet" | "bank_transfer" | "other",
        })
      }

      await markAppointmentPaidAction(appointment.id)
      
      toast.success("Transaction completed successfully")
      onOpenChange(false)
      onComplete()
    } else {
      toast.error(createRes.error || "Failed to create invoice")
    }
    setLoading(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[450px] sm:max-w-md p-0 bg-adu-background flex flex-col">
        <div className="flex flex-col h-full overflow-hidden relative">
          
          {/* Header */}
          <div className="h-16 px-6 flex items-center justify-between border-b border-adu-border shrink-0 bg-adu-surface/10">
            <h2 className="text-subheading font-semibold text-adu-text tracking-tight flex items-center gap-2">
              <Receipt className="w-4 h-4 text-adu-text-secondary" />
              Draft Invoice
            </h2>
            {appointment?.customer?.type && (
              <span className="text-caption2 font-medium text-adu-text-secondary bg-adu-surface px-2 py-1 rounded-[20px]">{appointment.customer.type}</span>
            )}
          </div>

          {/* Cart Breakdown */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <h3 className="text-micro font-medium text-adu-text-muted uppercase tracking-wider mb-2">Services & Items</h3>
            <div className="space-y-3">
              {cart.map((item: any, i: number) => {
                const isRedeemed = intelligence?.packageRedemptions?.some((r: any) => r.serviceId === item.id)
                return (
                  <div key={i} className="flex justify-between items-start bg-adu-surface border border-adu-border p-4 rounded-[20px]">
                    <div>
                      <h4 className="text-body text-adu-text font-semibold">{item.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-micro text-adu-text-muted uppercase">{item.staffName}</span>
                        {isRedeemed && (
                          <span className="text-micro text-adu-positive bg-adu-positive/10 px-1.5 py-0.5 rounded-[20px] uppercase font-semibold">
                            Package Use
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      {isRedeemed ? (
                        <>
                          <p className="text-caption text-adu-text-muted line-through"><CurrencyDisplay amount={(item.price).toLocaleString()} /></p>
                          <p className="text-subheading text-adu-text font-semibold"><CurrencyDisplay amount={0} /></p>
                        </>
                      ) : (
                        <p className="text-subheading text-adu-text font-semibold"><CurrencyDisplay amount={(item.price).toLocaleString()} /></p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Calculations Area */}
            <div className="mt-8 space-y-3 pt-6 border-t border-adu-border">
              <div className="flex justify-between text-caption text-adu-text-secondary">
                <span>Subtotal</span>
                <span className="font-medium text-adu-text"><CurrencyDisplay amount={subtotal.toLocaleString()} /></span>
              </div>
              
              {packageSavings > 0 && (
                <div className="flex justify-between text-caption text-adu-positive">
                  <span>Package Redemptions</span>
                  <span className="font-medium">- <CurrencyDisplay amount={packageSavings.toLocaleString()} /></span>
                </div>
              )}
              
              {membershipSavings > 0 && (
                <div className="flex justify-between text-caption text-adu-periwinkle">
                  <span>{intelligence?.membershipDescription || 'Membership Discount'}</span>
                  <span className="font-medium">- <CurrencyDisplay amount={membershipSavings.toLocaleString()} /></span>
                </div>
              )}

              <div className="flex justify-between text-caption text-adu-text-secondary group">
                <span className="flex items-center gap-1.5 cursor-pointer hover:text-adu-text transition-colors" onClick={() => {
                  if (discountType !== "none") {
                    setDiscountType("none")
                    setDiscountValue(0)
                  }
                }}>
                  <Tag className="w-3 h-3" /> Manual Discount
                </span>
                {discountType !== "none" ? (
                  <div className="flex items-center gap-2">
                    <Input 
                      type="number" 
                      value={discountValue || ""} 
                      onChange={e => setDiscountValue(Number(e.target.value))} 
                      className="w-16 h-6 text-caption2 bg-adu-surface border border-adu-border text-right px-1"
                    />
                    <span className="text-caption font-medium text-adu-rose w-14 text-right">- <CurrencyDisplay amount={discountAmount.toLocaleString()} /></span>
                  </div>
                ) : (
                  <span className="text-caption2 text-adu-text/30 group-hover:text-adu-text transition-colors cursor-pointer" onClick={() => {
                    setPendingDiscountValue({ type: "fixed", value: 0 })
                    setPinOpen(true)
                  }}>Add</span>
                )}
              </div>

              <div className="flex justify-between text-caption text-adu-text-secondary pt-2 border-t border-adu-border mb-1">
                <span className="flex items-center gap-1.5">Taxes</span>
                <span className="font-medium text-adu-text"><CurrencyDisplay amount={taxAmount.toLocaleString(undefined, {maximumFractionDigits: 0})} /></span>
              </div>
            </div>

            <div className="flex justify-between items-end pt-5 border-t border-adu-border">
              <div>
                <p className="text-caption2 text-adu-text-muted font-medium uppercase tracking-wider mb-1">Total Due</p>
                <span className="text-xl font-semibold text-adu-text tracking-tight leading-none">
                  <CurrencyDisplay amount={grandTotal.toLocaleString(undefined, {maximumFractionDigits: 0})} />
                </span>
              </div>
            </div>
          </div>

          {/* Settle Action */}
          <div className="p-6 bg-adu-surface/20 shrink-0 border-t border-adu-border">
            <ActionButton
              onClick={() => setSettlementView(true)}
              className="w-full h-14 rounded-[20px] bg-adu-periwinkle text-adu-background font-semibold text-subheading hover:opacity-90 transition-all  -periwinkle/10"
            >
              Proceed to Payment →
            </ActionButton>
          </div>

          {/* Slide-over Settlement View */}
          <div className={`absolute inset-0 bg-adu-background border-l border-adu-border z-10 flex flex-col transition-transform duration-300 ${settlementView ? 'translate-x-0' : 'translate-x-full'}`}>
             <div className="p-6 border-b border-adu-border bg-adu-surface/10 shrink-0">
                <Button onClick={() => setSettlementView(false)} className="text-caption2 text-adu-text-secondary hover:text-adu-text mb-6 text-left flex items-center gap-2 transition-colors">
                  <ArrowRight className="w-3 h-3 rotate-180" /> Back to Draft
                </Button>
                <p className="text-caption text-adu-text-secondary uppercase tracking-wider font-medium mb-1">Record Settlement</p>
                <h3 className="text-xl font-semibold text-adu-text tracking-tight leading-none mb-1">
                  <CurrencyDisplay amount={balanceDue.toLocaleString(undefined, {maximumFractionDigits: 0})} />
                </h3>
                <p className="text-caption text-adu-text-muted">Remaining Balance</p>
             </div>

             <div className="flex-1 overflow-y-auto p-6 space-y-3">
               {/* Active Payments List */}
               {payments.length > 0 && (
                 <div className="mb-6 space-y-2">
                   {payments.map(p => (
                     <div key={p.method} className="flex justify-between items-center bg-adu-surface border border-adu-border p-3 rounded-[20px]">
                       <span className="text-caption font-medium text-adu-text capitalize flex items-center gap-2">
                         <Check className="w-3 h-3 text-adu-positive" />
                         {p.method}
                       </span>
                       <div className="flex items-center gap-3">
                         <span className="text-body font-semibold text-adu-text"><CurrencyDisplay amount={p.amount.toLocaleString()} /></span>
                         <Button onClick={() => removePayment(p.method)} className="text-micro text-adu-text/30 hover:text-adu-critical underline">Remove</Button>
                       </div>
                     </div>
                   ))}
                 </div>
               )}

               {/* Payment Controls */}
               {balanceDue > 0 && PAY_METHODS.filter(m => !payments.find(p => p.method === m.key)).map(m => (
                 <Button
                   key={m.key}
                   onClick={() => addPayment(m.key, balanceDue)}
                   className="w-full flex justify-between items-center bg-adu-surface border border-adu-border p-4 rounded-[20px] hover:bg-adu-surface-hover transition-colors group"
                 >
                    <div className="flex items-center gap-3">
                      <span className="text-subtitle1">{m.icon}</span>
                      <span className="text-body font-medium text-adu-text">{m.label}</span>
                    </div>
                    <span className="text-caption2 text-adu-text-muted group-hover:text-adu-text transition-colors">Pay <CurrencyDisplay amount={balanceDue.toLocaleString()} /></span>
                 </Button>
               ))}
             </div>

             <div className="p-6 bg-adu-surface/20 shrink-0 border-t border-adu-border">
               <ActionButton
                  onClick={executeSettlement}
                  disabled={balanceDue > 0 || loading}
                  className={`w-full h-14 rounded-[20px] font-semibold text-subheading transition-all ${balanceDue === 0 ? 'bg-adu-neon text-white border-transparent text-adu-background hover:opacity-90' : 'bg-adu-surface0 text-adu-text-muted cursor-not-allowed'}`}
                >
                  {loading ? "Processing..." : balanceDue === 0 ? "Complete Transaction" : "Settle Balance to Continue"}
                </ActionButton>
             </div>
          </div>
        </div>
      </SheetContent>

      <PinEntryDialog
        open={pinOpen}
        onOpenChange={setPinOpen}
        title="Manager Approval"
        description="Enter PIN to authorize discount."
        onComplete={async (pin) => {
          const manager = staffList.find(s => s.roleLegacy === "manager" || s.roleLegacy === "owner")
          if (!manager) {
            toast.error("No manager found to authorize.")
            setPinOpen(false)
            return
          }
          const res = await verifyPinAction(manager.id, pin)
          if (res.success) {
            toast.success("Discount Authorized")
            setDiscountType(pendingDiscountValue?.type || "fixed")
            setDiscountValue(pendingDiscountValue?.value || 0)
            setPinOpen(false)
          } else {
            toast.error(res.error || "Invalid PIN")
          }
        }}
      />
    </Sheet>
  )
}
