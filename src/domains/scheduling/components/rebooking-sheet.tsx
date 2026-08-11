"use client"

import * as React from "react"
import { CalendarIcon, AlertCircle, CheckCircle2, ChevronRight, UserCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { bookAppointmentAction, getAvailableSlotsAction } from "../actions/appointment.actions"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

interface RebookingSheetProps {
  customerId: string
  customerName: string
  serviceId: string
  serviceName: string
  staffId: string
  staffName: string
  recommendedRebookWeeks: number | null
  trigger?: React.ReactNode
  isOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export function RebookingSheet({
  customerId,
  customerName,
  serviceId,
  serviceName,
  staffId,
  staffName,
  recommendedRebookWeeks = 6, // Default to 6 weeks if null
  trigger,
  isOpen,
  onOpenChange,
}: RebookingSheetProps) {
  // Mock calculating future dates based on recommended weeks
  const today = new Date()
  const targetDate = new Date(today.getTime() + (recommendedRebookWeeks || 6) * 7 * 24 * 60 * 60 * 1000)
  
  const formattedTargetDate = targetDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  })

  const [availableSlots, setAvailableSlots] = React.useState<{ id: string; time: string; dateObj: Date }[]>([])
  const [selectedSlot, setSelectedSlot] = React.useState<{ id: string; time: string; dateObj: Date } | null>(null)
  const [rebookStatus, setRebookStatus] = React.useState<"pending" | "declined" | "confirmed">("pending")
  const [loading, setLoading] = React.useState(false)
  const [fetchingSlots, setFetchingSlots] = React.useState(false)

  React.useEffect(() => {
    if (isOpen) {
      setFetchingSlots(true)
      // Assuming 60 minutes default duration if not specified
      getAvailableSlotsAction(targetDate, 60).then(res => {
        if (res.success && res.data) {
          const fetchedSlots = res.data.map((slot: any, idx: number) => {
            const d = new Date(slot.time)
            return {
              id: `slot-${idx}`,
              time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
              date: formattedTargetDate,
              dateObj: d,
              staffId: slot.staffId,
              staffName: slot.staffName
            }
          })
          // Filter to preferred staff if specified
          const filtered = staffId ? fetchedSlots.filter((s: any) => s.staffId === staffId) : fetchedSlots
          setAvailableSlots(filtered.slice(0, 3)) // Take top 3 for UI
          if (filtered.length > 0) setSelectedSlot(filtered[0])
        }
        setFetchingSlots(false)
      })
    }
  }, [isOpen])

  const handleDecline = () => {
    setRebookStatus("declined")
  }

  const handleConfirm = async () => {
    if (!selectedSlot) return
    setLoading(true)
    const result = await bookAppointmentAction({
      customerId,
      primaryStaffId: staffId,
      startsAt: selectedSlot.dateObj,
      type: "scheduled",
      services: [{
        serviceId,
        staffId
      }]
    })
    setLoading(false)
    if (result.success) {
      setRebookStatus("confirmed")
      toast.success("Appointment Secured")
    } else {
      toast.error(result.error || "Failed to book appointment")
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      {trigger && (
        <SheetTrigger render={React.isValidElement(trigger) ? trigger : undefined}>
          {!React.isValidElement(trigger) ? trigger : null}
        </SheetTrigger>
      )}
      <SheetContent side="right" showCloseButton={false} className="fixed inset-0 flex flex-row gap-0 h-full outline-none bg-transparent p-0 justify-end !w-full">
        <div className="w-full sm:max-w-md h-full flex flex-col p-0 bg-adu-background border-l border-transparent bg-clip-padding  will-change-transform relative">
        <div className="flex-1 overflow-y-auto">
          <SheetHeader className="p-6 border-b border-adu-border space-y-4">
            <div className="flex items-center justify-between">
              <SheetTitle className="text-base font-light tracking-tight text-adu-text">
                Secure Next Visit
              </SheetTitle>
              {rebookStatus === "declined" && (
                <Badge variant="outline" className="bg-adu-critical/10 text-adu-critical/70 border-adu-critical/20">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  At Risk
                </Badge>
              )}
            </div>
            
            <SheetDescription className="text-adu-text-secondary font-light">
              Most guests return in {recommendedRebookWeeks} weeks for {serviceName}.
            </SheetDescription>

            <div className="flex items-center gap-3 p-3 bg-adu-surface rounded-[16px] border border-adu-border">
              <div className="w-6 h-6 rounded-full bg-adu-surface0 flex items-center justify-center shrink-0">
                <UserCircle2 className="w-5 h-5 text-adu-text-secondary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-adu-text truncate">{customerName}</div>
                <div className="text-xs text-adu-text-secondary">with {staffName}</div>
              </div>
            </div>
          </SheetHeader>

          {rebookStatus === "confirmed" ? (
            <div className="p-8 flex flex-col items-center justify-center text-center space-y-4 h-64">
              <div className="w-5 h-5 rounded-full bg-adu-success/10 flex items-center justify-center border border-adu-success/20">
                <CheckCircle2 className="w-5 h-5 text-adu-success/70" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-adu-text mb-1">Appointment Secured</h3>
                <p className="text-sm text-adu-text-secondary">
                  {customerName} is locked in for their next visit.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-6 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-medium text-adu-text flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-adu-text-muted" />
                    Target Week: {formattedTargetDate}
                  </h4>
                </div>

                <div className="space-y-2">
                  {fetchingSlots ? (
              <div className="flex justify-center p-4"><Loader2 className="w-5 h-5 animate-spin text-adu-text-secondary" /></div>
            ) : availableSlots.length > 0 ? availableSlots.map(slot => (
                    <Button
                      key={slot.id}
                      onClick={() => setSelectedSlot(slot)}
                      className={`w-full flex items-center justify-between p-4 rounded-[12px] border transition-all duration-200 ${
                        selectedSlot?.id === slot.id
                          ? "bg-adu-surface0 border-adu-border text-adu-text -[0_0_20px_color-mix(in srgb, var(--foreground) 5%, transparent)]"
                          : "bg-transparent border-adu-border text-adu-text-secondary hover:bg-adu-surface-hover hover:border-adu-border"
                      }`}
                    >
                      <div className="flex flex-col items-start">
                        <span className="font-medium">{slot.time}</span>
                        <span className="text-xs opacity-60">{slot.dateObj.toLocaleDateString()}</span>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                        selectedSlot?.id === slot.id ? "border-adu-border0 bg-adu-surface0" : "border-adu-border"
                      }`}>
                        {selectedSlot?.id === slot.id && <div className="w-2.5 h-2.5 rounded-full bg-adu-neon text-white border-transparent" />}
                      </div>
                    </Button>
                  )) : <p className="text-sm text-adu-text-secondary text-center py-4">No available slots found.</p>}
                </div>
              </div>

              <Button variant="ghost" className="w-full flex items-center justify-between border border-adu-border /70 hover:bg-adu-surface-hover transition-colors"> <span className="text-sm">Explore entire calendar</span> <ChevronRight className="w-4 h-4 opacity-50" />
              </Button>
            </div>
          )}
        </div>

        {rebookStatus !== "confirmed" && (
          <SheetFooter className="p-6 border-t border-adu-border bg-adu-background">
            <div className="flex gap-3 w-full">
              <Button 
                variant="outline" 
                onClick={handleDecline}
                className="flex-1 bg-transparent border-adu-border /70 hover:bg-adu-critical/10 hover:text-adu-critical/70 hover:border-adu-critical/20"
              >
                Decline
              </Button>
              <Button variant="ghost" onClick={handleConfirm}
                disabled={!selectedSlot || loading}
                className="flex-1 hover:bg-adu-surface-hover disabled:opacity-50 !"
              >
                {loading ? "Confirming..." : "Confirm Booking"}
              </Button>
            </div>
          </SheetFooter>
        )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
