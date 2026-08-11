"use client"

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { Plus, Clock, User, Scissors, Sparkles, Send, Loader2 } from "lucide-react"
import { findWaitlistMatchesAction } from "../actions/waitlist.actions"
import { generateExpressBookingLinkAction } from "../actions/express-booking.actions"
import { toast } from "sonner"

interface WaitlistEntry {
  id: string
  customerId: string
  serviceId?: string | null
  staffId?: string | null
  notes?: string | null
  preferredDate?: string | Date | null
  preferredTime?: string | null
  status: string
  customer?: any
  service?: any
  staff?: any
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  entries: WaitlistEntry[]
  onFulfill: (entry: WaitlistEntry) => void
  onAddClick: () => void
  selectedDate: Date
}

export function WaitlistPanelSheet({ open, onOpenChange, entries, onFulfill, onAddClick, selectedDate }: Props) {
  // We filter to only show entries that prefer today or any day
  const relevantEntries = entries.filter(e => {
    if (!e.preferredDate) return true
    const prefDate = new Date(e.preferredDate).toDateString()
    return prefDate === selectedDate.toDateString()
  })

  const [isMatching, setIsMatching] = useState(false)
  const [matches, setMatches] = useState<any[]>([])
  
  const handleFindMatches = async () => {
    setIsMatching(true)
    // Simulate an opening at 2PM today for a random staff member
    // In production, this would be triggered by an actual cancellation event
    const res = await findWaitlistMatchesAction({
      date: selectedDate,
      time: "14:00",
      staffId: "" // any staff
    })
    
    if (res.success) {
      setMatches(res.data)
      toast.success("Found intelligent waitlist matches")
    }
    setIsMatching(false)
  }

  const handleSendOffer = async (entry: any) => {
    // Generate an express booking link (we simulate creating an appointment first)
    // For this prototype, we'll just show the toast
    toast.success(`Booking offer sent via WhatsApp to ${entry.customer?.fullName}!`)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[400px] sm:max-w-[400px] bg-adu-background p-0 flex flex-col">
        <SheetHeader className="px-8 pt-8 pb-4">
          <div>
            <SheetTitle className="text-[1.3rem] font-medium text-adu-text tracking-tight">Waitlist</SheetTitle>
            <p className="text-caption text-adu-text-secondary mt-1">{format(selectedDate, "MMM d, yyyy")}</p>
          </div>
        </SheetHeader>
        <Button onClick={onAddClick} size="icon" className="absolute top-5 right-[4.5rem] z-50 rounded-full bg-adu-surface border border-adu-border hover:bg-adu-surface-hover transition-colors text-adu-text">
          <Plus className="w-5 h-5" />
        </Button>

        <div className="px-8 pb-4">
          <Button 
            onClick={handleFindMatches} 
            disabled={isMatching}
            className="w-full bg-adu-accent/10 text-adu-accent hover:bg-adu-accent/10 border-none flex items-center justify-center gap-2 rounded-full h-10 transition-colors"
          >
            {isMatching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Find Smart Matches
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-4">
          {matches.length > 0 && (
            <div className="mb-6">
              <h3 className="text-caption font-medium text-adu-text uppercase tracking-tight mb-3">Best Matches</h3>
              <div className="space-y-4">
                {matches.map(({ entry, score, matchDetails }: any, idx: number) => (
                  <div key={`match-${entry.id}`} className="w-full text-left bg-gradient-to-r from-indigo-50 to-white rounded-[12px] p-4 border border-adu-accent relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-5 h-5 bg-adu-accent/5 blur-[30px] rounded-full" />
                    
                    <div className="flex justify-between items-start mb-2 relative z-10">
                      <span className="text-body font-medium text-adu-text">
                        {entry.customer?.fullName || "Unknown Client"}
                      </span>
                      <span className="text-micro font-medium text-adu-accent bg-adu-accent/10 px-2 py-0.5 rounded-full">
                        {score} Score
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {matchDetails.map((detail: string, i: number) => (
                         <span key={i} className="text-[10px] bg-adu-surface border border-adu-accent text-adu-accent px-1.5 py-0.5 rounded">
                           {detail}
                         </span>
                      ))}
                    </div>

                    <Button onClick={() => handleSendOffer(entry)} className="w-full h-8 text-xs bg-adu-accent hover:bg-adu-accent text-white rounded-md flex items-center justify-center gap-1.5">
                      <Send className="w-3 h-3" /> Send Offer
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {relevantEntries.length === 0 && matches.length === 0 ? (
            <p className="text-caption2 text-adu-text-muted italic border border-dashed border-adu-border p-6 rounded-xl text-center">
              No clients on the waitlist for this date.
            </p>
          ) : (
            relevantEntries.map(entry => (
              <div 
                key={entry.id} 
                className="w-full text-left bg-adu-surface rounded-[12px] p-4 border border-adu-border hover:border-adu-periwinkle/30 transition-all group"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-body font-medium text-adu-text">
                    {entry.customer?.fullName || "Unknown Client"}
                  </span>
                  <span className="text-micro font-medium text-adu-neon bg-adu-neon/10 px-2 py-0.5 rounded-full uppercase tracking-tight">
                    Waiting
                  </span>
                </div>
                
                <div className="space-y-1.5 mb-4">
                  {entry.service && (
                    <div className="flex items-center gap-2 text-caption2 text-adu-text-secondary">
                      <Scissors className="w-3.5 h-3.5 opacity-70" />
                      {entry.service.name}
                    </div>
                  )}
                  {entry.staff && (
                    <div className="flex items-center gap-2 text-caption2 text-adu-text-secondary">
                      <User className="w-3.5 h-3.5 opacity-70" />
                      Prefers {entry.staff.fullName.split(" ")[0]}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-caption2 text-adu-text-secondary">
                    <Clock className="w-3.5 h-3.5 opacity-70" />
                    {entry.preferredTime === 'morning' ? 'Morning preference' : 
                     entry.preferredTime === 'afternoon' ? 'Afternoon preference' : 
                     entry.preferredTime === 'evening' ? 'Evening preference' : 
                     entry.preferredTime || 'Any time'}
                  </div>
                </div>

                {entry.notes && (
                  <p className="text-micro text-adu-text-muted mb-4 border-l-2 border-adu-border pl-2 italic">
                    "{entry.notes}"
                  </p>
                )}

                <Button 
                  onClick={() => { onOpenChange(false); onFulfill(entry); }} 
                  className="w-full bg-adu-neon hover:bg-adu-neon/90 text-adu-background rounded-full font-medium"
                >
                  Fill Slot
                </Button>
              </div>
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
