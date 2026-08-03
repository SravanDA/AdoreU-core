import { useState } from "react"
import { ActionButton } from "@/components/ui/action-button"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { updateStaffCommissionRuleAction } from "@/domains/revenue/actions/payroll.actions"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "framer-motion"

export function CommissionEditorModal({ member, onClose, onSaved }: { member: any, onClose: () => void, onSaved: () => void }) {
  const activeRule = member.commissionRules?.[0]
  
  const [loading, setLoading] = useState(false)
  const [commissionType, setCommissionType] = useState(activeRule?.commissionType || "percentage")
  const [rate, setRate] = useState(activeRule?.rate || 0)
  const [deductBackbarCost, setDeductBackbarCost] = useState(activeRule?.deductBackbarCost || false)
  const [slidingScaleTiers, setSlidingScaleTiers] = useState<any[]>(
    Array.isArray(activeRule?.slidingScaleTiers) ? activeRule.slidingScaleTiers : []
  )

  const handleAddTier = () => {
    setSlidingScaleTiers([...slidingScaleTiers, { threshold: 0, rate: 0 }])
  }

  const handleTierChange = (index: number, field: string, value: string) => {
    const newTiers = [...slidingScaleTiers]
    newTiers[index] = { ...newTiers[index], [field]: Number(value) }
    setSlidingScaleTiers(newTiers)
  }

  const handleRemoveTier = (index: number) => {
    const newTiers = [...slidingScaleTiers]
    newTiers.splice(index, 1)
    setSlidingScaleTiers(newTiers)
  }

  const handleSave = async () => {
    setLoading(true)
    const res = await updateStaffCommissionRuleAction(member.id, {
      commissionType,
      rate: Number(rate),
      deductBackbarCost,
      slidingScaleTiers: slidingScaleTiers.length > 0 ? slidingScaleTiers : null
    })
    
    if (res.success) {
      toast.success("Commission rule updated")
      onSaved()
    } else {
      toast.error(res.error || "Failed to update rule")
    }
    setLoading(false)
  }

  const content = (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", bounce: 0, duration: 0.3 }}
        className="bg-adu-surface border border-adu-border w-full max-w-lg rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-adu-border flex justify-between items-center">
          <div>
            <h2 className="text-xl font-medium text-adu-text tracking-tight">Edit Commission Rule</h2>
            <p className="text-sm text-adu-text-secondary mt-1">{member.fullName}</p>
          </div>
          <button onClick={onClose} className="text-adu-text-secondary hover:text-adu-text">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-adu-text">Commission Type</label>
            <select 
              value={commissionType}
              onChange={(e) => setCommissionType(e.target.value)}
              className="bg-transparent border border-adu-border rounded-lg px-3 py-2 text-sm text-adu-text outline-none focus:border-adu-text"
            >
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed Amount</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-adu-text">Base Rate {commissionType === 'percentage' ? '(%)' : '($)'}</label>
            <input 
              type="number"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="bg-transparent border border-adu-border rounded-lg px-3 py-2 text-sm text-adu-text outline-none focus:border-adu-text"
              placeholder="e.g. 40"
            />
          </div>

          <div className="flex items-center justify-between py-2 border-t border-adu-border pt-4">
            <div>
              <p className="text-sm text-adu-text font-medium">Deduct Backbar Costs</p>
              <p className="text-[13px] text-adu-text-secondary mt-1">Subtract product costs from service price before commission.</p>
            </div>
            <Switch checked={deductBackbarCost} onCheckedChange={setDeductBackbarCost} />
          </div>

          <div className="flex flex-col gap-4 border-t border-adu-border pt-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-adu-text font-medium">Sliding Scale Tiers</p>
                <p className="text-[13px] text-adu-text-secondary mt-1">Increase rate based on monthly revenue thresholds.</p>
              </div>
              <ActionButton onClick={handleAddTier} className="bg-adu-surface-hover text-adu-text border-transparent hover:bg-adu-border text-xs h-8 px-3">
                Add Tier
              </ActionButton>
            </div>
            
            {slidingScaleTiers.map((tier, index) => (
              <div key={index} className="flex gap-3 items-end bg-adu-surface-hover p-3 rounded-xl border border-adu-border/50">
                <div className="flex-1 flex flex-col gap-1.5">
                  <label className="text-[11px] text-adu-text-secondary uppercase font-medium">Revenue Threshold ($)</label>
                  <input 
                    type="number" 
                    value={tier.threshold}
                    onChange={(e) => handleTierChange(index, "threshold", e.target.value)}
                    className="bg-adu-surface border border-adu-border rounded-lg px-3 py-1.5 text-sm text-adu-text outline-none w-full"
                    placeholder="e.g. 1000"
                  />
                </div>
                <div className="flex-1 flex flex-col gap-1.5">
                  <label className="text-[11px] text-adu-text-secondary uppercase font-medium">New Rate {commissionType === 'percentage' ? '(%)' : '($)'}</label>
                  <input 
                    type="number" 
                    value={tier.rate}
                    onChange={(e) => handleTierChange(index, "rate", e.target.value)}
                    className="bg-adu-surface border border-adu-border rounded-lg px-3 py-1.5 text-sm text-adu-text outline-none w-full"
                    placeholder="e.g. 45"
                  />
                </div>
                <button 
                  onClick={() => handleRemoveTier(index)}
                  className="p-2 text-adu-text-secondary hover:text-red-400 bg-adu-surface border border-adu-border rounded-lg transition-colors h-[34px]"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
              </div>
            ))}
            
            {slidingScaleTiers.length === 0 && (
              <div className="text-sm text-adu-text-secondary italic text-center py-4 border border-dashed border-adu-border rounded-xl">
                No sliding scale tiers defined.
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-adu-border bg-adu-surface-hover flex justify-end gap-3">
          <ActionButton onClick={onClose} className="bg-transparent border-transparent text-adu-text hover:bg-adu-border">
            Cancel
          </ActionButton>
          <ActionButton onClick={handleSave} className="bg-adu-text text-adu-text-inverse hover:opacity-90">
            {loading ? "Saving..." : "Save Rule"}
          </ActionButton>
        </div>
      </motion.div>
    </div>
  )
  
  if (typeof document !== 'undefined') {
    return createPortal(
      <AnimatePresence>
        {content}
      </AnimatePresence>,
      document.body
    )
  }
  return null
}
