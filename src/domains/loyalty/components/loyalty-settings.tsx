"use client"

import { useState, useEffect } from "react"
import { ActionButton } from "@/components/ui/action-button"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { getLoyaltyProgramAction, updateLoyaltyProgramAction, upsertLoyaltyTierAction, deleteLoyaltyTierAction } from "../actions/loyalty.actions"

export function LoyaltySettings() {
  const [loading, setLoading] = useState(true)
  const [program, setProgram] = useState<any>(null)
  const [tiers, setTiers] = useState<any[]>([])

  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    const res = await getLoyaltyProgramAction()
    if (res.success && res.data) {
      setProgram(res.data.program)
      setTiers(res.data.tiers || [])
    } else {
      setError(!res.success && typeof res.error === 'string' ? res.error : "Unknown error occurred")
    }
    setLoading(false)
  }

  const handleProgramToggle = async (checked: boolean) => {
    const res = await updateLoyaltyProgramAction({ isActive: checked })
    if (res.success) {
      setProgram({ ...program, isActive: checked })
      toast.success(`Loyalty program ${checked ? 'enabled' : 'disabled'}`)
    }
  }

  const handleSaveProgramConfig = async () => {
    const res = await updateLoyaltyProgramAction({
      pointsPerDollar: program.pointsPerDollar,
      redemptionRatio: program.redemptionRatio,
      slowDayMultiplier: program.slowDayMultiplier,
      referralBonusPoints: program.referralBonusPoints
    })
    if (res.success) {
      toast.success("Program settings saved")
    } else {
      toast.error(res.error || "Failed to save settings")
    }
  }

  if (loading) return <div className="text-adu-text-secondary">Loading loyalty settings...</div>
  if (error) return <div className="text-adu-critical font-medium bg-adu-critical/10 p-4 rounded-lg">Failed to load loyalty settings: {error}</div>
  if (!program) return null

  return (
    <div className="flex flex-col gap-8">
      {/* GLOBAL SETTINGS */}
      <div className="bg-adu-surface border border-adu-border p-6 rounded-[20px] max-w-5xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-medium text-adu-text tracking-tight">Gamified Loyalty & Rewards</h3>
            <p className="text-[13px] text-adu-text-secondary mt-1">Configure your tier-based points engine for referrals, retail, and slow-day bookings.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-adu-text font-medium">{program.isActive ? 'Active' : 'Paused'}</span>
            <Switch checked={program.isActive} onCheckedChange={handleProgramToggle} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mt-6 border-t border-adu-border pt-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-adu-text">Points Earned Per $1 Spent</label>
            <input 
              type="number"
              value={program.pointsPerDollar}
              onChange={(e) => setProgram({...program, pointsPerDollar: Number(e.target.value)})}
              className="bg-transparent border border-adu-border rounded-lg px-3 py-2 text-sm text-adu-text outline-none focus:border-adu-text"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-adu-text">Redemption Ratio</label>
            <div className="flex items-center gap-2">
              <input 
                type="number"
                value={program.redemptionRatio}
                onChange={(e) => setProgram({...program, redemptionRatio: Number(e.target.value)})}
                className="bg-transparent border border-adu-border rounded-lg px-3 py-2 text-sm text-adu-text outline-none focus:border-adu-text w-24"
              />
              <span className="text-sm text-adu-text-secondary">points = $1 discount</span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-adu-text">Referral Bonus (Points)</label>
            <input 
              type="number"
              value={program.referralBonusPoints}
              onChange={(e) => setProgram({...program, referralBonusPoints: Number(e.target.value)})}
              className="bg-transparent border border-adu-border rounded-lg px-3 py-2 text-sm text-adu-text outline-none focus:border-adu-text"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-adu-text">Slow Day Multiplier</label>
            <input 
              type="number"
              step="0.1"
              value={program.slowDayMultiplier}
              onChange={(e) => setProgram({...program, slowDayMultiplier: Number(e.target.value)})}
              className="bg-transparent border border-adu-border rounded-lg px-3 py-2 text-sm text-adu-text outline-none focus:border-adu-text"
            />
            <span className="text-xs text-adu-text-secondary">Bonus multiplier on slow days (e.g. 1.5x)</span>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <ActionButton onClick={handleSaveProgramConfig} className="bg-adu-text text-adu-text-inverse h-9">
            Save Engine Settings
          </ActionButton>
        </div>
      </div>

      {/* TIERS SETTINGS */}
      <div className="bg-adu-surface border border-adu-border p-6 rounded-[20px] max-w-5xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-medium text-adu-text tracking-tight">VIP Tiers</h3>
            <p className="text-[13px] text-adu-text-secondary mt-1">Customers automatically unlock higher tiers as their lifetime points grow.</p>
          </div>
        </div>

        <div className="border border-adu-border rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-adu-surface-hover border-b border-adu-border">
                <th className="p-4 text-xs font-medium text-adu-text-secondary uppercase">Tier Name</th>
                <th className="p-4 text-xs font-medium text-adu-text-secondary uppercase">Threshold (Pts)</th>
                <th className="p-4 text-xs font-medium text-adu-text-secondary uppercase">Earn Multiplier</th>
                <th className="p-4 text-xs font-medium text-adu-text-secondary uppercase">Color</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-adu-border">
              {tiers.map((tier) => (
                <tr key={tier.id} className="hover:bg-adu-surface-hover/50 transition-colors">
                  <td className="p-4 font-medium text-adu-text text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: tier.hexColor }}></div>
                      {tier.name}
                    </div>
                  </td>
                  <td className="p-4 text-sm text-adu-text">{tier.minPoints}</td>
                  <td className="p-4 text-sm text-adu-text">{tier.earnMultiplier}x</td>
                  <td className="p-4 text-sm text-adu-text uppercase font-mono">{tier.hexColor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
