"use client"

import { useState, useEffect } from "react"
import { ActionButton } from "@/components/ui/action-button"
import { toast } from "sonner"
import { getStaffCommissionRulesAction, getPayRunsAction, generatePayrollExportAction } from "@/domains/revenue/actions/payroll.actions"
import { Switch } from "@/components/ui/switch"
import { CommissionEditorModal } from "./commission-editor-modal"

export function PayrollSettings() {
  const [loading, setLoading] = useState(true)
  const [staff, setStaff] = useState<any[]>([])
  const [payRuns, setPayRuns] = useState<any[]>([])
  const [editingMember, setEditingMember] = useState<any | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    const [staffRes, payRunsRes] = await Promise.all([
      getStaffCommissionRulesAction(),
      getPayRunsAction()
    ])
    if (staffRes.success) setStaff(staffRes.data || [])
    if (payRunsRes.success) setPayRuns(payRunsRes.data || [])
    setLoading(false)
  }

  const handleDownloadCsv = async (payRunId: string) => {
    const res = await generatePayrollExportAction(payRunId)
    if (res.success && res.data) {
      const blob = new Blob([res.data], { type: "text/csv" })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.setAttribute("hidden", "")
      a.setAttribute("href", url)
      a.setAttribute("download", `payroll_export_${payRunId}.csv`)
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      toast.success("Payroll exported successfully")
    } else {
      toast.error(!res.success && typeof res.error === 'string' ? res.error : "Failed to export payroll")
    }
  }

  if (loading) return <div className="text-adu-text-secondary">Loading payroll settings...</div>

  return (
    <div className="flex flex-col gap-8">
      {editingMember && (
        <CommissionEditorModal 
          member={editingMember} 
          onClose={() => setEditingMember(null)}
          onSaved={() => {
            setEditingMember(null)
            loadData()
          }}
        />
      )}

      <div className="bg-adu-surface border border-adu-border p-6 rounded-[20px] max-w-5xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-medium text-adu-text tracking-tight">Staff Commission Rules</h3>
            <p className="text-[13px] text-adu-text-secondary mt-1">Configure sliding scale tiers and backbar deductions for your team.</p>
          </div>
        </div>

        <div className="border border-adu-border rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-adu-surface-hover border-b border-adu-border">
                <th className="p-4 text-xs font-medium text-adu-text-secondary uppercase">Staff Member</th>
                <th className="p-4 text-xs font-medium text-adu-text-secondary uppercase">Active Rule Type</th>
                <th className="p-4 text-xs font-medium text-adu-text-secondary uppercase">Base Rate</th>
                <th className="p-4 text-xs font-medium text-adu-text-secondary uppercase">Deduct Backbar</th>
                <th className="p-4 text-xs font-medium text-adu-text-secondary uppercase">Sliding Scale</th>
                <th className="p-4 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-adu-border">
              {staff.map(member => {
                const activeRule = member.commissionRules?.[0]
                return (
                  <tr key={member.id} className="hover:bg-adu-surface-hover/50 transition-colors group">
                    <td className="p-4">
                      <div className="font-medium text-adu-text text-sm">{member.fullName}</div>
                      <div className="text-xs text-adu-text-secondary">{member.title || "Stylist"}</div>
                    </td>
                    <td className="p-4 text-sm text-adu-text capitalize">
                      {activeRule ? activeRule.commissionType : "None"}
                    </td>
                    <td className="p-4 text-sm text-adu-text">
                      {activeRule ? (activeRule.commissionType === 'percentage' ? `${activeRule.rate}%` : `$${activeRule.rate}`) : "-"}
                    </td>
                    <td className="p-4">
                      {activeRule ? (
                        <Switch checked={activeRule.deductBackbarCost} disabled />
                      ) : "-"}
                    </td>
                    <td className="p-4 text-sm text-adu-text">
                      {activeRule?.slidingScaleTiers ? "Enabled" : "Disabled"}
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => setEditingMember(member)}
                        className="text-[13px] text-adu-text-secondary hover:text-adu-text font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                )
              })}
              {staff.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-adu-text-secondary text-sm">
                    No staff members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-adu-surface border border-adu-border p-6 rounded-[20px] max-w-5xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-medium text-adu-text tracking-tight">Payroll Exports</h3>
            <p className="text-[13px] text-adu-text-secondary mt-1">Download historical pay runs for Gusto, ADP, or your accounting software.</p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {payRuns.map(pr => (
            <div key={pr.id} className="flex items-center justify-between p-4 border border-adu-border rounded-xl hover:border-adu-text/20 transition-colors">
              <div>
                <div className="font-medium text-adu-text text-sm">Pay Period: {new Date(pr.periodStart).toLocaleDateString()} - {new Date(pr.periodEnd).toLocaleDateString()}</div>
                <div className="text-xs text-adu-text-secondary mt-1">Status: <span className="capitalize">{pr.status}</span> • Total Gross: ${Number(pr.totalGrossPay).toFixed(2)}</div>
              </div>
              <ActionButton 
                onClick={() => handleDownloadCsv(pr.id)}
                className="bg-transparent border border-adu-border text-adu-text hover:bg-adu-surface-hover text-sm h-8"
              >
                Download CSV
              </ActionButton>
            </div>
          ))}
          {payRuns.length === 0 && (
            <div className="p-8 text-center text-adu-text-secondary text-sm border border-dashed border-adu-border rounded-xl">
              No historical pay runs available.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
