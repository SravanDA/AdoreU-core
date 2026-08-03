"use client"

import { useState, useEffect } from "react"
import { getCustomerProfileAction } from "@/domains/guest/actions/customer.actions"
import { Star, AlertTriangle, Crown } from "lucide-react"

export function CustomerHoverCardContent({ customerId, appointment }: { customerId: string, appointment?: any }) {
  const [profile, setProfile] = useState<any>(() => {
    if (appointment?.customer) {
      return {
        id: appointment.customer.id,
        fullName: appointment.customer.fullName,
        phone: appointment.customer.phone || "",
        isVip: appointment.customer.isVip,
        totalVisits: appointment.customer.totalVisits || 0,
        memberships: appointment.customer.activeMemberships || [],
        memories: []
      }
    }
    return null
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (customerId && !appointment?.customer && !profile) {
      setLoading(true)
      getCustomerProfileAction(customerId).then(res => {
        if (res.success) setProfile(res.data)
        setLoading(false)
      })
    }
  }, [customerId, appointment, profile])

  if (loading) {
    return (
      <div className="w-64 h-32 flex items-center justify-center">
        <div className="w-5 h-5 rounded-full border-2 border-adu-periwinkle/30 border-t-adu-periwinkle animate-spin" />
      </div>
    )
  }

  if (!profile) return <div className="w-64 p-4 text-adu-text-secondary text-caption2">Failed to load profile</div>

  const hasMembership = profile.memberships && profile.memberships.length > 0
  const hasNotes = profile.memories && profile.memories.filter((m: any) => ["medical", "allergy"].includes(m.category)).length > 0

  return (
    <div className="w-72 bg-adu-surface border border-adu-border  overflow-hidden rounded-[20px] p-0">
      <div className="p-4 bg-adu-surface border-b border-adu-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-adu-background flex items-center justify-center text-body font-medium text-adu-text-secondary border border-adu-border">
            {profile.fullName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h4 className="text-body font-semibold text-adu-text flex items-center gap-1.5 leading-tight">
              {profile.fullName}
              {profile.isVip && <Star className="w-3 h-3 text-adu-rose fill-adu-rose" />}
            </h4>
            <p className="text-caption2 text-adu-text-secondary font-medium">{profile.phone}</p>
          </div>
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-3 text-micro font-semibold uppercase tracking-wider">
          {profile.isVip ? (
            <span className="text-adu-rose bg-adu-rose/10 px-2 py-0.5">VIP Guest</span>
          ) : hasMembership ? (
            <span className="text-adu-periwinkle bg-adu-periwinkle/10 px-2 py-0.5">Member</span>
          ) : (
            <span className="text-adu-text-muted bg-adu-surface px-2 py-0.5">Regular</span>
          )}
          <span className="text-adu-text-muted">{profile.totalVisits} Visits</span>
        </div>
        
        {hasNotes && (
          <div className="mt-2 space-y-1.5">
            {profile.memories.filter((m: any) => ["medical", "allergy"].includes(m.category)).map((m: any) => (
              <div key={m.id} className="flex items-start gap-1.5 text-adu-warning">
                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <p className="text-caption2 leading-tight">{m.title}</p>
              </div>
            ))}
          </div>
        )}
        
        {appointment && appointment.appointmentServices && (
          <div className="mt-3 pt-3 border-t border-adu-border">
            <p className="text-micro font-semibold uppercase tracking-widest text-adu-text-muted mb-2">Services</p>
            <div className="space-y-1">
              {appointment.appointmentServices.map((s: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center text-caption2">
                  <span className="text-adu-text">{s.service.name}</span>
                  <span className="text-adu-text-muted font-medium">{s.durationMinutes}m</span>
                </div>
              ))}
            </div>
            {appointment.notes && (
              <div className="mt-2 p-2 bg-adu-surface text-micro text-adu-text-secondary italic border border-adu-border">
                "{appointment.notes}"
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
