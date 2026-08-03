"use client"

import { useState, useEffect, useCallback } from "react"
import { listMembershipPlansAction, createMembershipPlanAction, listPackageDefinitionsAction, createPackageDefinitionAction } from "@/domains/revenue/actions/entitlement.actions"
import { previewDailySettlement, closeOutDay } from "@/domains/revenue/actions/settlement.actions"
import { listInvoicesAction } from "@/domains/revenue/actions/checkout.actions"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { format, subDays, startOfDay, endOfDay } from "date-fns"
import { Button } from "@/components/ui/button"
import { ActionButton } from "@/components/ui/action-button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Download } from "lucide-react"
import { exportToCsv } from "@/domains/intelligence/utils/csv-export"

export function RevenueManagement() {
  const [memberships, setMemberships] = useState<any[]>([])
  const [packages, setPackages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Invoice History states
  const [invoices, setInvoices] = useState<any[]>([])
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState("all")
  const [invoicePaymentMethod, setInvoicePaymentMethod] = useState("all")
  const [invoiceDateRange, setInvoiceDateRange] = useState("30d") // "today", "7d", "30d"

  // Settlement states
  const [settlementOpen, setSettlementOpen] = useState(false)
  const [settlementData, setSettlementData] = useState<any>(null)
  const [settling, setSettling] = useState(false)

  // Dialog states
  const [planOpen, setPlanOpen] = useState(false)
  const [packageOpen, setPackageOpen] = useState(false)

  // Form states
  const [submitting, setSubmitting] = useState(false)
  const [planData, setPlanData] = useState({ name: "", price: "", billingCycle: "monthly" })
  const [pkgData, setPkgData] = useState({ name: "", price: "", validityDays: "90" })

  const fetchRevenueData = useCallback(async () => {
    setLoading(true)
    const [mRes, pRes] = await Promise.all([
      listMembershipPlansAction(),
      listPackageDefinitionsAction()
    ])
    if (mRes.success) setMemberships(mRes.data)
    if (pRes.success) setPackages(pRes.data)
    setLoading(false)
  }, [])

  const fetchInvoices = useCallback(async () => {
    let dateRange = undefined
    const now = new Date()
    if (invoiceDateRange === "today") {
      dateRange = { from: startOfDay(now), to: endOfDay(now) }
    } else if (invoiceDateRange === "7d") {
      dateRange = { from: subDays(now, 7), to: now }
    } else if (invoiceDateRange === "30d") {
      dateRange = { from: subDays(now, 30), to: now }
    }

    const res = await listInvoicesAction({
      status: invoiceStatusFilter,
      paymentMethod: invoicePaymentMethod,
      dateRange
    })
    
    if (res.success) {
      setInvoices((res.data as { invoices: any[] }).invoices)
    }
  }, [invoiceStatusFilter, invoicePaymentMethod, invoiceDateRange])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchRevenueData()
  }, [fetchRevenueData])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchInvoices()
  }, [fetchInvoices])

  async function handlePreviewSettlement() {
    setSettling(true)
    try {
      const dateStr = new Date().toISOString()
      const res = await previewDailySettlement(dateStr)
      if (res.success) {
        setSettlementData(res.data)
        setSettlementOpen(true)
      } else {
        toast.error(res.error || "Unable to preview settlement. Please try again.")
      }
    } catch (e: unknown) {
      toast.error((e as Error).message || "Unable to preview settlement. Please try again.")
    }
    setSettling(false)
  }

  async function handleCloseOutDay() {
    setSettling(true)
    try {
      const dateStr = new Date().toISOString()
      const res = await closeOutDay(dateStr, Number(settlementData?.expectedCash || 0), "Auto-closed from preview")
      if (res.success) {
        toast.success("Day closed successfully.")
        setSettlementOpen(false)
      } else {
        toast.error(res.error || "Unable to close out day. Please try again.")
      }
    } catch (e: unknown) {
      toast.error((e as Error).message || "Unable to close out day. Please try again.")
    }
    setSettling(false)
  }

  async function handleCreatePlan() {
    if (!planData.name || !planData.price) return
    setSubmitting(true)
    await createMembershipPlanAction({
      name: planData.name,
      price: Number(planData.price),
      billingCycle: planData.billingCycle,
      benefits: [] // Simplified for MVP
    })
    setPlanOpen(false)
    setPlanData({ name: "", price: "", billingCycle: "monthly" })
    setSubmitting(false)
    fetchRevenueData()
  }

  async function handleCreatePackage() {
    if (!pkgData.name || !pkgData.price) return
    setSubmitting(true)
    await createPackageDefinitionAction({
      name: pkgData.name,
      price: Number(pkgData.price),
      validityDays: Number(pkgData.validityDays),
      items: [] // Simplified for MVP
    })
    setPackageOpen(false)
    setPkgData({ name: "", price: "", validityDays: "90" })
    setSubmitting(false)
    fetchRevenueData()
  }

  function handleExportCsv() {
    exportToCsv(
      invoices.map(inv => ({
        "Invoice Number": inv.invoiceNumber,
        "Date": format(new Date(inv.createdAt), "yyyy-MM-dd"),
        "Guest Name": inv.customer?.fullName || "Walk-in Guest",
        "Amount": Number(inv.totalAmount),
        "Status": inv.status
      })),
      `Invoices-${format(new Date(), "yyyy-MM-dd")}`
    )
    toast.success("CSV Downloaded")
  }

  if (loading) {
    return <div className="flex items-center justify-center h-40"><p className="text-adu-text-muted">Loading revenue catalog…</p></div>
  }

  return (
    <div className="w-full pb-32 flex flex-col">
      {/* Daily Settlement Section */}
      <section className="px-8 md:px-12 py-12 border-b border-adu-border">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-[1.1rem] font-semibold text-adu-text">Daily Settlement</h2>
            <p className="text-[13px] text-adu-text-secondary mt-1">Close out the day and reconcile all transactions.</p>
          </div>
          <Button variant="ghost" onClick={handlePreviewSettlement} disabled={settling} className="bg-adu-surface-hover hover:bg-adu-surface-hover font-semibold transition-colors"> Preview Settlement </Button> </div> </section> {/* Invoice History Section */} <section className="px-8 md:px-12 py-12 border-b border-adu-border"> <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4"> <div> <h2 className="text-[1.1rem] font-semibold ">Invoice History</h2> <p className="text-[13px] text-adu-text-secondary mt-1">Review past transactions and revenue.</p> </div> <div className="flex items-center gap-3 flex-wrap"> 
          <Button
            variant="outline"
            onClick={handleExportCsv}
            className="flex items-center gap-2 rounded-[20px] h-10 px-4"
          >
            <Download className="w-4 h-4" />
            <span className="text-[12px] font-semibold uppercase tracking-wider">Export CSV</span>
          </Button>
          <Select value={invoiceDateRange} onValueChange={(v) => v && setInvoiceDateRange(v)}> <SelectTrigger className="bg-transparent border border-adu-border h-10 rounded-[20px] text-[12px] uppercase tracking-wider font-semibold w-48 focus:ring-0"> <div className="flex items-center gap-2"> <span>Date:</span> <span className=""><SelectValue placeholder="All"> {invoiceDateRange === "today" ? "Today" : invoiceDateRange === "7d" ? "Last 7 Days" : invoiceDateRange === "30d" ? "Last 30 Days" : "All Time"} </SelectValue></span> </div> </SelectTrigger> <SelectContent className="bg-adu-background border-adu-border rounded-[20px] "> <SelectItem value="today" className="rounded-[20px] hover:bg-adu-surface-hover">Today</SelectItem> <SelectItem value="7d" className="rounded-[20px] hover:bg-adu-surface-hover">Last 7 Days</SelectItem> <SelectItem value="30d" className="rounded-[20px] hover:bg-adu-surface-hover">Last 30 Days</SelectItem> <SelectItem value="all" className="rounded-[20px] hover:bg-adu-surface-hover">All Time</SelectItem> </SelectContent> </Select> <Select value={invoiceStatusFilter} onValueChange={(v) => v && setInvoiceStatusFilter(v)}> <SelectTrigger className="bg-transparent border border-adu-border h-10 rounded-[20px] text-[12px] uppercase tracking-wider font-semibold w-48 focus:ring-0"> <div className="flex items-center gap-2"> <span>Status:</span> <span className=""><SelectValue placeholder="All"> {invoiceStatusFilter === "paid" ? "Paid" : invoiceStatusFilter === "pending" ? "Pending" : invoiceStatusFilter === "refunded" ? "Refunded" : "All Status"} </SelectValue></span> </div> </SelectTrigger> <SelectContent className="bg-adu-background border-adu-border rounded-[20px] "> <SelectItem value="all" className="rounded-[20px] hover:bg-adu-surface-hover">All Status</SelectItem> <SelectItem value="paid" className="rounded-[20px] hover:bg-adu-surface-hover">Paid</SelectItem> <SelectItem value="pending" className="rounded-[20px] hover:bg-adu-surface-hover">Pending</SelectItem> <SelectItem value="refunded" className="rounded-[20px] hover:bg-adu-surface-hover">Refunded</SelectItem> </SelectContent> </Select> <Select value={invoicePaymentMethod} onValueChange={(v) => v && setInvoicePaymentMethod(v)}> <SelectTrigger className="bg-transparent border border-adu-border h-10 rounded-[20px] text-[12px] uppercase tracking-wider font-semibold w-48 focus:ring-0"> <div className="flex items-center gap-2"> <span>Method:</span> <span className=""><SelectValue placeholder="All"> {invoicePaymentMethod === "card" ? "Card" : invoicePaymentMethod === "cash" ? "Cash" : invoicePaymentMethod === "upi" ? "UPI" : "All Methods"} </SelectValue></span> </div> </SelectTrigger> <SelectContent className="bg-adu-background border-adu-border rounded-[20px] "> <SelectItem value="all" className="rounded-[20px] hover:bg-adu-surface-hover">All Methods</SelectItem> <SelectItem value="card" className="rounded-[20px] hover:bg-adu-surface-hover">Card</SelectItem> <SelectItem value="cash" className="rounded-[20px] hover:bg-adu-surface-hover">Cash</SelectItem> <SelectItem value="upi" className="rounded-[20px] hover:bg-adu-surface-hover">UPI</SelectItem> </SelectContent> </Select> </div> </div> {invoices.length === 0 ? ( <div className="bg-adu-surface rounded-[20px] p-12 text-center border border-adu-border"> <p className="text-[14px] text-adu-text-secondary mb-3">No invoices match your filters.</p> </div> ) : ( <div className="overflow-x-auto border border-adu-border rounded-[20px] overflow-hidden bg-transparent"> <table className="w-full text-left border-collapse"> <thead> <tr className="border-b border-adu-border bg-adu-surface"> <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-adu-text-secondary border-r border-adu-border last:border-r-0">Invoice</th> <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-adu-text-secondary border-r border-adu-border last:border-r-0">Date</th> <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-adu-text-secondary border-r border-adu-border last:border-r-0">Guest</th> <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-adu-text-secondary text-right border-r border-adu-border last:border-r-0">Amount</th> <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-adu-text-secondary text-center border-r border-adu-border last:border-r-0">Status</th> </tr> </thead> <tbody> {invoices.map((inv) => ( <tr key={inv.id} className="border-b border-adu-border last:border-b-0 hover:bg-adu-surface-hover transition-colors"> <td className="px-6 py-4 text-[13px] font-medium border-r border-adu-border last:border-r-0">{inv.invoiceNumber}</td> <td className="px-6 py-4 text-[13px] text-adu-text-muted border-r border-adu-border last:border-r-0">{format(new Date(inv.createdAt), "MMM d, yyyy")}</td> <td className="px-6 py-4 text-[13px] border-r border-adu-border last:border-r-0">{inv.customer?.fullName || "Walk-in Guest"}</td> <td className="px-6 py-4 text-[13px] font-medium text-right border-r border-adu-border last:border-r-0"><CurrencyDisplay amount={Number(inv.totalAmount).toLocaleString("en-IN")} /></td>
                    <td className="px-6 py-4 flex justify-center border-r border-adu-border last:border-r-0">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-[20px] text-[10px] font-semibold uppercase tracking-wider
                        ${inv.status === "paid" ? "bg-adu-positive/10 text-adu-positive border border-adu-positive/20" : 
                          inv.status === "refunded" ? "bg-adu-critical/10 text-adu-critical border border-adu-critical/20" : 
                          "bg-adu-warning/10 text-adu-warning border border-adu-warning/20"}`}>
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Memberships Section */}
      <section className="px-8 md:px-12 py-12 border-b border-adu-border">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-[1.1rem] font-semibold text-adu-text">Membership Plans</h2>
            <p className="text-[13px] text-adu-text-secondary mt-1">Membership programs for your most valued guests.</p>
          </div>
          <Button onClick={() => setPlanOpen(true)} className="bg-adu-surface-hover text-adu-text hover:bg-adu-surface-hover rounded-[20px] h-9 px-4 text-[12px] font-semibold transition-colors">
            + New Membership
          </Button>
        </div>

        {memberships.length === 0 ? (
          <div className="bg-adu-surface rounded-[20px] p-12 text-center border border-adu-border">
            <p className="text-[14px] text-adu-text-secondary mb-3">No membership programs yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {memberships.map((m) => (
              <div key={m.id} className="bg-adu-surface rounded-[20px] p-8 border border-adu-border hover:bg-adu-surface-hover transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-[14px] font-semibold text-adu-text">{m.name}</h3>
                  {!m.isActive && <span className="text-[10px] text-adu-text-muted uppercase tracking-wider">Inactive</span>}
                </div>
                <p className="text-[18px] font-semibold text-adu-text mb-1">
                  <CurrencyDisplay amount={Number(m.price).toLocaleString("en-IN")} /> <span className="text-[12px] text-adu-text-muted font-normal">/ {m.billingCycle}</span>
                </p>
                <p className="text-[12px] text-adu-text-muted mt-4">
                  {m.benefits?.length || 0} benefits included
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Packages Section */}
      <section className="px-8 md:px-12 py-12">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-[1.1rem] font-semibold text-adu-text">Service Packages</h2>
            <p className="text-[13px] text-adu-text-secondary mt-1">Session packages that reward commitment.</p>
          </div>
          <Button onClick={() => setPackageOpen(true)} className="bg-adu-surface-hover text-adu-text hover:bg-adu-surface-hover rounded-[20px] h-9 px-4 text-[12px] font-semibold transition-colors">
            + New Package
          </Button>
        </div>

        {packages.length === 0 ? (
          <div className="bg-adu-surface rounded-[20px] p-12 text-center border border-adu-border">
            <p className="text-[14px] text-adu-text-secondary mb-3">No packages yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {packages.map((p) => (
              <div key={p.id} className="bg-adu-surface rounded-[20px] p-8 border border-adu-border hover:bg-adu-surface-hover transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-[14px] font-semibold text-adu-text">{p.name}</h3>
                  {!p.isActive && <span className="text-[10px] text-adu-text-muted uppercase tracking-wider">Inactive</span>}
                </div>
                <p className="text-[18px] font-semibold text-adu-text mb-1">
                  <CurrencyDisplay amount={Number(p.price).toLocaleString("en-IN")} />
                </p>
                <p className="text-[12px] text-adu-text-muted mt-4">
                  Valid for {p.validityDays} days
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <Dialog open={planOpen} onOpenChange={setPlanOpen}>
        <DialogContent className="bg-adu-surface border-adu-border text-adu-text rounded-[20px]">
          <DialogHeader>
            <DialogTitle className="text-[1.1rem]">New Membership Membership</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Membership Name</Label>
              <Input value={planData.name} onChange={e => setPlanData({...planData, name: e.target.value})} placeholder="e.g. AdoreU Platinum" className="bg-adu-background border-adu-border text-adu-text" />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Price</Label>
              <Input type="number" value={planData.price} onChange={e => setPlanData({...planData, price: e.target.value})} placeholder="0" className="bg-adu-background border-adu-border text-adu-text" />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Checkout Cycle</Label>
              <Input value={planData.billingCycle} onChange={e => setPlanData({...planData, billingCycle: e.target.value})} placeholder="monthly" className="bg-adu-background border-adu-border text-adu-text" />
            </div>
          </div>
          <ActionButton onClick={handleCreatePlan} disabled={submitting || !planData.name || !planData.price} className="w-full bg-adu-periwinkle text-adu-background font-semibold"> Create Membership </ActionButton> </DialogContent> </Dialog> <Dialog open={packageOpen} onOpenChange={setPackageOpen}> <DialogContent className="bg-adu-surface border-adu-border rounded-[20px]"> <DialogHeader> <DialogTitle className="text-[1.1rem]">New Service Package</DialogTitle> </DialogHeader> <div className="space-y-4 py-4"> <div> <Label className="text-[12px] text-adu-text-secondary mb-2 block">Package Name</Label> <Input value={pkgData.name} onChange={e => setPkgData({...pkgData, name: e.target.value})} placeholder="e.g. 5x Haircut Pack" className="bg-adu-background border-adu-border text-adu-text" />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Price</Label>
              <Input type="number" value={pkgData.price} onChange={e => setPkgData({...pkgData, price: e.target.value})} placeholder="0" className="bg-adu-background border-adu-border text-adu-text" />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Validity (Days)</Label>
              <Input type="number" value={pkgData.validityDays} onChange={e => setPkgData({...pkgData, validityDays: e.target.value})} placeholder="90" className="bg-adu-background border-adu-border text-adu-text" />
            </div>
          </div>
          <ActionButton onClick={handleCreatePackage} disabled={submitting || !pkgData.name || !pkgData.price} className="w-full bg-adu-periwinkle text-adu-background font-semibold"> Create Package </ActionButton> </DialogContent> </Dialog> <Dialog open={settlementOpen} onOpenChange={setSettlementOpen}> <DialogContent className="bg-adu-surface border-adu-border rounded-[20px] max-w-md"> <DialogHeader> <DialogTitle className="text-[1.1rem]">Daily Settlement Preview</DialogTitle> <DialogDescription className="text-adu-text-secondary"> Review today&apos;s numbers before closing out. </DialogDescription> </DialogHeader> <div className="space-y-4 py-4"> {settlementData && ( <> <div className="flex justify-between items-center py-2 border-b border-adu-border"> <span className="text-[13px] text-adu-text-secondary">Total Revenue</span> <span className="font-semibold "><CurrencyDisplay amount={Number(settlementData.totalRevenue).toLocaleString("en-IN")} /></span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-adu-border">
                  <span className="text-[13px] text-adu-text-secondary">Transactions</span>
                  <span className="text-adu-text">{settlementData.transactionCount}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-adu-border">
                  <span className="text-[13px] text-adu-text-secondary">Total Tax</span>
                  <span className="text-adu-text"><CurrencyDisplay amount={Number(settlementData.totalTax).toLocaleString("en-IN")} /></span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-adu-border">
                  <span className="text-[13px] text-adu-text-secondary">Tips</span>
                  <span className="text-adu-text"><CurrencyDisplay amount={Number(settlementData.totalTips).toLocaleString("en-IN")} /></span>
                </div>
              </>
            )}
          </div>
          <ActionButton onClick={handleCloseOutDay} disabled={settling} className="w-full bg-adu-periwinkle text-adu-background font-semibold">
            Confirm & Close Out Day
          </ActionButton>
        </DialogContent>
      </Dialog>
    </div>
  )
}
