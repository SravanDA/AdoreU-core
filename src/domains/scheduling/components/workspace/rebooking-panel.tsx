"use client"

import { CalendarDays } from "lucide-react"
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
    <div className="bg-card border border-border/50 rounded-lg p-5 mt-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">
              Recommended Return Cycle
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Based on completed services, optimal recall cadence is {maxWeeks} weeks.
          </p>
          <p className="text-sm font-medium text-foreground mt-3 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-muted-foreground" />
            Week of {format(recommendedDate, "MMMM d, yyyy")}
          </p>
        </div>
        
        <Button className="bg-foreground text-background hover:bg-foreground/90 text-xs font-medium h-8 px-3 rounded-md transition-colors shrink-0">
          Book Next Visit
        </Button>
      </div>
    </div>
  )
}
