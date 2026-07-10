"use client"

// AdoreU — Transaction Workspace
// 3-panel operational surface for front-desk billing.
// Left: Discovery. Center: Cart. Right: Context & Settlement.

import { useState, useEffect, useRef } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { motion, AnimatePresence } from "framer-motion";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ActionButton } from "@/components/ui/action-button"
import { Button } from "@/components/ui/button"
import { ShoppingCart, Plus, Minus, Search, CreditCard, ChevronRight, X, User, Check, Trash2, Tag, Percent, FileText, ArrowRight, Wallet, Star, Calendar } from "lucide-react"
import { listProductsAction } from "@/domains/catalog/inventory/actions/inventory.actions"
import { listServicesAction } from "@/domains/catalog/actions/service.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { listCustomersAction, createCustomerAction, getRebookingOpportunityAction } from "@/domains/guest/actions/customer.actions"
import { listEntitlementBlueprintsAction } from "@/domains/revenue/entitlements/actions/entitlement.actions"
import { createInvoiceAction, finalizeInvoiceAction, recordPaymentAction, calculateCheckoutIntelligenceAction, getInvoiceAction } from "../actions/checkout.actions"
import { completeAppointmentAction } from "@/domains/scheduling/actions/appointment.actions"
import { BookAppointmentSheet } from "@/domains/scheduling/components/book-appointment-sheet"
import { RebookingSheet } from "@/domains/scheduling/components/rebooking-sheet"
import type { AppointmentDetail } from "@/domains/scheduling/types/appointment.types"
import { PinEntryDialog } from "@/platform/identity/components/pin-entry-dialog"
import { verifyPinAction } from "@/platform/identity/actions/pin.actions"
import { toast } from "sonner"
import { ValidationLibrary } from "@/lib/validation-library"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { TransactionSuccessOverlay } from "@/components/ui/transaction-success-overlay"
import { useWorkspaceId } from "@/lib/workspace-context"
import { PosLeftPanel, type PosViewState } from "./pos-left-panel"
import { PosRightPanel } from "./pos-right-panel"
import { PosDiscountModal } from "./pos-discount-modal"
import { PosEditItemModal } from "./pos-edit-item-modal"
import { PosPaymentPanel } from "./pos-payment-panel"
import { CreateCustomerSheet } from "@/domains/guest/components/create-customer-sheet"
import { PosPaymentKeypadModal } from "./pos-payment-keypad-modal"
import { PosProcessingOverlay } from "./pos-processing-overlay"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  appointment?: AppointmentDetail | null
  mode?: "walk-in" | "retail" | "membership" | "package"
  onComplete: () => void
}

const PAY_METHODS = [
  { key: "cash", label: "Cash", icon: "💵" },
  { key: "card", label: "Card", icon: "💳" },
  { key: "upi", label: "UPI", icon: "📱" },
  { key: "wallet", label: "Wallet", icon: "💰" },
] as const

export function TransactionWorkspaceSheet({ open, onOpenChange, appointment, mode = "walk-in", onComplete }: Props) {
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [completedInvoiceId, setCompletedInvoiceId] = useState<string | null>(null)
  const [completedInvoiceNumber, setCompletedInvoiceNumber] = useState<string | null>(null)
  
  const [search, setSearch] = useState("")
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
  const [cart, setCart] = useState<{ id: string; name: string; price: number; catalogPrice?: number; type: "service" | "product" | "package" | "membership" | "gift_card"; quantity: number; staffId?: string; staffName?: string; soldByStaffId?: string; discount?: { type: "none" | "fixed" | "percentage"; value: number } }[]>([])
  const [discountValue, setDiscountValue] = useState<number>(0)
  const [discountType, setDiscountType] = useState<"none" | "fixed" | "percentage">("none")
  const [tipAllocations, setTipAllocations] = useState<{ staffId: string; amount: number }[]>([])
  
  // View State for new POS layout
  const [viewState, setViewState] = useState<PosViewState>("home")
  const [discountModalOpen, setDiscountModalOpen] = useState(false)
  const [editingItemId, setEditingItemId] = useState<string | null>(null)
  const [paymentKeypadMethod, setPaymentKeypadMethod] = useState<string | null>(null)
  
  // Catalogs
  const [products, setProducts] = useState<any[]>([])
  const [services, setServices] = useState<any[]>([])
  const [packagesList, setPackagesList] = useState<any[]>([])
  const [membershipsList, setMembershipsList] = useState<any[]>([])
  const [staffList, setStaffList] = useState<any[]>([])
  
  // Checkout Intelligence
  const [intelligence, setIntelligence] = useState<any>(null)
  const [catalogsLoading, setCatalogsLoading] = useState(true)
  
  useEffect(() => {
    if (open) {
      setDone(false)
      setSettlementView(false)
      setPayments([])
      setDiscountValue(0)
      setDiscountType("none")
      
      // Load catalogs
      setCatalogsLoading(true)
      Promise.all([
        listProductsAction("retail"),
        listServicesAction({ isActive: true }),
        listTeamMembersAction({ status: "active" }),
        listEntitlementBlueprintsAction()
      ]).then(([pRes, sRes, tRes, entRes]) => {
        let loadedStaff: any[] = []
        if (pRes.success) setProducts((pRes.data as any).products || [])
        if (sRes.success) setServices((sRes.data as any).services || [])
        if (tRes.success) {
          loadedStaff = tRes.data as any[]
          setStaffList(loadedStaff)
        }
        if (entRes.success) {
          const allBlueprints = entRes.data as any[]
          setPackagesList(allBlueprints.filter(b => b.type === "package"))
          setMembershipsList(allBlueprints.filter(b => b.type === "membership"))
        }
        setCatalogsLoading(false)

        // Auto-map appointment
        if (appointment) {
          if (appointment.customer) {
            setSelectedCustomer(appointment.customer)
            setIsWalkIn(false)
          } else {
            setSelectedCustomer(null)
            setIsWalkIn(true)
          }
          if (appointment.appointmentServices && appointment.appointmentServices.length > 0) {
            const mappedCart = appointment.appointmentServices.map((as: any) => ({
              id: as.serviceId || as.service?.id || as.id,
              name: as.service?.name || "Service",
              price: Number(as.price || as.service?.price || 0),
              catalogPrice: Number(as.service?.price || as.price || 0),
              type: "service" as const,
              quantity: 1,
              staffId: as.staff?.[0]?.staffId || appointment.primaryStaffId,
              staffName: loadedStaff.find(s => s.id === (as.staff?.[0]?.staffId || appointment.primaryStaffId))?.fullName || "Unassigned"
            }))
            setCart(mappedCart)
          } else {
            setCart([])
          }
        } else {
          setCart([])
          setSelectedCustomer(null)
        }
      })
    }
  }, [open, appointment])

  useEffect(() => {
    if (open && cart.length > 0) {
      const runIntel = async () => {
        const res = await calculateCheckoutIntelligenceAction(
          selectedCustomer?.id || null,
          cart.map(item => ({
            id: item.id,
            name: item.name,
            type: item.type,
            quantity: item.quantity,
            price: item.price,
            catalogPrice: item.catalogPrice,
            discount: item.discount
          })),
          discountType,
          discountValue
        )
        if (res.success) {
          setIntelligence(res.data)
        } else {
          console.error("Intelligence calc failed:", res.error)
          toast.error("Failed to calculate checkout totals: " + res.error)
        }
      }
      runIntel()
    } else {
      setIntelligence(null)
    }
  }, [open, cart, selectedCustomer, discountType, discountValue])
  const [payments, setPayments] = useState<{ method: string; amount: number }[]>([])
  // Rebooking Intelligence
  const [rebookingOpp, setRebookingOpp] = useState<any>(null)
  const [bookSheetOpen, setBookSheetOpen] = useState(false)
  const [rebookSheetOpen, setRebookSheetOpen] = useState(false)

  // Security
  const [pinOpen, setPinOpen] = useState(false)
  const [pendingDiscountValue, setPendingDiscountValue] = useState<{ type: "fixed" | "percentage", value: number } | null>(null)

  // Customer Management
  const [isCreatingNewCustomer, setIsCreatingNewCustomer] = useState(false)
  const [isWalkIn, setIsWalkIn] = useState(false)
  const [newCustName, setNewCustName] = useState("")
  const [newCustPhone, setNewCustPhone] = useState("")
  const [contextCustomerSearch, setContextCustomerSearch] = useState("")

  const [settlementView, setSettlementView] = useState(false)

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const subtotal = intelligence?.subtotal || 0
  const discountAmount = intelligence?.manualDiscountAmount || 0
  const packageSavings = intelligence?.packageSavings || 0
  const membershipSavings = intelligence?.membershipSavings || 0
  const taxAmount = intelligence?.taxAmount || 0
  const tipAmount = tipAllocations.reduce((sum, t) => sum + t.amount, 0)
  const grandTotal = (intelligence?.grandTotal || 0) + tipAmount
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)
  const balanceDue = Math.max(0, grandTotal - totalPaid)

  function removePayment(method: string) {
    setPayments(prev => prev.filter(p => p.method !== method))
  }

  function addPayment(method: string, amount: number) {
    if (amount <= 0) return
    setPayments(prev => {
      const existing = prev.find(p => p.method === method)
      if (existing) {
        return prev.map(p => p.method === method ? { ...p, amount: p.amount + amount } : p)
      }
      return [...prev, { method, amount }]
    })
  }

  function addItem(item: any, type: "service" | "product" | "package" | "membership" | "gift_card") {
    setCart(prev => {
      const existing = prev.find(p => p.id === item.id)
      if (existing) {
        return prev.map(p => p.id === item.id ? { ...p, quantity: p.quantity + 1 } : p)
      }
      return [...prev, {
        id: item.id,
        name: item.name,
        price: Number(item.price || 0),
        catalogPrice: Number(item.price || 0),
        type,
        quantity: 1,
        staffId: appointment?.primaryStaffId,
        staffName: staffList.find(s => s.id === appointment?.primaryStaffId)?.fullName
      }]
    })
    setSearch("")
  }

  function updateQuantity(id: string, delta: number) {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) }
      }
      return item
    }))
  }

  function removeItem(id: string) {
    setCart(prev => prev.filter(item => item.id !== id))
  }

  function handleApplyEdit(id: string, updated: { price: number; quantity: number; staffId?: string; discount?: { type: "none" | "fixed" | "percentage", value: number } }) {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        return { 
          ...item, 
          price: updated.price, 
          quantity: updated.quantity, 
          staffId: updated.staffId,
          staffName: updated.staffId ? staffList.find(s => s.id === updated.staffId)?.fullName : undefined,
          discount: updated.discount 
        }
      }
      return item
    }))
  }

  async function handleCreateContextCustomer() {
    try {
      setLoading(true)
      const res = await createCustomerAction({ fullName: newCustName, phone: newCustPhone })
      if (!res.success) throw new Error(res.error)
      setSelectedCustomer(res.data)
      setIsCreatingNewCustomer(false)
      setNewCustName("")
      setNewCustPhone("")
      ValidationLibrary.success.guestCreated()
    } catch (e: any) {
      ValidationLibrary.recovery.actionFailed()
    } finally {
      setLoading(false)
    }
  }

  function handleAttachWalkIn() {
    setSelectedCustomer({ id: "walk-in", fullName: "Walk-In Guest", phone: "No phone provided", isVip: false })
  }

  const { workspaceId: contextWorkspaceId } = useWorkspaceId ? { workspaceId: useWorkspaceId() } : { workspaceId: "demo-workspace" }

  async function executeSettlement() {
    if (!selectedCustomer && !isWalkIn) {
      toast.error("Please select a client or Walk-In")
      return
    }

    try {
      setLoading(true)
      const workspaceId = contextWorkspaceId
      const invoiceData = {
        workspaceId,
        customerId: selectedCustomer?.id === "walk-in" ? "" : (selectedCustomer?.id || ""),
        items: cart.map(item => ({
          itemId: item.id,
          itemName: item.name,
          itemType: item.type,
          quantity: item.quantity,
          unitPrice: item.price,
          soldByStaffId: item.staffId || appointment?.primaryStaffId || ""
        })),
        subtotal,
        discountAmount,
        discountType,
        taxAmount,
        grandTotal,
        tipAmount: tipAllocations.reduce((sum, t) => sum + t.amount, 0),
        tipAllocations: tipAllocations
      }

      const invoiceResult = await createInvoiceAction(appointment?.id, invoiceData)
      if (!invoiceResult.success) throw new Error(invoiceResult.error)
      
      const invoiceId = invoiceResult.data.id

      // Record all payments taken in the UI
      for (const p of payments) {
        const payRes = await recordPaymentAction({
          invoiceId,
          amount: p.amount,
          method: p.method as any
        })
        if (!payRes.success) throw new Error(payRes.error)
      }

      await finalizeInvoiceAction(invoiceId)
      
      if (appointment?.id) {
        await completeAppointmentAction(appointment.id)
      }

      setCompletedInvoiceId(invoiceId)
      setCompletedInvoiceNumber(invoiceResult.data.invoiceNumber)
      setDone(true)
      ValidationLibrary.success.paymentReceived()
    } catch (e: any) {
      console.error("Checkout Error:", e)
      toast.error(e.message || "Transaction failed")
      ValidationLibrary.recovery.paymentNotProcessed()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false} className="fixed inset-y-0 right-0 !w-[85vw] !max-w-[1400px] !h-full p-0 border-l border-white/10 bg-black flex flex-col shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
        <AnimatePresence>
          {loading && (
            <motion.div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Skeleton height={20} width={200} />
            </motion.div>
          )}
        </AnimatePresence>
        <TransactionSuccessOverlay 
          show={done}
          amount={grandTotal}
          customerName={selectedCustomer?.fullName}
          paymentMethod={payments.map(p => p.method).join(", ")}
          invoiceNumber={completedInvoiceNumber || undefined}
          onPrintReceipt={completedInvoiceId ? async () => {
            const { ThermalRenderer } = await import('@/lib/print/print-service')
            ThermalRenderer.printReceipt()
          } : undefined}
          onDownloadReceipt={completedInvoiceId ? async () => {
            toast.promise(
              (async () => {
                const res = await getInvoiceAction(completedInvoiceId);
                if (!res.success) throw new Error("Failed to load invoice");
                const inv = res.data;
                const { PrintService } = await import('@/lib/print/print-service');
                await PrintService.downloadPdf({
                  invoiceNumber: inv.invoiceNumber,
                  date: new Date(inv.createdAt).toLocaleDateString(),
                  business: { brandName: "AdoreU Salon" },
                  guest: { name: inv.customer?.fullName || "Guest", phone: inv.customer?.phone || "" },
                  items: inv.items.map((i: any) => ({
                    name: i.itemName,
                    quantity: i.quantity,
                    price: Number(i.unitPrice),
                    total: Number(i.totalPrice)
                  })),
                  subtotal: Number(inv.subtotal),
                  discount: Number(inv.discountAmount),
                  total: Number(inv.totalAmount)
                }, `${inv.invoiceNumber}.pdf`);
              })(),
              {
                loading: "Generating PDF...",
                success: "Receipt downloaded",
                error: "Failed to generate receipt"
              }
            );
          } : undefined}
          onShareReceipt={completedInvoiceId ? async () => {
            toast.success("Preparing to share via WhatsApp...")
            const res = await getInvoiceAction(completedInvoiceId)
            if (res.success) {
              const inv = res.data;
              const { PrintService } = await import('@/lib/print/print-service')
              await PrintService.whatsappPdf({
                invoiceNumber: inv.invoiceNumber,
                date: new Date(inv.createdAt).toLocaleDateString(),
                business: { brandName: "AdoreU Salon" },
                guest: { name: inv.customer?.fullName || "Guest", phone: inv.customer?.phone || "" },
                items: inv.items.map((i: any) => ({
                  name: i.itemName,
                  quantity: i.quantity,
                  price: Number(i.unitPrice),
                  total: Number(i.totalPrice)
                })),
                subtotal: Number(inv.subtotal),
                discount: Number(inv.discountAmount),
                total: Number(inv.totalAmount)
              }, inv.customer?.phone || "")
            }
          } : undefined}
          hasRebooking={!!rebookingOpp}
          onBookNext={() => {
            setRebookSheetOpen(true)
          }}
          onComplete={() => {
            onOpenChange(false)
            onComplete()
          }}
        />

        {!done ? (
          <div className="flex h-full w-full overflow-hidden">
            {/* LEFT PANEL / PAYMENT PANEL */}
            {settlementView ? (
              <PosPaymentPanel 
                onBack={() => setSettlementView(false)}
                onSelectMethod={(method) => setPaymentKeypadMethod(method)}
              />
            ) : (
              <PosLeftPanel 
                search={search}
                setSearch={setSearch}
                viewState={viewState}
                setViewState={setViewState}
                services={services}
                products={products}
                packagesList={packagesList}
                membershipsList={membershipsList}
                onAddItem={addItem}
                onClose={() => onOpenChange(false)}
              />
            )}

            {/* RIGHT PANEL */}
            <div className="w-[45%] lg:w-[40%] xl:w-[35%] shrink-0 flex flex-col pt-4 overflow-hidden relative border-l border-white/10">
              <div className="flex-1 w-full h-full">
                <PosRightPanel 
                  cart={cart}
                  onRemoveItem={removeItem}
                  selectedCustomer={selectedCustomer}
                  isWalkIn={isWalkIn}
                  onRemoveCustomer={() => {
                    setSelectedCustomer(null)
                    setIsWalkIn(false)
                  }}
                  onSelectCustomer={setSelectedCustomer}
                  onWalkIn={() => setIsWalkIn(true)}
                  onAddNewClient={() => setIsCreatingNewCustomer(true)}
                  subtotal={subtotal}
                  taxAmount={taxAmount}
                  discountAmount={discountAmount}
                  grandTotal={grandTotal}
                  onOpenDiscountModal={() => setDiscountModalOpen(true)}
                  onApplyDiscount={(t, v, a) => {
                    setDiscountType(t)
                    setDiscountValue(v)
                  }}
                  onContinueToPayment={() => setSettlementView(true)}
                  onEditItemRequest={(id) => setEditingItemId(id)}
                  isPaymentView={settlementView}
                  onQuickAction={(action) => {
                    if (action === "cancel") {
                      setCart([])
                      setSelectedCustomer(null)
                      setIsWalkIn(false)
                      setDiscountValue(0)
                      setDiscountType("none")
                    }
                  }}
                />
              </div>
            </div>
              </div>
        ) : null}
      </SheetContent>

      <PosDiscountModal 
        open={discountModalOpen}
        onOpenChange={setDiscountModalOpen}
        currentTotal={subtotal + taxAmount}
        eligibleTotal={cart.filter(c => c.type === 'service' || c.type === 'product').reduce((sum, c) => sum + (c.price * c.quantity), 0)}
        onApply={(type, value, applyToService) => {
          setDiscountType(type)
          setDiscountValue(value)
        }}
      />

      <PosPaymentKeypadModal
        open={!!paymentKeypadMethod}
        onOpenChange={(open) => !open && setPaymentKeypadMethod(null)}
        method={paymentKeypadMethod}
        balanceDue={balanceDue}
        staffName={tipAllocations.length > 0 ? staffList.find(s => s.id === tipAllocations[0].staffId)?.fullName : undefined}
        onAddPayment={(amount) => {
          if (paymentKeypadMethod) {
            addPayment(paymentKeypadMethod, amount)
            setPaymentKeypadMethod(null)
            
            // If balance is met, auto-settle (mimicking Fresha flow)
            if (balanceDue - amount <= 0) {
              executeSettlement()
            }
          }
        }}
      />

      <PosProcessingOverlay open={loading} />

      <PosEditItemModal
        open={!!editingItemId}
        onOpenChange={(open) => !open && setEditingItemId(null)}
        item={cart.find(i => i.id === editingItemId) || null}
        staffList={staffList}
        onApply={(updated) => {
          if (editingItemId) handleApplyEdit(editingItemId, updated)
        }}
        onRemove={() => {
          if (editingItemId) removeItem(editingItemId)
        }}
      />

      <PinEntryDialog
        open={pinOpen}
        onOpenChange={setPinOpen}
        title="Manager Approval"
        description="Enter PIN to authorize discount."
        requireReason={true}
        onComplete={async (pin, reason) => {
          // For now, we assume the first manager/owner in staffList is authorizing
          const manager = staffList.find(s => s.role === "manager" || s.role === "owner")
          if (!manager) {
            toast.error("No manager found to authorize.")
            setPinOpen(false)
            return
          }
          const res = await verifyPinAction(manager.id, pin)
          if (res.success) {
            toast.success(`Discount Authorized: ${reason}`)
            setDiscountType(pendingDiscountValue?.type || "fixed")
            setDiscountValue(pendingDiscountValue?.value || 0)
            setPinOpen(false)
          } else {
            toast.error(res.error || "Invalid PIN")
          }
        }}
      />

      <BookAppointmentSheet 
        open={bookSheetOpen}
        onOpenChange={setBookSheetOpen}
        onBooked={() => {
          setBookSheetOpen(false)
          ValidationLibrary.success.appointmentBooked()
          onOpenChange(false)
          onComplete()
        }}
        prefilledCustomerId={selectedCustomer?.id}
        prefilledCustomerName={selectedCustomer?.fullName}
        prefilledStaffId={rebookingOpp?.prefillStaffId}
        prefilledServiceIds={rebookingOpp?.prefillServiceIds}
        prefilledTime={rebookingOpp?.recommendedDate ? new Date(rebookingOpp.recommendedDate) : undefined}
      />

      <CreateCustomerSheet 
        open={isCreatingNewCustomer} 
        onOpenChange={setIsCreatingNewCustomer}
        onSuccess={(customer) => {
          if (customer) {
            setSelectedCustomer(customer)
          }
        }}
      />
    </Sheet>
  )
}
