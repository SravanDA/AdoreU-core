"use client"

import { useState, useEffect, useCallback } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { getStaffSchedulesAction, setStaffScheduleAction } from "../actions/team.actions"
import { CalendarDays, AlertCircle } from "lucide-react"
import { format, addDays, startOfToday } from "date-fns"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  staffId: string
  onUpdate?: () => void
}

export function StaffScheduleSheet({ open, onOpenChange, staffId, onUpdate }: Props) {
  const [schedules, setSchedules] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const today = startOfToday()
  const nextWeek = addDays(today, 6)

  const fetchSchedule = useCallback(async () => {
    setLoading(true)
    const res = await getStaffSchedulesAction(staffId, today, nextWeek)
    if (res.success) {
      setSchedules(res.data as any[])
    }
    setLoading(false)
  }, [staffId, today, nextWeek])

  useEffect(() => {
    if (open) fetchSchedule()
  }, [open, fetchSchedule])

  async function handleToggleOff(date: Date, currentIsOff: boolean) {
    const res = await setStaffScheduleAction(staffId, {
      date,
      isOff: !currentIsOff
    })
    if (res.success) {
      toast.success(currentIsOff ? "Marked as Working" : "Marked as Off")
      fetchSchedule()
    } else {
      toast.error("Failed to update schedule")
    }
  }

  async function handleTimeChange(date: Date, field: "startsAt" | "endsAt", val: string) {
    const res = await setStaffScheduleAction(staffId, {
      date,
      [field]: val
    })
    if (res.success) {
      fetchSchedule()
    } else {
      toast.error("Failed to update time")
    }
  }

  // Pre-fill the 7 days grid
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i)
    const existing = schedules.find(s => new Date(s.date).getTime() === d.getTime())
    return {
      date: d,
      schedule: existing
    }
  })

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="bg-adu-background w-full sm:max-w-md p-0 flex flex-col rounded-[20px]">
        <SheetHeader className="px-8 py-6 border-b border-adu-border">
          <SheetTitle className="text-adu-text text-subtitle1 font-medium flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-adu-sky" /> Availability Roster
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 py-6">
          <div className="bg-adu-sky/10 border border-adu-sky/20 p-4 mb-8">
            <p className="text-caption2 text-adu-sky font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> This overrides default workspace hours.
            </p>
          </div>

          <div className="space-y-6">
            {days.map((d, i) => {
              const isOff = d.schedule?.isOff ?? false
              return (
                <div key={i} className="flex flex-col gap-3 pb-6 border-b border-adu-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-body text-adu-text font-medium">{format(d.date, "EEEE")}</p>
                      <p className="text-micro text-adu-text-muted">{format(d.date, "MMM d, yyyy")}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Label className="text-micro uppercase text-adu-text-muted tracking-widest">
                        {isOff ? "Off" : "Working"}
                      </Label>
                      <Button 
                        onClick={() => handleToggleOff(d.date, isOff)}
                        className={`w-10 h-5 rounded-full relative transition-colors ${!isOff ? "bg-adu-positive" : "bg-adu-surface0"}`}
                      >
                        <span 
                          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-adu-neon text-white border-transparent transition-transform ${!isOff ? "translate-x-5" : "translate-x-0"}`} 
                        />
                      </Button>
                    </div>
                  </div>

                  {!isOff && (
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex-1 space-y-2">
                        <Label className="text-micro uppercase text-adu-text/30">Start</Label>
                        <Input 
                          type="time" 
                          value={d.schedule?.startsAt || ""}
                          onChange={(e) => handleTimeChange(d.date, "startsAt", e.target.value)}
                          className="bg-adu-surface border-adu-border text-adu-text h-9 rounded-[20px]"
                        />
                      </div>
                      <div className="flex-1 space-y-2">
                        <Label className="text-micro uppercase text-adu-text/30">End</Label>
                        <Input 
                          type="time" 
                          value={d.schedule?.endsAt || ""}
                          onChange={(e) => handleTimeChange(d.date, "endsAt", e.target.value)}
                          className="bg-adu-surface border-adu-border text-adu-text h-9 rounded-[20px]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
