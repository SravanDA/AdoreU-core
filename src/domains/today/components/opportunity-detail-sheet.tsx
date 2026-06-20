"use client"

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { ScoredOpportunity } from "@/domains/intelligence/types/action-engine.types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Phone, MessageCircle, CalendarPlus, Check, ArrowRight } from "lucide-react"

interface OpportunityDetailSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  opportunity: ScoredOpportunity | null
  onDismiss: (id: string) => void
  onActionComplete: (id: string) => void
}

export function OpportunityDetailSheet({
  open,
  onOpenChange,
  opportunity,
  onDismiss,
  onActionComplete,
}: OpportunityDetailSheetProps) {
  if (!opportunity) return null

  const { details } = opportunity
  const { customer, recommendedAction } = details

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[540px] bg-adu-background border-l border-white/[0.04] p-0 flex flex-col">
        <SheetHeader className="p-8 pb-6 border-b border-white/[0.04] shrink-0">
          <SheetTitle className="text-[20px] font-medium text-white tracking-tight text-left">
            Opportunity Detail
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 py-8 space-y-10">
          
          {/* Opportunity Overview */}
          <div>
            <p className="text-[12px] font-bold text-white/30 uppercase tracking-[0.1em] mb-3">
              The Opportunity
            </p>
            <h3 className="text-[24px] font-light text-white leading-tight mb-2">
              {opportunity.title}
            </h3>
            <p className="text-[15px] text-white/50 leading-relaxed">
              {opportunity.description}
            </p>
            
            <div className="mt-6 flex gap-8">
              <div>
                <p className="text-[11px] text-white/30 uppercase tracking-widest mb-1">Potential Value</p>
                <p className="text-[18px] text-white">₹{opportunity.potentialValue.toLocaleString('en-IN')}</p>
              </div>
              <div>
                <p className="text-[11px] text-white/30 uppercase tracking-widest mb-1">Impact Score</p>
                <p className="text-[18px] text-white">{opportunity.impactScore} / 100</p>
              </div>
            </div>
          </div>

          {/* Customer Context (If applicable) */}
          {customer && (
            <div className="bg-white/[0.02] rounded-none p-6 border border-white/[0.04]">
              <div className="flex items-center gap-4 mb-6">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={customer.avatarUrl ?? undefined} />
                  <AvatarFallback className="bg-white/10 text-white font-medium">
                    {customer.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-[16px] font-medium text-white">{customer.name}</p>
                    {customer.isVip && (
                      <span className="px-1.5 py-0.5 rounded-none text-[10px] font-bold bg-[#E6B981]/20 text-[#E6B981] uppercase tracking-wider">
                        VIP
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] text-white/40 mt-0.5">
                    {customer.visitRhythm || "No regular rhythm"}
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] text-white/30 uppercase tracking-widest mb-1">Lifetime Value</p>
                  <p className="text-[14px] text-white">₹{customer.ltv.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-[11px] text-white/30 uppercase tracking-widest mb-1">Last Visit</p>
                  <p className="text-[14px] text-white">{customer.lastVisitDaysAgo ? `${customer.lastVisitDaysAgo} days ago` : 'Never'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Recommended Action */}
          <div>
            <p className="text-[12px] font-bold text-white/30 uppercase tracking-[0.1em] mb-4">
              Recommended Action
            </p>
            <div className="flex flex-col gap-3">
              {recommendedAction.type === "whatsapp" && recommendedAction.phone && (
                <Button 
                  className="w-full h-14 bg-[#25D366] hover:bg-[#25D366]/90 text-white justify-between rounded-none px-6 text-[15px]"
                  onClick={() => {
                    window.open(`https://wa.me/${recommendedAction.phone?.replace(/[^0-9]/g, '')}`, '_blank');
                    onActionComplete(opportunity.id);
                  }}
                >
                  <span className="font-medium">{recommendedAction.label}</span>
                  <MessageCircle className="w-5 h-5 opacity-80" />
                </Button>
              )}

              {recommendedAction.type === "call" && recommendedAction.phone && (
                <Button 
                  className="w-full h-14 bg-white hover:bg-white/90 text-adu-background justify-between rounded-none px-6 text-[15px]"
                  onClick={() => {
                    window.open(`tel:${recommendedAction.phone}`, '_self');
                    onActionComplete(opportunity.id);
                  }}
                >
                  <span className="font-medium">{recommendedAction.label}</span>
                  <Phone className="w-5 h-5 opacity-80" />
                </Button>
              )}

              {recommendedAction.type === "book" && (
                <Button 
                  className="w-full h-14 bg-white hover:bg-white/90 text-adu-background justify-between rounded-none px-6 text-[15px]"
                  onClick={() => {
                    onActionComplete(opportunity.id);
                    // Hook into booking system
                  }}
                >
                  <span className="font-medium">{recommendedAction.label}</span>
                  <CalendarPlus className="w-5 h-5 opacity-80" />
                </Button>
              )}
              
              {recommendedAction.type === "promote" && (
                <Button 
                  className="w-full h-14 bg-white hover:bg-white/90 text-adu-background justify-between rounded-none px-6 text-[15px]"
                  onClick={() => {
                    onActionComplete(opportunity.id);
                  }}
                >
                  <span className="font-medium">{recommendedAction.label}</span>
                  <ArrowRight className="w-5 h-5 opacity-80" />
                </Button>
              )}

              <Button 
                variant="ghost" 
                className="w-full h-14 hover:bg-white/5 text-white/60 hover:text-white justify-center rounded-none px-6 text-[14px]"
                onClick={() => onDismiss(opportunity.id)}
              >
                Dismiss Opportunity
              </Button>
            </div>
          </div>

        </div>
      </SheetContent>
    </Sheet>
  )
}
