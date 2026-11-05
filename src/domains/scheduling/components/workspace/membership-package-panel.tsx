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
    return null
  }

  return (
    <div className="bg-card border border-border/50 rounded-lg p-5">
      <h3 className="text-sm font-medium text-foreground mb-4">Memberships & Packages</h3>
      
      <div className="space-y-3">
        {memberships.map((m: any) => (
          <div key={m.id} className="bg-muted/30 border border-border/50 rounded-lg p-4 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <p className="text-sm font-medium text-foreground">{m.Membership?.name || "Membership"}</p>
                </div>
                <p className="text-xs text-muted-foreground">Active Member</p>
              </div>

              <Button variant="outline" className="text-xs h-7 px-2.5 rounded border-border/60 hover:bg-muted/80 text-foreground">
                View Benefits
              </Button>
            </div>
          </div>
        ))}

        {packages.map((p: any) => {
          const totalRedeemed = p.redemptions?.length || 0
          const totalSessions = p.package?.packageServices?.reduce((sum: number, ps: any) => sum + ps.sessionCount, 0) || 0
          const remaining = Math.max(0, totalSessions - totalRedeemed)
          return (
            <div key={p.id} className="bg-muted/30 border border-border/50 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <Gift className="w-3.5 h-3.5 text-muted-foreground" />
                    <p className="text-sm font-medium text-foreground">{p.package?.name}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {remaining} of {totalSessions} sessions remaining
                  </p>
                </div>
                {remaining > 0 ? (
                  <Button variant="outline" className="text-xs h-7 px-2.5 rounded border-border/60 hover:bg-muted/80 text-foreground">
                    Redeem Session
                  </Button>
                ) : (
                  <span className="flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3" /> Redeemed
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
