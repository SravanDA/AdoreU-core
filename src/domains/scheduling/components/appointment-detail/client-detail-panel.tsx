"use client"

import { User, CreditCard, Calendar, Clock, Star, Heart } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { format } from "date-fns"
import { AppointmentFormulaCard } from "@/domains/guest/components/appointment-formula-card"

interface Props {
  customer: any
  isReceiptMode?: boolean
  onClearClient?: () => void
}

/**
 * Left-rail client context panel (Stage 2).
 * 
 * When a client is selected, this panel serves as a rich contextual workspace
 * displaying their avatar, membership, wallet balance, recent activity, 
 * and AI suggestions.
 */
export function ClientDetailPanel({ customer, isReceiptMode, onClearClient }: Props) {
  if (!customer) return null

  const initials = customer.fullName
    ? customer.fullName.split(" ").map((n: string) => n[0]).join("").substring(0, 2).toUpperCase()
    : "?"

  const isQuickSale = customer.id === "quick-sale"

  return (
    <div className="w-full h-full flex flex-col pt-8 px-6 pb-6 overflow-y-auto hide-scrollbar">
      {/* Header */}
      <div className="flex justify-between items-start mb-6 w-full">
        <h3 style={{ fontSize: '15px', fontWeight: 510, color: 'var(--foreground)' }}>Client Details</h3>
        {!isReceiptMode && (
          <button 
            onClick={onClearClient}
            className="text-[13px] hover:opacity-80 transition-colors"
            style={{ color: 'var(--adu-text-muted)', textDecoration: 'underline', textUnderlineOffset: '4px' }}
          >
            Change
          </button>
        )}
      </div>

      <div className="flex flex-col items-center text-center mb-8">
        {isQuickSale ? (
          <>
            <div
              className="w-20 h-20 mb-4 flex items-center justify-center"
              style={{ borderRadius: '12px', background: 'var(--adu-surface-hover)', border: '1px solid var(--border)' }}
            >
              <User className="w-5 h-5" style={{ color: 'var(--adu-text-muted)' }} />
            </div>
            <h2 className="text-[19px] font-medium tracking-tight" style={{ color: 'var(--foreground)', fontWeight: 510 }}>
              Quick Sale
            </h2>
          </>
        ) : (
          <>
            <Avatar className="w-20 h-20 mb-4" style={{ borderRadius: '12px', border: '1px solid var(--border)' }}>
              <AvatarImage src={customer.avatarUrl} className="object-cover" style={{ borderRadius: '12px' }} />
              <AvatarFallback 
                className="text-lg tracking-tight font-medium"
                style={{ 
                  borderRadius: '12px', 
                  background: 'linear-gradient(135deg, var(--adu-rose) 0%, var(--adu-periwinkle) 100%)', 
                  color: 'var(--foreground)' 
                }}
              >
                {initials}
              </AvatarFallback>
            </Avatar>
            <h2 className="text-[19px] font-medium tracking-tight mb-1" style={{ color: 'var(--foreground)', fontWeight: 510 }}>
              {customer.fullName}
            </h2>
            <div className="flex items-center gap-2 mb-2">
              <span 
                className="px-2 py-0.5 text-[11px] font-medium uppercase tracking-tight rounded" 
                style={{ background: 'var(--surface)', color: 'var(--adu-warning)', border: '1px solid var(--surface)' }}
              >
                VIP
              </span>
            </div>
            {customer.email && (
              <p className="text-[13px] truncate w-full px-2" style={{ color: 'var(--muted-foreground)' }}>
                {customer.email}
              </p>
            )}
          </>
        )}
      </div>

      {!isQuickSale && (
        <>
          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 gap-3 mb-8">
            <div className="flex flex-col p-3 rounded-[8px]" style={{ background: 'color-mix(in srgb, var(--adu-tint) 2%, transparent)', border: '1px solid var(--border)' }}>
              <span className="flex items-center gap-1.5 mb-1" style={{ fontSize: '12px', color: 'var(--muted-foreground)' }}>
                <CreditCard className="w-3.5 h-3.5" /> Wallet
              </span>
              <span style={{ fontSize: '14px', fontWeight: 510, color: 'var(--foreground)' }}>₹1,500</span>
            </div>
            <div className="flex flex-col p-3 rounded-[8px]" style={{ background: 'color-mix(in srgb, var(--adu-tint) 2%, transparent)', border: '1px solid var(--border)' }}>
              <span className="flex items-center gap-1.5 mb-1" style={{ fontSize: '12px', color: 'var(--muted-foreground)' }}>
                <Star className="w-3.5 h-3.5" /> Outstanding
              </span>
              <span style={{ fontSize: '14px', fontWeight: 510, color: 'var(--adu-critical)' }}>₹400</span>
            </div>
            <div className="flex flex-col p-3 rounded-[8px]" style={{ background: 'color-mix(in srgb, var(--adu-tint) 2%, transparent)', border: '1px solid var(--border)' }}>
              <span className="flex items-center gap-1.5 mb-1" style={{ fontSize: '12px', color: 'var(--muted-foreground)' }}>
                <Clock className="w-3.5 h-3.5" /> Last Visit
              </span>
              <span style={{ fontSize: '14px', fontWeight: 510, color: 'var(--foreground)' }}>12 days ago</span>
            </div>
            <div className="flex flex-col p-3 rounded-[8px]" style={{ background: 'color-mix(in srgb, var(--adu-tint) 2%, transparent)', border: '1px solid var(--border)' }}>
              <span className="flex items-center gap-1.5 mb-1" style={{ fontSize: '12px', color: 'var(--muted-foreground)' }}>
                <Calendar className="w-3.5 h-3.5" /> Upcoming
              </span>
              <span style={{ fontSize: '14px', fontWeight: 510, color: 'var(--foreground)' }}>2 appts</span>
            </div>
          </div>

          {/* Technical Formula & Patch-Test Card */}
          <div className="mb-6">
            <AppointmentFormulaCard 
              customerId={customer.id} 
              customerName={customer.fullName || "Guest"} 
            />
          </div>

          {/* AI Suggestions / Contextual Hints */}
          <div className="flex flex-col gap-3 mb-8">
            <h3 style={{ fontSize: '13px', fontWeight: 510, color: 'var(--adu-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Suggestions
            </h3>
            <div className="flex flex-col gap-2">
              <div className="flex items-start gap-3 p-3 rounded-[8px]" style={{ background: 'var(--surface)', border: '1px solid var(--surface)' }}>
                <Heart className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--adu-periwinkle)' }} />
                <p style={{ fontSize: '13px', color: 'var(--foreground)', lineHeight: '1.4' }}>
                  Usually books <strong>Beard Trim</strong> with Haircut.
                </p>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-[8px]" style={{ background: 'var(--surface)', border: '1px solid var(--surface)' }}>
                <Star className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--adu-warning)' }} />
                <p style={{ fontSize: '13px', color: 'var(--foreground)', lineHeight: '1.4' }}>
                  <strong>Gold Membership</strong> available — saves ₹350.
                </p>
              </div>
            </div>
          </div>

          <button 
            className="w-full h-10 flex items-center justify-center transition-colors hover:bg-[color-mix(in srgb, var(--adu-tint) 5%, transparent)] mt-auto"
            style={{ borderRadius: '9999px', border: '1px solid var(--border)', color: 'var(--foreground)', fontSize: '13px', fontWeight: 500 }}
          >
            View Full Profile
          </button>
        </>
      )}
    </div>
  )
}
