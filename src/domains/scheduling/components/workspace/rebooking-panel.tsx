"use client"

import { CalendarDays, Sparkles } from "lucide-react"
import { addWeeks, format } from "date-fns"
import { Button } from "@/components/ui/button"

interface Props {
  appointment: any
}

export function RebookingPanel({ appointment }: Props) {
  if (!appointment || !["service_complete", "checkout_pending", "checked_out", "closed"].includes(appointment.status)) return null

  // Calculate recommended rebook weeks based on services
  const services = appointment.appointmentServices || []
  let maxWeeks = 0
  services.forEach((s: any) => {
    if (s.service?.recommendedRebookWeeks && s.service.recommendedRebookWeeks > maxWeeks) {
      maxWeeks = s.service.recommendedRebookWeeks
    }
  })

  // Default to 4 weeks if no recommendations
  if (maxWeeks === 0) maxWeeks = 4

  const recommendedDate = addWeeks(new Date(appointment.startsAt), maxWeeks)

  return (
    <div className="bg-gradient-to-br from-adu-surface to-adu-background border border-adu-periwinkle/20 p-5 mt-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-body font-semibold text-adu-text flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-adu-periwinkle" /> Recommended Rebooking
          </h3>
          <p className="text-caption2 text-adu-text-secondary">
            Based on the services completed today, the optimal return time is {maxWeeks} weeks.
          </p>
          <p className="text-body font-medium text-adu-text mt-3 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-adu-text-secondary" />
            Week of {format(recommendedDate, "MMMM d, yyyy")}
          </p>
        </div>
        
        <Button className="bg-adu-periwinkle hover:bg-adu-periwinkle/90 text-adu-background text-caption2 font-semibold transition-colors shadow-[0_0_15px_rgba(180,197,255,0.15)]">
          Book Next Visit
        </Button>
      </div>
    </div>
  )
}
