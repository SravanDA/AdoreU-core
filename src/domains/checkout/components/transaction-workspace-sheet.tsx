"use client"

// AdoreU — Transaction Workspace
// 3-panel operational surface for front-desk billing.
// Left: Discovery. Center: Cart. Right: Context & Settlement.

import { useState, useEffect, useRef } from "react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { ActionButton } from "@/components/ui/action-button"
import { Button } from "@/components/ui/button"
import { Search, User, Check, Trash2, Tag, Percent, FileText, ArrowRight, Wallet, Star, Calendar } from "lucide-react"
import { listProductsAction } from "@/domains/inventory/actions/inventory.actions"
import { listServicesAction } from "@/domains/services/actions/service.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { listCustomersAction, createCustomerAction, getRebookingOpportunityAction } from "@/domains/customers/actions/customer.actions"
import { listPackageDefinitionsAction } from "@/domains/packages/actions/package.actions"
import { listMembershipPlansAction } from "@/domains/memberships/actions/membership.actions"
import { createInvoiceAction, finalizeInvoiceAction, recordPaymentAction, calculateCheckoutIntelligenceAction } from "../actions/checkout.actions"
import { completeAppointmentAction } from "@/domains/appointments/actions/appointment.actions"
import { BookAppointmentSheet } from "@/domains/appointments/components/book-appointment-sheet"
import type { AppointmentDetail } from "@/domains/appointments/types/appointment.types"
import { toast } from "sonner"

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
  
  const [search, setSearch] = useState("")
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
  const [cart, setCart] = useState<{ id: string; name: string; price: number; type: "service" | "product" | "package" | "membership"; quantity: number; staffId?: string; staffName?: string; soldByStaffId?: string }[]>([])
  const [discountValue, setDiscountValue] = useState<number>(0)
  const [discountType, setDiscountType] = useState<"none" | "fixed" | "percentage">("none")
  const [tipAllocations, setTipAllocations] = useState<{ staffId: string; amount: number }[]>([])
  
  // Catalogs
  const [products, setProducts] = useState<any[]>([])
  const [services, setServices] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [packagesList, setPackagesList] = useState<any[]>([])
  const [membershipsList, setMembershipsList] = useState<any[]>([])
  const [staffList, setStaffList] = useState<any[]>([])
  
  // Checkout Intelligence
  const [intelligence, setIntelligence] = useState<any>(null)
  
  // Settlement View State
  const [settlementView, setSettlementView] = useState(false)
  
  // Split Payments Engine
  const [payments, setPayments] = useState<{ method: string; amount: number }[]>([])

  // Rebooking Intelligence
  const [rebookingOpp, setRebookingOpp] = useState<any>(null)
  const [bookSheetOpen, setBookSheetOpen] = useState(false)

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (open) {
      setDone(false)
      setSettlementView(false)
      setSearch("")
      setDiscountValue(0)
      setDiscountType("none")
      setTipAllocations([])
      setPayments([])
      loadCatalogs()

      if (appointment) {
        setSelectedCustomer(appointment.customer ?? null)
        setCart(appointment.appointmentServices.map((as: any) => ({
          id: as.service.id,
          name: as.service.name,
          price: Number(as.price),
          type: "service",
          quantity: 1,
          staffId: as.staff.id,
          staffName: as.staff.fullName
        })))
      } else {
        setSelectedCustomer(null)
        setCart([])
      }
    }
    return () => { if (closeTimerRef.current) clearTimeout(closeTimerRef.current) }
  }, [open, appointment])

  async function loadCatalogs() {
    setLoading(true)
    const [pRes, sRes, cRes, pkgRes, memRes, staffRes] = await Promise.all([
      listProductsAction("retail"),
      listServicesAction(),
      listCustomersAction(),
      listPackageDefinitionsAction(),
      listMembershipPlansAction(),
      listTeamMembersAction({ status: "active" })
    ])
    if (pRes.success) setProducts(pRes.data)
    if (sRes.success) setServices((sRes.data as any).services)
    if (cRes.success) setCustomers((cRes.data as any).customers)
    if (pkgRes.success) setPackagesList(pkgRes.data.filter((p: any) => p.isActive))
    if (memRes.success) setMembershipsList(memRes.data.filter((m: any) => m.isActive))
    if (staffRes.success) setStaffList(staffRes.data as any[])

    setLoading(false)
  }

  // Reactive Checkout Intelligence
  useEffect(() => {
    if (!open) return
    const timer = setTimeout(async () => {
      const res = await calculateCheckoutIntelligenceAction(
        selectedCustomer?.id || null, 
        cart, 
        discountType, 
        discountValue
      )
      if (res.success) setIntelligence(res.data)
    }, 300)
    return () => clearTimeout(timer)
  }, [cart, selectedCustomer, discountType, discountValue, open])

  const sLower = search.toLowerCase()
  const matchedProducts = search ? products.filter(p => p.name.toLowerCase().includes(search.toLowerCase())) : []
  const matchedServices = search ? services.filter(s => s.name.toLowerCase().includes(search.toLowerCase())) : []
  const matchedCustomers = search ? customers.filter(c => c.fullName.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)) : []
  const matchedPackages = search ? packagesList.filter(p => p.name.toLowerCase().includes(search.toLowerCase())) : []
  const matchedMemberships = search ? membershipsList.filter(m => m.name.toLowerCase().includes(search.toLowerCase())) : []

  function addItem(item: any, type: "product" | "service" | "package" | "membership") {
    setCart(prev => {
      const ex = prev.find(x => x.id === item.id)
      if (ex) return prev.map(x => x.id === item.id ? { ...x, quantity: x.quantity + 1 } : x)
      return [...prev, { id: item.id, name: item.name, price: Number(item.price), type, quantity: 1, staffName: "Unassigned" }]
    })
    setSearch("")
  }

  function removeItem(id: string) {
    setCart(prev => prev.filter(x => x.id !== id))
  }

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

  // Invoice Calculations
  const subtotal = intelligence?.subtotal || 0
  const discountAmount = intelligence?.manualDiscountAmount || 0
  const packageSavings = intelligence?.packageSavings || 0
  const membershipSavings = intelligence?.membershipSavings || 0
  const taxableAmount = intelligence?.taxableAmount || 0
  const taxAmount = intelligence?.taxAmount || 0
  const tipAmount = tipAllocations.reduce((sum, t) => sum + t.amount, 0)
  const grandTotal = (intelligence?.grandTotal || 0) + tipAmount
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)
  const balanceDue = Math.max(0, grandTotal - totalPaid)
  const taxRate = intelligence?.taxRate || 18

  async function executeSettlement() {
    if (cart.length === 0 || balanceDue > 0) return
    setLoading(true)

    let custId = selectedCustomer?.id
    if (!custId) {
      // Attempt to find existing Walk-In Customer first
      const searchRes = await listCustomersAction({ search: "0000000000" })
      if (searchRes.success && (searchRes.data as any).customers.length > 0) {
        custId = (searchRes.data as any).customers[0].id
      } else {
        const res = await createCustomerAction({ fullName: "Walk-In Customer", phone: "0000000000", source: "walk_in" })
        if (res.success) custId = (res.data as any).id
      }
    }

    if (!custId) {
      toast.error("Failed to assign Walk-In Customer")
      setLoading(false)
      return
    }

    const items = cart.map(c => ({
      itemType: c.type,
      itemId: c.id,
      itemName: c.name,
      quantity: c.quantity,
      unitPrice: Number(c.price),
      soldByStaffId: c.soldByStaffId || c.staffId,
    }))

    const createRes = await createInvoiceAction(appointment?.id, {
      customerId: custId,
      items,
      discountType: discountType,
      discountValue: discountValue,
      tipAllocations: tipAllocations,
      packageRedemptions: intelligence?.packageRedemptions || [],
      membershipUsages: intelligence?.membershipUsages || [],
    })

    if (createRes.success) {
      const invId = (createRes.data as any).id
      await finalizeInvoiceAction(invId)
      
      // Dispatch split payments
      for (const p of payments) {
        await recordPaymentAction({
          invoiceId: invId,
          amount: p.amount,
          method: p.method as any,
        })
      }

      // Complete Appointment
      if (appointment?.id) {
        await completeAppointmentAction(appointment.id)
      }

      setDone(true)

      // Fetch rebooking opportunity
      const oppRes = await getRebookingOpportunityAction(custId)
      if (oppRes.success && oppRes.data) {
        setRebookingOpp(oppRes.data)
        // If opportunity exists, do NOT auto-close. We want them to see the rebooking card.
      } else {
        closeTimerRef.current = setTimeout(() => {
          onOpenChange(false)
          onComplete()
        }, 2000)
      }
    } else {
      toast.error(createRes.error || "Failed to create invoice")
    }
    setLoading(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-[85vw] p-0 border-l border-white/[0.08] bg-adu-background flex flex-col shadow-2xl">
        {done ? (
          <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-300">
            <div className="w-20 h-20 rounded-none bg-adu-positive/15 text-adu-positive flex items-center justify-center mb-6">
              <Check className="w-10 h-10" strokeWidth={3} />
            </div>
            <p className="text-[1.8rem] font-medium text-white tracking-tight">Transaction Complete</p>
            <p className="text-[16px] text-adu-text-secondary mt-2">₹{grandTotal.toLocaleString("en-IN")}</p>
            
            {rebookingOpp ? (
              <div className="mt-12 w-full max-w-md bg-adu-surface border border-white/[0.08] p-6 rounded-none animate-in slide-in-from-bottom-4 duration-500 delay-300 fill-mode-both relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-adu-periwinkle" />
                <h3 className="text-[12px] font-semibold text-adu-periwinkle uppercase tracking-widest mb-4">Suggested Next Visit</h3>
                <p className="text-[14px] text-white/70 mb-2">{rebookingOpp.contextSentence}</p>
                <p className="text-[15px] font-medium text-white mb-6">{rebookingOpp.actionSentence}</p>
                
                <div className="flex items-center gap-3">
                  <Button 
                    onClick={() => setBookSheetOpen(true)}
                    className="flex-1 bg-white text-black hover:bg-white/90 rounded-none h-11 text-[13px] font-semibold"
                  >
                    <Calendar className="w-4 h-4 mr-2" /> One Tap Rebook
                  </Button>
                  <Button 
                    onClick={() => { onOpenChange(false); onComplete() }}
                    variant="outline"
                    className="flex-1 rounded-none h-11 text-[13px] font-medium border-white/[0.08] text-white/60 hover:text-white"
                  >
                    Skip & Close
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-10">
                <Button 
                  onClick={() => { onOpenChange(false); onComplete() }}
                  variant="outline"
                  className="rounded-none h-11 px-8 text-[13px] font-medium border-white/[0.08] text-white/60 hover:text-white"
                >
                  Close Workspace
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-full overflow-hidden">
            
            {/* LEFT PANEL: Discovery */}
            <div className="w-[30%] min-w-[320px] border-r border-white/[0.06] flex flex-col bg-adu-surface/10">
              <div className="h-16 px-6 flex items-center border-b border-white/[0.06] shrink-0">
                <h2 className="text-[15px] font-semibold text-white tracking-tight flex items-center gap-2">
                  <Search className="w-4 h-4 text-white/50" />
                  Discovery
                </h2>
              </div>
              
              <div className="p-6 flex-1 overflow-y-auto">
                <div className="relative mb-6">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <Input 
                    placeholder="Search anything..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="h-12 pl-10 bg-adu-surface border-0 text-[13px] text-white rounded-none shadow-inner focus-visible:ring-1 focus-visible:ring-adu-periwinkle/50 placeholder:text-white/30"
                  />
                  
                  {/* Search Results Overlay */}
                  {search && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-adu-surface border border-white/[0.08] rounded-none shadow-xl overflow-hidden z-20 max-h-[350px] overflow-y-auto p-1.5">
                      {matchedCustomers.length === 0 && matchedServices.length === 0 && matchedProducts.length === 0 && (
                        <p className="p-4 text-center text-[12px] text-white/40">You're all caught up.</p>
                      )}

                      {matchedCustomers.length > 0 && (
                        <div className="mb-2">
                          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider px-3 mb-1">Customers</p>
                          {matchedCustomers.map(c => (
                            <button key={c.id} onClick={() => { setSelectedCustomer(c); setSearch(""); }} className="w-full flex items-center gap-3 px-3 py-2 rounded-none hover:bg-white/[0.06] text-left transition-colors">
                              <User className="w-3.5 h-3.5 text-white/40" />
                              <div>
                                <p className="text-[12px] text-white font-medium">{c.fullName}</p>
                                <p className="text-[10px] text-white/40">{c.phone}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {matchedServices.length > 0 && (
                        <div className="mb-2">
                          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider px-3 mb-1">Services</p>
                          {matchedServices.map(s => (
                            <button key={s.id} onClick={() => addItem(s, "service")} className="w-full flex items-center justify-between px-3 py-2 rounded-none hover:bg-white/[0.06] text-left transition-colors">
                              <span className="text-[12px] text-white font-medium">{s.name}</span>
                              <span className="text-[12px] text-white/60">₹{Number(s.price).toLocaleString()}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {matchedProducts.length > 0 && (
                        <div className="mb-2">
                          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider px-3 mb-1">Products</p>
                          {matchedProducts.map(p => (
                            <button key={p.id} onClick={() => addItem(p, "product")} className="w-full flex items-center justify-between px-3 py-2 rounded-none hover:bg-white/[0.06] text-left transition-colors">
                              <span className="text-[12px] text-white font-medium">{p.name}</span>
                              <span className="text-[12px] text-white/60">₹{Number(p.price).toLocaleString()}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {matchedPackages.length > 0 && (
                        <div className="mb-2">
                          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider px-3 mb-1">Packages</p>
                          {matchedPackages.map(p => (
                            <button key={p.id} onClick={() => addItem(p, "package")} className="w-full flex items-center justify-between px-3 py-2 rounded-none hover:bg-white/[0.06] text-left transition-colors">
                              <span className="text-[12px] text-adu-sky font-medium">{p.name}</span>
                              <span className="text-[12px] text-adu-sky/60">₹{Number(p.price).toLocaleString()}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {matchedMemberships.length > 0 && (
                        <div>
                          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider px-3 mb-1">Memberships</p>
                          {matchedMemberships.map(m => (
                            <button key={m.id} onClick={() => addItem(m, "membership")} className="w-full flex items-center justify-between px-3 py-2 rounded-none hover:bg-white/[0.06] text-left transition-colors">
                              <span className="text-[12px] text-adu-periwinkle font-medium">{m.name}</span>
                              <span className="text-[12px] text-adu-periwinkle/60">₹{Number(m.price).toLocaleString()}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {!search && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-[11px] font-medium text-white/40 uppercase tracking-wider mb-3">Quick Add Services</h3>
                      <div className="grid grid-cols-2 gap-2">
                        {services.slice(0, 6).map(s => (
                          <button 
                            key={s.id} 
                            onClick={() => addItem(s, "service")}
                            className="bg-adu-surface border border-white/[0.04] p-3 rounded-none text-left hover:bg-white/[0.08] transition-all"
                          >
                            <p className="text-[12px] font-medium text-white truncate mb-0.5">{s.name}</p>
                            <p className="text-[11px] text-white/50">₹{Number(s.price).toLocaleString()}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-[11px] font-medium text-white/40 uppercase tracking-wider mb-3">Top Retail</h3>
                      <div className="grid grid-cols-2 gap-2">
                        {products.slice(0, 4).map(p => (
                          <button 
                            key={p.id} 
                            onClick={() => addItem(p, "product")}
                            className="bg-adu-surface border border-white/[0.04] p-3 rounded-none text-left hover:bg-white/[0.08] transition-all flex flex-col justify-between"
                          >
                            <p className="text-[12px] font-medium text-white truncate mb-0.5">{p.name}</p>
                            <p className="text-[11px] text-white/50">₹{Number(p.price).toLocaleString()}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* CENTER PANEL: Transaction Cart */}
            <div className="flex-1 border-r border-white/[0.06] flex flex-col bg-adu-background">
              <div className="h-16 px-8 flex items-center justify-between border-b border-white/[0.06] shrink-0">
                <h2 className="text-[15px] font-semibold text-white tracking-tight flex items-center gap-2">
                  <FileText className="w-4 h-4 text-white/50" />
                  Transaction Cart
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-white/40 bg-white/[0.04] px-2 py-1 rounded-none uppercase tracking-wider">{cart.length} Items</span>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-8 bg-white/[0.01]">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-40">
                    <FileText className="w-12 h-12 mb-4 text-white/20" />
                    <p className="text-[14px] text-white font-medium mb-1">Cart is empty</p>
                    <p className="text-[13px] text-white/50 max-w-[250px] text-center">Start a transaction by searching for services, products, or scanning a customer.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cart.map((item, i) => {
                      const isRedeemed = intelligence?.packageRedemptions?.some((r: any) => r.serviceId === item.id)
                      return (
                        <div key={i} className="group flex justify-between items-start bg-adu-surface border border-white/[0.04] p-5 rounded-none hover:border-white/[0.08] transition-colors animate-in fade-in slide-in-from-right-4 duration-300">
                          <div className="flex-1 pr-6">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="text-[15px] text-white font-semibold tracking-tight">{item.name}</h4>
                              {item.quantity > 1 && <span className="bg-white/10 text-white/70 text-[11px] font-medium px-1.5 py-0.5 rounded-none">×{item.quantity}</span>}
                            </div>
                            <div className="flex items-center gap-3 mt-2">
                              <span className="text-[12px] text-white/40 uppercase tracking-wider flex items-center gap-1.5 bg-white/[0.03] px-2 py-1 rounded-none">
                                <User className="w-3 h-3" /> {item.staffName || "Unassigned"}
                              </span>
                              {item.type === "product" && (
                                <select 
                                  className="text-[12px] bg-white/[0.05] border border-white/10 text-white rounded-none px-2 py-1 outline-none focus:border-adu-periwinkle"
                                  value={item.soldByStaffId || ""}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setCart(prev => prev.map(c => c.id === item.id ? { ...c, soldByStaffId: val } : c))
                                  }}
                                >
                                  <option value="">Sold By: Unassigned</option>
                                  {staffList.map(s => (
                                    <option key={s.id} value={s.id}>{s.fullName}</option>
                                  ))}
                                </select>
                              )}
                              {isRedeemed && (
                                <span className="text-[12px] text-adu-positive bg-adu-positive/10 px-2 py-1 rounded-none uppercase tracking-wider font-semibold">
                                  Package Redemption
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-right flex flex-col items-end">
                            <div className="flex flex-col items-end">
                               {isRedeemed ? (
                                 <>
                                   <p className="text-[14px] text-white/40 line-through">₹{(Number(item.price) * item.quantity).toLocaleString()}</p>
                                   <p className="text-[16px] text-white font-semibold">₹0</p>
                                 </>
                               ) : (
                                 <p className="text-[16px] text-white font-semibold">₹{(Number(item.price) * item.quantity).toLocaleString()}</p>
                               )}
                            </div>
                            <button onClick={() => removeItem(item.id)} className="text-[12px] text-adu-critical opacity-0 group-hover:opacity-100 transition-opacity mt-auto pt-2 hover:underline flex items-center gap-1">
                              <Trash2 className="w-3 h-3" /> Remove
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT PANEL: Context & Settlement */}
            <div className="w-[30%] min-w-[340px] max-w-[400px] flex flex-col bg-adu-surface/5 shrink-0 relative overflow-hidden">
              <div className="h-16 px-6 flex items-center justify-between border-b border-white/[0.06] shrink-0 bg-adu-surface/10">
                <h2 className="text-[15px] font-semibold text-white tracking-tight flex items-center gap-2">
                  <User className="w-4 h-4 text-white/50" />
                  Customer Context
                </h2>
              </div>
              
              <div className="p-6 border-b border-white/[0.06]">
                {selectedCustomer ? (
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="text-[16px] font-semibold text-white tracking-tight leading-tight mb-0.5">{selectedCustomer.fullName}</p>
                        <p className="text-[12px] text-white/50 font-medium">{selectedCustomer.phone}</p>
                      </div>
                      <button onClick={() => setSelectedCustomer(null)} className="text-[11px] text-white/40 hover:text-white underline">Detach</button>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mt-4">
                      {selectedCustomer.isVip && (
                        <div className="flex items-center gap-1.5 bg-adu-rose/10 text-adu-rose px-2 py-1 rounded-none border border-adu-rose/20">
                          <Star className="w-3 h-3 fill-current" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">VIP</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Asset Value Portfolio & Upsells */}
                    <div className="mt-5 space-y-3">
                       {/* Mock Active Asset */}
                       <div className="bg-adu-periwinkle/5 border border-adu-periwinkle/20 px-3 py-2 rounded-none flex items-center justify-between">
                         <div className="flex items-center gap-2">
                           <span className="w-1.5 h-1.5 rounded-none bg-adu-periwinkle" />
                           <span className="text-[12px] text-white font-medium">Signature Gold</span>
                         </div>
                         <span className="text-[10px] text-adu-periwinkle font-semibold uppercase">Active</span>
                       </div>

                       {/* Predictive Upsell / Pitch */}
                       {cart.length > 0 && packagesList.length > 0 && (
                         <div className="mt-6 pt-4 border-t border-white/[0.06]">
                           <p className="text-[11px] text-white/40 uppercase tracking-wider mb-2">Opportunity</p>
                           <div className="bg-adu-sky/5 border border-adu-sky/20 p-3 rounded-none flex items-center justify-between">
                             <div>
                               <h4 className="text-[13px] text-white font-medium">{packagesList[0]?.name || "Wellness Package"}</h4>
                               <p className="text-[11px] text-white/60 mt-0.5">Customer booked {cart.filter(c => c.type === "service").length} eligible services</p>
                               <p className="text-[11px] text-adu-sky/80 mt-0.5 font-medium">Save ₹2,000</p>
                             </div>
                             <button onClick={() => addItem(packagesList[0], "package")} className="shrink-0 ml-4 px-3 py-1.5 bg-adu-sky/10 text-adu-sky hover:bg-adu-sky hover:text-[#0A0A0A] text-[11px] font-bold uppercase tracking-wider rounded-none transition-colors">
                               Add to Bill
                             </button>
                           </div>
                         </div>
                       )}
                    </div>
                  </div>
                ) : (
                  <div className="h-[140px] flex flex-col items-center justify-center border border-dashed border-white/[0.1] rounded-none bg-white/[0.01]">
                    <p className="text-[13px] text-white/40 font-medium">No Customer Attached</p>
                    <p className="text-[11px] text-white/30 mt-1">Required for memberships & packages</p>
                  </div>
                )}
              </div>

              {/* Settlement View Slide-Over */}
              <div className={`absolute bottom-0 left-0 right-0 top-[64px] bg-adu-background border-l border-white/[0.06] z-10 flex flex-col transition-transform duration-300 ${settlementView ? 'translate-x-0' : 'translate-x-full'}`}>
                 <div className="p-6 border-b border-white/[0.06] bg-adu-surface/10 shrink-0">
                    <button onClick={() => setSettlementView(false)} className="text-[12px] text-white/50 hover:text-white mb-6 text-left flex items-center gap-2 transition-colors">
                      <ArrowRight className="w-3 h-3 rotate-180" /> Back to Cart
                    </button>
                    <p className="text-[13px] text-white/50 uppercase tracking-wider font-medium mb-1">Split Settlement</p>
                    <h3 className="text-[2rem] font-semibold text-white tracking-tight leading-none mb-1">
                      ₹{balanceDue.toLocaleString(undefined, {maximumFractionDigits: 0})}
                    </h3>
                    <p className="text-[13px] text-white/40">Remaining Balance</p>
                 </div>

                 <div className="flex-1 overflow-y-auto p-6 space-y-3">
                   {/* Inventory Consumption Preview */}
                   {intelligence?.inventoryConsumption && intelligence.inventoryConsumption.length > 0 && (
                     <div className="mb-6 bg-white/[0.02] border border-white/[0.04] p-4 rounded-none">
                       <h4 className="text-[11px] text-white/30 uppercase tracking-widest font-bold mb-3">Inventory to be consumed</h4>
                       <div className="space-y-2">
                         {intelligence.inventoryConsumption.map((c: any) => (
                           <div key={c.productId} className="flex justify-between items-center">
                             <span className="text-[12px] text-white/80">{c.productName}</span>
                             <span className="text-[12px] font-mono text-white/60">{c.quantity}</span>
                           </div>
                         ))}
                       </div>
                     </div>
                   )}

                   {/* Active Payments List */}
                   {payments.length > 0 && (
                     <div className="mb-6 space-y-2">
                       {payments.map(p => (
                         <div key={p.method} className="flex justify-between items-center bg-adu-surface border border-white/[0.06] p-3 rounded-none">
                           <span className="text-[13px] font-medium text-white capitalize flex items-center gap-2">
                             <Check className="w-3 h-3 text-adu-positive" />
                             {p.method}
                           </span>
                           <div className="flex items-center gap-3">
                             <span className="text-[14px] font-semibold text-white">₹{p.amount.toLocaleString()}</span>
                             <button onClick={() => removePayment(p.method)} className="text-[11px] text-white/30 hover:text-adu-critical underline">Remove</button>
                           </div>
                         </div>
                       ))}
                     </div>
                   )}

                   {/* Payment Controls */}
                   {balanceDue > 0 && PAY_METHODS.filter(m => !payments.find(p => p.method === m.key)).map(m => (
                     <button
                       key={m.key}
                       onClick={() => addPayment(m.key, balanceDue)}
                       className="w-full flex justify-between items-center bg-white/[0.02] border border-white/[0.04] p-4 rounded-none hover:bg-white/[0.06] transition-colors group"
                     >
                        <div className="flex items-center gap-3">
                          <span className="text-[18px]">{m.icon}</span>
                          <span className="text-[14px] font-medium text-white">{m.label}</span>
                        </div>
                        <span className="text-[12px] text-white/40 group-hover:text-white transition-colors">Pay ₹{balanceDue.toLocaleString()}</span>
                     </button>
                   ))}

                   {/* Tip Section */}
                   <div className="pt-4 mt-4 border-t border-white/[0.06]">
                     <p className="text-[12px] text-white/50 uppercase tracking-wider font-medium mb-3">Add Tips</p>
                     
                     <div className="flex gap-2 mb-3">
                       <select 
                         className="flex-1 bg-adu-surface border border-white/10 text-white rounded-none h-11 px-3 text-[13px] outline-none"
                         id="tip-staff-select"
                       >
                         <option value="">Select Staff</option>
                         {staffList.map(s => <option key={s.id} value={s.id}>{s.fullName}</option>)}
                       </select>
                       <Input 
                         type="number"
                         placeholder="₹0"
                         className="w-24 bg-adu-surface border border-white/10 h-11 text-[13px]"
                         id="tip-amount-input"
                       />
                       <Button 
                         variant="outline" 
                         className="h-11 px-4 border-white/10"
                         onClick={() => {
                           const sId = (document.getElementById('tip-staff-select') as HTMLSelectElement).value;
                           const amt = Number((document.getElementById('tip-amount-input') as HTMLInputElement).value);
                           if (sId && amt > 0) {
                             setTipAllocations(prev => {
                               const ex = prev.find(t => t.staffId === sId);
                               if (ex) return prev.map(t => t.staffId === sId ? { ...t, amount: t.amount + amt } : t);
                               return [...prev, { staffId: sId, amount: amt }];
                             });
                             (document.getElementById('tip-amount-input') as HTMLInputElement).value = "";
                           }
                         }}
                       >
                         Add
                       </Button>
                     </div>

                     {tipAllocations.length > 0 && (
                       <div className="space-y-2">
                         {tipAllocations.map(t => (
                           <div key={t.staffId} className="flex justify-between items-center bg-white/[0.02] p-2 rounded-none border border-white/5">
                             <span className="text-[12px] text-white">{staffList.find(s => s.id === t.staffId)?.fullName || "Staff"}</span>
                             <div className="flex items-center gap-3">
                               <span className="text-[13px] text-white font-medium">₹{t.amount.toLocaleString()}</span>
                               <button 
                                 onClick={() => setTipAllocations(prev => prev.filter(x => x.staffId !== t.staffId))}
                                 className="text-[11px] text-adu-critical hover:underline"
                               >
                                 Remove
                               </button>
                             </div>
                           </div>
                         ))}
                       </div>
                     )}
                   </div>
                 </div>

                 <div className="p-6 bg-adu-surface/20 shrink-0 border-t border-white/[0.06]">
                   <ActionButton
                      onClick={executeSettlement}
                      disabled={balanceDue > 0}
                      className={`w-full h-14 rounded-none font-semibold text-[15px] transition-all ${balanceDue === 0 ? 'bg-white text-adu-background hover:opacity-90' : 'bg-white/10 text-white/40 cursor-not-allowed'}`}
                    >
                      {balanceDue === 0 ? "Complete Transaction" : "Settle Balance to Continue"}
                    </ActionButton>
                 </div>
              </div>

              {/* Invoice Math Summary (Default Right Panel View) */}
              <div className="flex-1 flex flex-col justify-end p-6 bg-adu-surface/20 relative z-0">
                  <div className="space-y-3.5 mb-6">
                    <div className="flex justify-between text-[13px] text-white/60">
                      <span>Subtotal</span>
                      <span className="font-medium text-white/80">₹{subtotal.toLocaleString()}</span>
                    </div>

                    {packageSavings > 0 && (
                      <div className="flex justify-between text-[13px] text-adu-positive">
                        <span>Package Redemptions</span>
                        <span className="font-medium">- ₹{packageSavings.toLocaleString()}</span>
                      </div>
                    )}
                    
                    {membershipSavings > 0 && (
                      <div className="flex justify-between text-[13px] text-adu-periwinkle">
                        <span>{intelligence?.membershipDescription || 'Membership Discount'}</span>
                        <span className="font-medium">- ₹{membershipSavings.toLocaleString()}</span>
                      </div>
                    )}
                    
                    <div className="flex justify-between text-[13px] text-white/60 group">
                      <span className="flex items-center gap-1.5 cursor-pointer hover:text-white transition-colors" onClick={() => setDiscountType(discountType === "none" ? "fixed" : "none")}>
                        <Tag className="w-3 h-3" /> Manual Discount
                      </span>
                      {discountType !== "none" ? (
                        <div className="flex items-center gap-2">
                          <Input 
                            type="number" 
                            value={discountValue || ""} 
                            onChange={e => setDiscountValue(Number(e.target.value))} 
                            className="w-16 h-6 text-[12px] bg-adu-surface border border-white/10 text-right px-1"
                          />
                          <span className="text-[13px] font-medium text-adu-rose w-14 text-right">- ₹{discountAmount.toLocaleString()}</span>
                        </div>
                      ) : (
                        <span className="text-[12px] text-white/30 group-hover:text-white transition-colors cursor-pointer" onClick={() => setDiscountType("fixed")}>Add</span>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5 pt-2 border-t border-white/[0.06]">
                      <div className="flex justify-between text-[13px] text-white/60 mb-1">
                        <span className="flex items-center gap-1.5">Total Taxes</span>
                        <span className="font-medium text-white/80">₹{taxAmount.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                      </div>
                      
                      {intelligence?.itemTaxes && intelligence.itemTaxes.map((it: any, idx: number) => {
                        if (it.taxAmount === 0) return null;
                        const cartItem = cart.find(c => c.id === it.id);
                        if (!cartItem) return null;
                        return (
                          <div key={idx} className="flex justify-between text-[11px] text-white/40 pl-2">
                            <span>{cartItem.name} ({it.taxRate}%)</span>
                            <span>₹{it.taxAmount.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="flex justify-between items-end pt-5 border-t border-white/[0.06] mb-6">
                    <div>
                      <p className="text-[12px] text-white/40 font-medium uppercase tracking-wider mb-1">Total Due</p>
                      <span className="text-[2.2rem] font-semibold text-white tracking-tight leading-none">
                        ₹{grandTotal.toLocaleString(undefined, {maximumFractionDigits: 0})}
                      </span>
                    </div>
                  </div>

                  <ActionButton
                    onClick={() => setSettlementView(true)}
                    disabled={cart.length === 0}
                    className="w-full h-14 rounded-none bg-adu-periwinkle text-adu-background font-semibold text-[15px] hover:opacity-90 transition-all active:scale-[0.98]"
                  >
                    Proceed to Settlement →
                  </ActionButton>
              </div>
            </div>
          </div>
        )}
      </SheetContent>

      <BookAppointmentSheet 
        open={bookSheetOpen}
        onOpenChange={setBookSheetOpen}
        onBooked={() => {
          setBookSheetOpen(false)
          toast.success("Appointment successfully rebooked!")
          onOpenChange(false)
          onComplete()
        }}
        prefilledCustomerId={selectedCustomer?.id}
        prefilledCustomerName={selectedCustomer?.fullName}
        prefilledStaffId={rebookingOpp?.prefillStaffId}
        prefilledServiceIds={rebookingOpp?.prefillServiceIds}
        prefilledTime={rebookingOpp?.recommendedDate ? new Date(rebookingOpp.recommendedDate) : undefined}
      />
    </Sheet>
  )
}
