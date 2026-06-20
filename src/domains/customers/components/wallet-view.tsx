"use client"

import { useState, useEffect } from "react"
import { getActiveMembershipsAction, issueMembershipAction, listMembershipPlansAction } from "@/domains/memberships/actions/membership.actions"
import { getActivePackagesAction, issuePackageAction, listPackageDefinitionsAction } from "@/domains/packages/actions/package.actions"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ActionButton } from "@/components/ui/action-button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

export function WalletView({ customerId }: { customerId: string }) {
  const [memberships, setMemberships] = useState<any[]>([])
  const [packages, setPackages] = useState<any[]>([])
  const [availablePlans, setAvailablePlans] = useState<any[]>([])
  const [availablePackages, setAvailablePackages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [sellPlanOpen, setSellPlanOpen] = useState(false)
  const [sellPkgOpen, setSellPkgOpen] = useState(false)
  const [selectedPlanId, setSelectedPlanId] = useState("")
  const [selectedPkgId, setSelectedPkgId] = useState("")
  const [submitting, setSubmitting] = useState(false)

  async function fetchWallet() {
    setLoading(true)
    const [mRes, pRes, plansRes, pkgsRes] = await Promise.all([
      getActiveMembershipsAction(customerId),
      getActivePackagesAction(customerId),
      listMembershipPlansAction(),
      listPackageDefinitionsAction()
    ])
    if (mRes.success) setMemberships(mRes.data)
    if (pRes.success) setPackages(pRes.data)
    if (plansRes.success) setAvailablePlans(plansRes.data)
    if (pkgsRes.success) setAvailablePackages(pkgsRes.data)
    setLoading(false)
  }

  useEffect(() => {
    fetchWallet()
  }, [customerId])

  async function handleSellPlan() {
    if (!selectedPlanId) return
    setSubmitting(true)
    const plan = availablePlans.find(p => p.id === selectedPlanId)
    await issueMembershipAction({
      customerId,
      planId: selectedPlanId,
      paidAmount: Number(plan?.price || 0)
    })
    setSellPlanOpen(false)
    setSelectedPlanId("")
    setSubmitting(false)
    fetchWallet()
  }

  async function handleSellPackage() {
    if (!selectedPkgId) return
    setSubmitting(true)
    const pkg = availablePackages.find(p => p.id === selectedPkgId)
    await issuePackageAction({
      customerId,
      packageId: selectedPkgId,
      paidAmount: Number(pkg?.price || 0)
    })
    setSellPkgOpen(false)
    setSelectedPkgId("")
    setSubmitting(false)
    fetchWallet()
  }

  if (loading) {
    return <div className="flex items-center justify-center h-40"><p className="text-adu-text-muted">Loading wallet…</p></div>
  }

  const isEmpty = memberships.length === 0 && packages.length === 0

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[1.1rem] font-semibold text-white">Customer Wallet</h2>
          <p className="text-[13px] text-adu-text-secondary mt-1">Active memberships and prepaid packages.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setSellPkgOpen(true)} className="bg-white/[0.05] text-white hover:bg-white/[0.1] rounded-none h-9 px-4 text-[12px] font-semibold transition-colors">
            Sell Package
          </Button>
          <Button onClick={() => setSellPlanOpen(true)} className="bg-white/[0.05] text-white hover:bg-white/[0.1] rounded-none h-9 px-4 text-[12px] font-semibold transition-colors">
            Sell Membership
          </Button>
        </div>
      </div>

      {isEmpty ? (
        <div className="bg-adu-surface rounded-none p-8 text-center border border-dashed border-white/10">
          <p className="text-[14px] text-adu-text-secondary mb-3">Wallet is empty.</p>
          <p className="text-[12px] text-adu-text-muted">No active memberships or packages.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {memberships.map((m) => (
            <div key={m.id} className="bg-adu-surface rounded-none p-5 border border-adu-periwinkle/30">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-[15px] font-semibold text-white">{m.plan.name}</h3>
                  <p className="text-[12px] text-adu-text-muted mt-0.5">Membership • Renews {new Date(m.endDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}</p>
                </div>
                <span className="bg-adu-periwinkle/10 text-adu-periwinkle text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full">
                  Active
                </span>
              </div>
              <div className="space-y-2 mt-4">
                {m.plan.benefits.map((b: any) => (
                  <div key={b.id} className="flex items-center gap-2 text-[13px] text-white">
                    <span className="text-adu-periwinkle">✓</span>
                    {b.benefitType === "discount_percentage" && `${b.value}% Discount`}
                    {b.benefitType === "discount_fixed" && `₹${b.value} Off`}
                    {b.benefitType === "free_sessions" && `${b.value} Free Sessions`}
                  </div>
                ))}
              </div>
            </div>
          ))}

          {packages.map((p) => {
            // Calculate remaining sessions across all included services
            const totalSessions = p.package.packageServices.reduce((acc: number, ps: any) => acc + ps.sessionCount, 0)
            const redeemed = p.redemptions.length
            const remaining = totalSessions - redeemed

            return (
              <div key={p.id} className="bg-adu-surface rounded-none p-5 border border-adu-sky/30">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-[15px] font-semibold text-white">{p.package.name}</h3>
                    <p className="text-[12px] text-adu-text-muted mt-0.5">Package • Expires {new Date(p.expiryDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}</p>
                  </div>
                  <span className="bg-adu-sky/10 text-adu-sky text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full">
                    Active
                  </span>
                </div>
                
                <div className="mt-4">
                  <div className="flex justify-between text-[12px] mb-2">
                    <span className="text-adu-text-secondary">{remaining} sessions left</span>
                    <span className="text-adu-text-muted">{redeemed} / {totalSessions} used</span>
                  </div>
                  <div className="w-full bg-black/40 rounded-full h-1.5">
                    <div className="bg-adu-sky h-1.5 rounded-full" style={{ width: `${(redeemed / totalSessions) * 100}%` }} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Dialog open={sellPlanOpen} onOpenChange={setSellPlanOpen}>
        <DialogContent className="bg-adu-surface border-white/10 text-white rounded-none">
          <DialogHeader>
            <DialogTitle className="text-[1.1rem]">Sell Membership</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <Label className="text-[12px] text-adu-text-secondary">Select Plan</Label>
            <Select value={selectedPlanId} onValueChange={(v) => { if (v) setSelectedPlanId(v) }}>
              <SelectTrigger className="bg-adu-background border-white/5 h-11 rounded-none">
                <SelectValue placeholder="Select plan..." />
              </SelectTrigger>
              <SelectContent className="bg-adu-background border-white/10 rounded-none text-white">
                {availablePlans.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.name} - ₹{Number(p.price).toLocaleString("en-IN")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <ActionButton onClick={handleSellPlan} disabled={!selectedPlanId || submitting} className="w-full h-11 rounded-none bg-adu-periwinkle font-semibold text-adu-background">
            Confirm Sale
          </ActionButton>
        </DialogContent>
      </Dialog>

      <Dialog open={sellPkgOpen} onOpenChange={setSellPkgOpen}>
        <DialogContent className="bg-adu-surface border-white/10 text-white rounded-none">
          <DialogHeader>
            <DialogTitle className="text-[1.1rem]">Sell Package</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <Label className="text-[12px] text-adu-text-secondary">Select Package</Label>
            <Select value={selectedPkgId} onValueChange={(v) => { if (v) setSelectedPkgId(v) }}>
              <SelectTrigger className="bg-adu-background border-white/5 h-11 rounded-none">
                <SelectValue placeholder="Select package..." />
              </SelectTrigger>
              <SelectContent className="bg-adu-background border-white/10 rounded-none text-white">
                {availablePackages.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.name} - ₹{Number(p.price).toLocaleString("en-IN")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <ActionButton onClick={handleSellPackage} disabled={!selectedPkgId || submitting} className="w-full h-11 rounded-none bg-adu-periwinkle font-semibold text-adu-background">
            Confirm Sale
          </ActionButton>
        </DialogContent>
      </Dialog>
    </div>
  )
}
