"use client"

import { Crown, Gift, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Props {
  customer: any
}

export function MembershipPackagePanel({ customer }: Props) {
  if (!customer) return null

  const memberships = customer.memberships || []
  const packages = customer.packages || []

  if (memberships.length === 0 && packages.length === 0) {
    return null // Don't show if they have neither
  }

  return (
    <div className="bg-adu-surface border border-adu-border p-5">
      <h3 className="text-body font-semibold text-adu-text mb-4">Memberships & Packages</h3>
      
      <div className="space-y-4">
        {memberships.map((m: any) => (
          <div key={m.id} className="bg-gradient-to-r from-adu-rose/10 to-transparent border border-adu-rose/20 p-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 opacity-10">
              <Crown className="w-16 h-16 text-adu-rose" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-1">
                <Crown className="w-4 h-4 text-adu-rose" />
                <p className="text-body font-semibold text-adu-rose">{m.Membership?.name}</p>
              </div>
              <p className="text-caption2 text-adu-rose/70 mb-3">Active Member</p>
              
              {/* Optional: Show usages if available, for now just a generic apply button */}
              <Button className="text-micro font-medium text-adu-rose bg-adu-rose/10 hover:bg-adu-rose/20 transition-colors border border-adu-rose/20"> View Benefits </Button> </div> </div> ))} {packages.map((p: any) => { const totalRedeemed = p.redemptions?.length || 0; const totalSessions = p.package?.packageServices?.reduce((sum: number, ps: any) => sum + ps.sessionCount, 0) || 0; const remaining = Math.max(0, totalSessions - totalRedeemed); return ( <div key={p.id} className="bg-adu-surface border border-adu-border p-4"> <div className="flex items-start justify-between"> <div> <div className="flex items-center gap-2 mb-1"> <Gift className="w-4 h-4 text-adu-text-secondary" />
                    <p className="text-body font-medium text-adu-text">{p.package?.name}</p>
                  </div>
                  <p className="text-caption2 text-adu-text-muted">
                    {remaining} of {totalSessions} sessions remaining
                  </p>
                </div>
                {remaining > 0 ? (
                  <Button variant="ghost" className="text-micro text-adu-background hover:bg-adu-surface-hover font-medium transition-colors"> Redeem Session </Button> ) : ( <span className="flex items-center gap-1 text-micro text-adu-positive bg-adu-positive/10 px-2 py-1"> <CheckCircle2 className="w-3 h-3" /> Fully Redeemed
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
