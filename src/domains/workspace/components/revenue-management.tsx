"use client"

import { useState, useEffect } from "react"
import { listMembershipPlansAction, createMembershipPlanAction } from "@/domains/memberships/actions/membership.actions"
import { listPackageDefinitionsAction, createPackageDefinitionAction } from "@/domains/packages/actions/package.actions"
import { previewDailySettlement, closeOutDay } from "@/domains/checkout/actions/settlement.actions"
import { Button } from "@/components/ui/button"
import { ActionButton } from "@/components/ui/action-button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

export function RevenueManagement() {
  const [memberships, setMemberships] = useState<any[]>([])
  const [packages, setPackages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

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

  async function fetchRevenueData() {
    setLoading(true)
    const [mRes, pRes] = await Promise.all([
      listMembershipPlansAction(),
      listPackageDefinitionsAction()
    ])
    if (mRes.success) setMemberships(mRes.data)
    if (pRes.success) setPackages(pRes.data)
    setLoading(false)
  }

  useEffect(() => {
    fetchRevenueData()
  }, [])

  async function handlePreviewSettlement() {
    setSettling(true)
    try {
      const dateStr = new Date().toISOString()
      const data = await previewDailySettlement(dateStr)
      setSettlementData(data)
      setSettlementOpen(true)
    } catch (e: any) {
      toast.error(e.message || "Failed to preview settlement")
    }
    setSettling(false)
  }

  async function handleCloseOutDay() {
    setSettling(true)
    try {
      const dateStr = new Date().toISOString()
      await closeOutDay(dateStr, Number(settlementData?.expectedCash || 0), "Auto-closed from preview")
      toast.success("Day closed successfully")
      setSettlementOpen(false)
    } catch (e: any) {
      toast.error(e.message || "Failed to close out day")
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

  if (loading) {
    return <div className="flex items-center justify-center h-40"><p className="text-adu-text-muted">Loading revenue catalog…</p></div>
  }

  return (
    <div className="w-full pb-32 flex flex-col">
      {/* Daily Settlement Section */}
      <section className="px-8 md:px-12 py-12 border-b border-white/[0.04]">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-[1.1rem] font-semibold text-white">Daily Settlement</h2>
            <p className="text-[13px] text-adu-text-secondary mt-1">Close out the day and reconcile all transactions.</p>
          </div>
          <Button onClick={handlePreviewSettlement} disabled={settling} className="bg-white/[0.05] text-white hover:bg-white/[0.1] rounded-none h-9 px-4 text-[12px] font-semibold transition-colors">
            Preview Settlement
          </Button>
        </div>
      </section>

      {/* Memberships Section */}
      <section className="px-8 md:px-12 py-12 border-b border-white/[0.04]">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-[1.1rem] font-semibold text-white">Membership Plans</h2>
            <p className="text-[13px] text-adu-text-secondary mt-1">Membership programs for your most valued guests.</p>
          </div>
          <Button onClick={() => setPlanOpen(true)} className="bg-white/[0.05] text-white hover:bg-white/[0.1] rounded-none h-9 px-4 text-[12px] font-semibold transition-colors">
            + New Plan
          </Button>
        </div>

        {memberships.length === 0 ? (
          <div className="bg-white/[0.01] rounded-none p-12 text-center border border-white/[0.04]">
            <p className="text-[14px] text-adu-text-secondary mb-3">No membership programs yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {memberships.map((m) => (
              <div key={m.id} className="bg-white/[0.01] rounded-none p-8 border border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-[14px] font-semibold text-white">{m.name}</h3>
                  {!m.isActive && <span className="text-[10px] text-adu-text-muted uppercase tracking-wider">Inactive</span>}
                </div>
                <p className="text-[18px] font-semibold text-white mb-1">
                  ₹{Number(m.price).toLocaleString("en-IN")} <span className="text-[12px] text-adu-text-muted font-normal">/ {m.billingCycle}</span>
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
            <h2 className="text-[1.1rem] font-semibold text-white">Service Packages</h2>
            <p className="text-[13px] text-adu-text-secondary mt-1">Session packages that reward commitment.</p>
          </div>
          <Button onClick={() => setPackageOpen(true)} className="bg-white/[0.05] text-white hover:bg-white/[0.1] rounded-none h-9 px-4 text-[12px] font-semibold transition-colors">
            + New Package
          </Button>
        </div>

        {packages.length === 0 ? (
          <div className="bg-white/[0.01] rounded-none p-12 text-center border border-white/[0.04]">
            <p className="text-[14px] text-adu-text-secondary mb-3">No packages yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {packages.map((p) => (
              <div key={p.id} className="bg-white/[0.01] rounded-none p-8 border border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-[14px] font-semibold text-white">{p.name}</h3>
                  {!p.isActive && <span className="text-[10px] text-adu-text-muted uppercase tracking-wider">Inactive</span>}
                </div>
                <p className="text-[18px] font-semibold text-white mb-1">
                  ₹{Number(p.price).toLocaleString("en-IN")}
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
        <DialogContent className="bg-adu-surface border-white/10 text-white rounded-none">
          <DialogHeader>
            <DialogTitle className="text-[1.1rem]">New Membership Plan</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Plan Name</Label>
              <Input value={planData.name} onChange={e => setPlanData({...planData, name: e.target.value})} placeholder="e.g. AdoreU Platinum" className="bg-adu-background border-white/5 text-white" />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Price</Label>
              <Input type="number" value={planData.price} onChange={e => setPlanData({...planData, price: e.target.value})} placeholder="0" className="bg-adu-background border-white/5 text-white" />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Billing Cycle</Label>
              <Input value={planData.billingCycle} onChange={e => setPlanData({...planData, billingCycle: e.target.value})} placeholder="monthly" className="bg-adu-background border-white/5 text-white" />
            </div>
          </div>
          <ActionButton onClick={handleCreatePlan} disabled={submitting || !planData.name || !planData.price} className="w-full bg-adu-periwinkle text-adu-background font-semibold rounded-none h-11">
            Create Plan
          </ActionButton>
        </DialogContent>
      </Dialog>

      <Dialog open={packageOpen} onOpenChange={setPackageOpen}>
        <DialogContent className="bg-adu-surface border-white/10 text-white rounded-none">
          <DialogHeader>
            <DialogTitle className="text-[1.1rem]">New Service Package</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Package Name</Label>
              <Input value={pkgData.name} onChange={e => setPkgData({...pkgData, name: e.target.value})} placeholder="e.g. 5x Haircut Pack" className="bg-adu-background border-white/5 text-white" />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Price</Label>
              <Input type="number" value={pkgData.price} onChange={e => setPkgData({...pkgData, price: e.target.value})} placeholder="0" className="bg-adu-background border-white/5 text-white" />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Validity (Days)</Label>
              <Input type="number" value={pkgData.validityDays} onChange={e => setPkgData({...pkgData, validityDays: e.target.value})} placeholder="90" className="bg-adu-background border-white/5 text-white" />
            </div>
          </div>
          <ActionButton onClick={handleCreatePackage} disabled={submitting || !pkgData.name || !pkgData.price} className="w-full bg-adu-periwinkle text-adu-background font-semibold rounded-none h-11">
            Create Package
          </ActionButton>
        </DialogContent>
      </Dialog>

      <Dialog open={settlementOpen} onOpenChange={setSettlementOpen}>
        <DialogContent className="bg-adu-surface border-white/10 text-white rounded-none max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[1.1rem]">Daily Settlement Preview</DialogTitle>
            <DialogDescription className="text-adu-text-secondary">
              Review today's numbers before closing out.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {settlementData && (
              <>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-[13px] text-adu-text-secondary">Total Revenue</span>
                  <span className="font-semibold text-white">₹{Number(settlementData.totalRevenue).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-[13px] text-adu-text-secondary">Transactions</span>
                  <span className="text-white">{settlementData.transactionCount}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-[13px] text-adu-text-secondary">Total Tax</span>
                  <span className="text-white">₹{Number(settlementData.totalTax).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-[13px] text-adu-text-secondary">Tips</span>
                  <span className="text-white">₹{Number(settlementData.totalTips).toLocaleString("en-IN")}</span>
                </div>
              </>
            )}
          </div>
          <ActionButton onClick={handleCloseOutDay} disabled={settling} className="w-full bg-adu-periwinkle text-adu-background font-semibold rounded-none h-11">
            Confirm & Close Out Day
          </ActionButton>
        </DialogContent>
      </Dialog>
    </div>
  )
}
