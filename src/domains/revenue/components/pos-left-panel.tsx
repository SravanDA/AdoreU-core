"use client"

import { UserPlus, X, Phone, Mail, MapPin, Calendar, Clock, Star } from "lucide-react"
import { PosClientSelector } from "./pos-client-selector"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { format } from "date-fns"

interface PosLeftPanelProps {
  selectedCustomer: any | null
  isQuickSale: boolean
  onSelectCustomer: (customer: any) => void
  onQuickSale: () => void
  onAddNewClient: () => void
  onRemoveCustomer: () => void
}

export function PosLeftPanel({
  selectedCustomer,
  isQuickSale,
  onSelectCustomer,
  onQuickSale,
  onAddNewClient,
  onRemoveCustomer
}: PosLeftPanelProps) {
  if (!selectedCustomer && !isQuickSale) {
    return (
      <div className="h-full flex flex-col bg-adu-background">
        <PosClientSelector 
          onSelectCustomer={onSelectCustomer} 
          onQuickSale={onQuickSale} 
          onAddNewClient={onAddNewClient} 
        />
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-adu-background relative">
      <div className="p-6 border-b border-adu-border/20 flex items-center justify-between shrink-0">
        <h2 className="text-body1 font-medium tracking-tight text-adu-text">Client Details</h2>
        <button 
          onClick={onRemoveCustomer}
          className="text-adu-text-muted hover:text-adu-text transition-colors h-10 w-10 flex items-center justify-center rounded-full hover:bg-adu-surface-hover"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto hide-scrollbar p-6">
        {selectedCustomer ? (
          <div className="flex flex-col items-center text-center space-y-4">
            <Avatar className="w-24 h-24 border border-adu-border rounded-xl">
              <AvatarImage src={selectedCustomer.avatarUrl} className="rounded-xl object-cover" />
              <AvatarFallback className="bg-adu-surface rounded-xl text-adu-text text-lg tracking-tight font-medium tracking-tight">
                {selectedCustomer.fullName?.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div>
              <h1 className="text-base font-medium tracking-tight text-adu-text mb-1">{selectedCustomer.fullName}</h1>
              {selectedCustomer.isVip && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-adu-warning-muted border border-adu-warning/20 text-adu-warning text-[11px] font-medium tracking-tight mb-3">
                  <Star className="w-3 h-3 fill-current" />
                  VIP CLIENT
                </div>
              )}
            </div>

            <div className="w-full space-y-3 pt-6 border-t border-adu-border/20 text-left">
              {selectedCustomer.phone && (
                <div className="flex items-center gap-3 text-[13px] text-adu-text-muted">
                  <Phone className="w-4 h-4" />
                  <span className="text-adu-text">{selectedCustomer.phone}</span>
                </div>
              )}
              {selectedCustomer.email && (
                <div className="flex items-center gap-3 text-[13px] text-adu-text-muted">
                  <Mail className="w-4 h-4" />
                  <span className="text-adu-text">{selectedCustomer.email}</span>
                </div>
              )}
            </div>
            
            {/* Minimal Stats */}
            <div className="w-full grid grid-cols-2 gap-3 pt-6 border-t border-adu-border/20">
              <div className="flex flex-col items-center justify-center p-3 rounded-md bg-adu-surface border border-adu-border">
                <span className="text-base font-medium text-adu-text mb-1">
                  {selectedCustomer.stats?.totalAppointments || 0}
                </span>
                <span className="text-[11px] font-medium text-adu-text-secondary uppercase tracking-tight">Visits</span>
              </div>
              <div className="flex flex-col items-center justify-center p-3 rounded-md bg-adu-surface border border-adu-border">
                <span className="text-base font-medium text-adu-text mb-1">
                  ${selectedCustomer.stats?.totalSpent || 0}
                </span>
                <span className="text-[11px] font-medium text-adu-text-secondary uppercase tracking-tight">Spent</span>
              </div>
            </div>
            
          </div>
        ) : (
          <div className="flex flex-col items-center text-center space-y-4 pt-8">
            <div className="w-24 h-24 rounded-xl bg-adu-surface border border-adu-border flex items-center justify-center">
              <span className="text-adu-text-muted text-xl tracking-tight font-medium tracking-tight">WK</span>
            </div>
            <div>
              <h1 className="text-base font-medium tracking-tight text-adu-text mb-1">Quick Sale Guest</h1>
              <p className="text-[13px] text-adu-text-muted">No profile data available</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
