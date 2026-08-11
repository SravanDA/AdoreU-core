"use client"

import { useState, useEffect } from "react"
import { getLoyaltyMemberAction } from "../actions/loyalty.actions"

export function LoyaltyMemberCard({ customerId }: { customerId: string }) {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    loadData()
  }, [customerId])

  const loadData = async () => {
    setLoading(true)
    const res = await getLoyaltyMemberAction(customerId)
    if (res.success && res.data) {
      setData(res.data)
    }
    setLoading(false)
  }

  if (loading) {
    return <div className="animate-pulse bg-adu-surface border border-adu-border p-4 rounded-xl h-[120px]"></div>
  }

  if (!data) return null

  const { currentPoints, lifetimePoints, currentTier, transactions } = data

  return (
    <div className="bg-adu-surface border border-adu-border p-5 rounded-[12px] flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-adu-text tracking-tight">Loyalty & Rewards</h3>
        {currentTier && (
          <div 
            className="text-[10px] uppercase font-medium px-2 py-0.5 rounded-full border border-black/10"
            style={{ backgroundColor: currentTier.hexColor, color: currentTier.hexColor === 'var(--text)' ? 'var(--foreground)' : 'var(--adu-surface)' }}
          >
            {currentTier.name} Member
          </div>
        )}
      </div>

      <div className="flex flex-col">
        <span className="text-xl tracking-tight font-medium text-adu-text tracking-tight">{currentPoints} <span className="text-sm text-adu-text-secondary font-medium">pts</span></span>
        <span className="text-[11px] text-adu-text-secondary uppercase tracking-tight font-medium mt-1">Available Balance</span>
      </div>

      <div className="border-t border-adu-border pt-3 mt-1">
        <div className="flex justify-between items-center text-xs text-adu-text-secondary mb-2">
          <span>Recent Activity</span>
          <span>Lifetime: {lifetimePoints} pts</span>
        </div>
        <div className="flex flex-col gap-2">
          {transactions.slice(0, 3).map((t: any) => (
            <div key={t.id} className="flex justify-between items-center bg-adu-background/50 rounded p-2">
              <span className="text-[11px] text-adu-text truncate max-w-[150px]">{t.description || t.type}</span>
              <span className={`text-[11px] font-medium ${t.points > 0 ? 'text-adu-success' : 'text-adu-text-secondary'}`}>
                {t.points > 0 ? '+' : ''}{t.points}
              </span>
            </div>
          ))}
          {transactions.length === 0 && (
            <div className="text-[11px] text-adu-text-secondary italic">No recent activity</div>
          )}
        </div>
      </div>
    </div>
  )
}
