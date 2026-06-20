// AdoreU — Priority Card V2
// Today's single highest-value action. One customer. One focus.
// Design: Photo/avatar, context, potential value, two actions.

import type { PriorityCustomer } from "@/domains/intelligence/types/owner-intelligence.types"
import { Phone, MessageCircle } from "lucide-react"

interface PriorityCardProps {
  customer: PriorityCustomer | null
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function PriorityCard({ customer }: PriorityCardProps) {
  if (!customer) {
    return (
      <div className="bg-transparent p-8 flex flex-col justify-center min-h-[240px]">
        <p className="text-[11px] text-adu-text-muted tracking-wide uppercase mb-2">Today&apos;s Priority</p>
        <p className="text-[14px] text-adu-text-secondary leading-relaxed">
          All high-value clients are on track. No urgent actions required today.
        </p>
      </div>
    )
  }

  const whatsappLink = `https://wa.me/${customer.phone.replace(/\D/g, "")}`
  const callLink = `tel:${customer.phone}`

  return (
    <div className="bg-transparent p-8 flex flex-col gap-6 h-full">
      {/* Section Label */}
      <p className="text-[11px] font-bold text-adu-rose/80 tracking-wide uppercase">Today&apos;s Priority</p>

      {/* Customer Row */}
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div className="w-14 h-14 rounded-full bg-adu-surface flex items-center justify-center shrink-0 ring-2 ring-white/[0.06]">
          {customer.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={customer.avatarUrl}
              alt={customer.name}
              className="w-14 h-14 rounded-full object-cover"
            />
          ) : (
            <span className="text-[18px] font-semibold text-adu-text-secondary">
              {getInitials(customer.name)}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="text-[16px] font-semibold text-white truncate">
              {customer.name}
            </p>
            {customer.isVip && (
              <span className="shrink-0 px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase bg-adu-periwinkle/20 text-adu-periwinkle rounded-none border border-adu-periwinkle/20">
                VIP
              </span>
            )}
          </div>
          <p className="text-[12px] text-adu-text-muted">
            Last visit {customer.lastVisitDaysAgo} days ago
          </p>
          <p className="text-[12px] text-adu-text-muted">
            {customer.visitRhythm}
          </p>
        </div>
      </div>

      {/* Dynamic Context (Packages/Memberships) */}
      {(customer.packageStatus || customer.membershipStatus) && (
        <div className="bg-white/[0.02] p-4 border-y border-white/[0.04] -mx-8 px-8">
          {customer.packageStatus && (
            <p className="text-[12px] text-adu-text-secondary mb-1">
              <span className="text-white/30 uppercase text-[10px] tracking-wider mr-2">Package</span>
              {customer.packageStatus}
            </p>
          )}
          {customer.membershipStatus && (
            <p className="text-[12px] text-adu-text-secondary">
              <span className="text-white/30 uppercase text-[10px] tracking-wider mr-2">Membership</span>
              {customer.membershipStatus}
            </p>
          )}
        </div>
      )}

      {/* Potential Value */}
      <div>
        <p className="text-[11px] text-adu-text-muted mb-0.5 uppercase tracking-wide">
          {customer.opportunityValue ? 'Opportunity Value' : 'Potential Annual Value'}
        </p>
        <p className="text-[22px] font-semibold text-adu-periwinkle tracking-tight">
          ₹{((customer.opportunityValue ?? customer.potentialAnnualValue) || 0).toLocaleString("en-IN")}
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-0 mt-auto border border-white/[0.2]">
        <a
          href={callLink}
          className="flex-1 flex items-center justify-center gap-2 h-12 text-[13px] font-medium text-white hover:bg-white/[0.05] transition-colors border-r border-white/[0.2]"
        >
          <Phone className="w-3.5 h-3.5 opacity-70" />
          Call
        </a>
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-2 h-12 bg-white text-black text-[13px] font-semibold hover:bg-gray-200 transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          {customer.recommendedActionLabel || 'WhatsApp'}
        </a>
      </div>
    </div>
  )
}

export function PriorityCardSkeleton() {
  return (
    <div className="bg-transparent p-8 flex flex-col gap-6 min-h-[240px] relative overflow-hidden">
      {/* Label */}
      <div className="h-2 w-24 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />

      {/* Customer row */}
      <div className="flex items-center gap-4">
        {/* Avatar circle */}
        <div className="w-14 h-14 rounded-full bg-transparent border border-white/[0.06] adu-shimmer shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-28 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
          <div className="h-2 w-32 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
          <div className="h-2 w-20 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
        </div>
      </div>

      {/* Value area */}
      <div>
        <div className="h-2 w-20 bg-transparent border border-white/[0.06] adu-shimmer rounded-none mb-2" />
        <div className="h-5 w-24 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>

      {/* Action buttons row */}
      <div className="flex gap-2 mt-auto">
        <div className="flex-1 h-10 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
        <div className="flex-1 h-10 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>
    </div>
  )
}
