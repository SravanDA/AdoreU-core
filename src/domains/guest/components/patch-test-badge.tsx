"use client"

import { useState, useEffect } from "react"
import { ShieldCheck, AlertTriangle, Clock, AlertCircle } from "lucide-react"
import { getPatchTestStatusAction } from "../actions/patch-test.actions"
import { PatchTestDialog } from "./patch-test-dialog"
import { format } from "date-fns"

interface PatchTestBadgeProps {
  customerId: string
  customerName: string
  onStatusChange?: (hasValidTest: boolean) => void
}

export function PatchTestBadge({ customerId, customerName, onStatusChange }: PatchTestBadgeProps) {
  const [statusData, setStatusData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpenOpen] = useState(false)

  const fetchStatus = async () => {
    if (!customerId || customerId === "walk-in" || customerId === "quick-sale") {
      setLoading(false)
      return
    }
    try {
      const res = await getPatchTestStatusAction(customerId)
      if (res.success && res.data) {
        setStatusData(res.data)
        onStatusChange?.(res.data.hasValidTest)
      }
    } catch (err) {
      console.error("Failed to load patch test status", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStatus()
  }, [customerId])

  if (loading || !statusData) return null

  // 1. Positive Allergy Alert (Critical)
  if (statusData.isAllergic || statusData.status === "positive_allergy") {
    return (
      <>
        <button
          type="button"
          onClick={() => setDialogOpenOpen(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 transition-colors text-left"
          title="Known chemical allergy on file. Click to view/edit."
        >
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-400" />
          <span>Chemical Allergy Warning</span>
        </button>
        <PatchTestDialog
          open={dialogOpen}
          onOpenChange={setDialogOpenOpen}
          customerId={customerId}
          customerName={customerName}
          onSuccess={fetchStatus}
        />
      </>
    )
  }

  // 2. Valid Patch Test (Emerald)
  if (statusData.hasValidTest) {
    const testDate = statusData.lastTestDate ? format(new Date(statusData.lastTestDate), "dd MMM yyyy") : "Active"
    return (
      <>
        <button
          type="button"
          onClick={() => setDialogOpenOpen(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition-colors text-left"
          title={`Patch test valid until ${statusData.expiryDate ? format(new Date(statusData.expiryDate), "dd MMM yyyy") : "6 mos"}. Click to re-test.`}
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
          <span>Patch Test Valid ({testDate})</span>
        </button>
        <PatchTestDialog
          open={dialogOpen}
          onOpenChange={setDialogOpenOpen}
          customerId={customerId}
          customerName={customerName}
          onSuccess={fetchStatus}
        />
      </>
    )
  }

  // 3. Expired Test (Amber with clock)
  if (statusData.status === "expired") {
    return (
      <>
        <button
          type="button"
          onClick={() => setDialogOpenOpen(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 transition-colors text-left"
          title="Last patch test was over 6 months ago. Click to record new test."
        >
          <Clock className="w-3.5 h-3.5 shrink-0 text-amber-400" />
          <span>Patch Test Expired (Re-test Required)</span>
        </button>
        <PatchTestDialog
          open={dialogOpen}
          onOpenChange={setDialogOpenOpen}
          customerId={customerId}
          customerName={customerName}
          onSuccess={fetchStatus}
        />
      </>
    )
  }

  // 4. No Test On File (Amber warning)
  return (
    <>
      <button
        type="button"
        onClick={() => setDialogOpenOpen(true)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 transition-colors text-left"
        title="No allergy patch-test recorded. Required for hair color & chemical services. Click to record."
      >
        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
        <span>Patch Test Required (+ Record)</span>
      </button>
      <PatchTestDialog
        open={dialogOpen}
        onOpenChange={setDialogOpenOpen}
        customerId={customerId}
        customerName={customerName}
        onSuccess={fetchStatus}
      />
    </>
  )
}
