"use client"

import { User, Phone, MessageCircle, AlertTriangle, TrendingUp, History, Star } from "lucide-react"
import { format, differenceInDays } from "date-fns"
import { CurrencyDisplay } from "@/components/ui/currency-display"

interface Props {
  customer: any | null
}

export function CustomerContextPanel({ customer }: Props) {
  if (!customer) {
    return (
      <div className="p-6 bg-adu-surface border border-adu-border h-full flex flex-col items-center justify-center text-center">
        <User className="w-8 h-8 text-adu-text/20 mb-3" />
        <p className="text-body text-adu-text font-medium">Guest</p>
        <p className="text-caption2 text-adu-text-muted mt-1 max-w-[200px]">Select a guest to view relationship details</p>
      </div>
    )
  }

  const visitRhythm = "Regular"
  const criticalMemories = customer.memories?.filter((m: any) => ["medical", "allergy", "behavioral"].includes(m.category)) || []

  return (
    <div className="h-full flex flex-col bg-adu-background">
      {/* Identity Block */}
      <div className="p-6 pb-4 border-b border-adu-border">
        <div className="flex items-center gap-2 mb-2">
          {customer.isVip && (
            <span className="inline-flex items-center gap-1 bg-adu-rose/10 text-adu-rose px-2 py-0.5 text-micro font-semibold uppercase tracking-widest">
              <Star className="w-2.5 h-2.5 fill-adu-rose" /> VIP
            </span>
          )}
          <span className="bg-adu-surface text-adu-text-secondary px-2 py-0.5 text-micro font-medium uppercase tracking-wider">{customer.type || 'Guest'}</span>
        </div>
        
        <h2 className="text-h5 font-semibold text-adu-text tracking-tight leading-none mb-1">{customer.fullName || 'Guest'}</h2>
        {customer.customerType && (
          <p className="text-caption text-adu-text-muted">{customer.customerType}</p>
        )}

        <div className="flex items-center gap-2 mt-4">
          <a href={`tel:${customer.phone}`} className="flex-1 flex justify-center items-center gap-1.5 py-2 border border-adu-border bg-transparent hover:bg-adu-surface-hover text-caption2 text-adu-text-secondary hover:text-adu-text transition-colors">
            <Phone className="w-3.5 h-3.5" /> Call
          </a>
          <a href={`https://wa.me/${customer.phone?.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="flex-1 flex justify-center items-center gap-1.5 py-2 border border-adu-border bg-transparent hover:border-adu-border/30 hover:bg-[#25D366]/5 text-caption2 text-adu-text-secondary hover:text-[#25D366] transition-colors">
            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
          </a>
        </div>
      </div>

      {/* Relationship Signals */}
      <div className="p-6 pb-4 border-b border-adu-border">
        <h3 className="text-micro text-adu-text-muted uppercase tracking-widest mb-4">Relationship Signals</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="flex items-center gap-1.5 mb-1 text-adu-text-secondary">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="text-caption2">Lifetime Value</span>
            </div>
            <p className="text-subheading font-medium text-adu-text"><CurrencyDisplay amount={customer.lifetimeValue || 0} /></p>
          </div>
          <div>
            <div className="flex items-center gap-1.5 mb-1 text-adu-text-secondary">
              <History className="w-3.5 h-3.5" />
              <span className="text-caption2">Visit Rhythm</span>
            </div>
            <p className="text-subheading font-medium text-adu-text">
              {visitRhythm}
            </p>
          </div>
          <div className="col-span-2">
            <div className="flex items-center gap-1.5 mb-1 text-adu-text-secondary">
              <span className="text-caption2">Total Visits</span>
            </div>
            <p className="text-subheading font-medium text-adu-text">{customer.totalVisits || 0}</p>
          </div>
        </div>
      </div>

      {criticalMemories.length > 0 && (
        <div className="p-6 pb-4 border-b border-adu-border">
          <h3 className="text-micro text-adu-critical uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> Critical Alerts
          </h3>
          <div className="space-y-2">
            {criticalMemories.map((memory: any) => (
              <div key={memory.id} className="bg-adu-critical/10 border-l-2 border-adu-critical px-3 py-2.5">
                <span className="block text-micro text-adu-critical font-semibold uppercase mb-0.5">{memory.category}</span>
                <p className="text-caption text-adu-critical/90 leading-snug">{memory.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {customer.visits && customer.visits.length > 0 && (
        <div className="p-6 flex-1 bg-adu-surface">
          <h3 className="text-micro text-adu-text-muted uppercase tracking-widest mb-3">Last Visit</h3>
          <div className="bg-adu-surface border border-adu-border p-3">
            <p className="text-caption font-medium text-adu-text">{format(new Date(customer.visits[0].date), "MMM d, yyyy")}</p>
            <div className="mt-2 space-y-1">
              {customer.visits[0].services && customer.visits[0].services.map((s: any) => (
                  <p key={s.id || s.name} className="text-caption2 text-adu-text-secondary flex justify-between">
                    <span>{s.name || s.service?.name}</span>
                    <span><CurrencyDisplay amount={Number(s.price).toLocaleString("en-IN")} /></span>
                  </p>
                ))
              }
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
