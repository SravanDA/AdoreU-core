"use client"

import { useState, useEffect } from "react"
import { ActionButton } from "@/components/ui/action-button"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { updateBusinessHoursAction, getBusinessHoursAction } from "../actions/business-hours.actions"

const DAYS = [
  { id: 1, name: "Monday" },
  { id: 2, name: "Tuesday" },
  { id: 3, name: "Wednesday" },
  { id: 4, name: "Thursday" },
  { id: 5, name: "Friday" },
  { id: 6, name: "Saturday" },
  { id: 0, name: "Sunday" }
]

const TIME_OPTIONS = Array.from({ length: 48 }).map((_, i) => {
  const hours = Math.floor(i / 2)
  const mins = i % 2 === 0 ? "00" : "30"
  const time = `${hours.toString().padStart(2, "0")}:${mins}`
  const label = new Date(`2000-01-01T${time}`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  return { value: time, label }
})

export function BusinessHoursSettings() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [hours, setHours] = useState<Record<number, { isClosed: boolean, opensAt: string, closesAt: string }>>({})
  const [bufferHours, setBufferHours] = useState<number>(2)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    const res = await getBusinessHoursAction()
    if (res.success && res.data) {
      const formatted = res.data.reduce((acc, curr) => {
        acc[curr.dayOfWeek] = { isClosed: curr.isClosed, opensAt: curr.opensAt, closesAt: curr.closesAt }
        return acc
      }, {} as Record<number, any>)
      setHours(formatted)
      if (res.bufferHours !== undefined) {
        setBufferHours(res.bufferHours)
      }
    } else {
      // Default
      const defaultHours: Record<number, any> = {}
      DAYS.forEach(day => {
        defaultHours[day.id] = { isClosed: false, opensAt: "08:00", closesAt: "20:00" }
      })
      setHours(defaultHours)
      setBufferHours(2)
    }
    setLoading(false)
  }

  const handleSave = async () => {
    setSaving(true)
    const payload = Object.entries(hours).map(([dayOfWeek, data]) => ({
      dayOfWeek: parseInt(dayOfWeek),
      isClosed: data.isClosed,
      opensAt: data.opensAt,
      closesAt: data.closesAt
    }))

    const res = await updateBusinessHoursAction(payload, bufferHours)
    if (res.success) {
      toast.success("Business hours updated")
    } else {
      toast.error(res.error || "Failed to update business hours")
    }
    setSaving(false)
  }

  const updateDay = (dayId: number, field: string, value: any) => {
    setHours(prev => ({
      ...prev,
      [dayId]: {
        ...prev[dayId] || { isClosed: false, opensAt: "08:00", closesAt: "20:00" },
        [field]: value
      }
    }))
  }

  return (
    <div className="flex flex-col gap-10 max-w-4xl pb-20 animate-in fade-in slide-in-from-bottom-4 mt-12">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl tracking-tight font-light text-adu-text mb-2 tracking-tight">Business Hours</h2>
          <p className="text-[13px] text-adu-text-secondary max-w-lg">Set your store's regular working hours. These hours will act as boundaries for scheduling.</p>
        </div>
        <ActionButton onClick={handleSave} className={`bg-adu-neon text-white border-transparent text-adu-text-inverse hover:opacity-90 ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}>
          {saving ? "Saving..." : "Save Hours"}
        </ActionButton>
      </div>

      <div className="bg-adu-surface border border-adu-border p-6 rounded-[12px] flex flex-col gap-6">
        <div className="flex items-center justify-between pb-6 border-b border-adu-border/50">
          <div>
            <h3 className="text-sm font-medium text-adu-text">Calendar Buffer Hours</h3>
            <p className="text-[13px] text-adu-text-secondary mt-1">Show this many hours before and after business hours for out-of-hours bookings.</p>
          </div>
          <Select value={(bufferHours ?? 2).toString()} onValueChange={(v) => setBufferHours(parseInt(v || "2", 10))}>
            <SelectTrigger className="w-32 bg-transparent border-adu-border text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">0 hours</SelectItem>
              <SelectItem value="1">1 hour</SelectItem>
              <SelectItem value="2">2 hours</SelectItem>
              <SelectItem value="3">3 hours</SelectItem>
              <SelectItem value="4">4 hours</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="text-sm text-adu-text-secondary">Loading hours...</div>
        ) : (
          <div className="flex flex-col gap-4">
            {DAYS.map(day => {
              const dayData = hours[day.id] || { isClosed: false, opensAt: "08:00", closesAt: "20:00" }
              
              return (
                <div key={day.id} className="flex items-center justify-between py-3 border-b border-adu-border/50 last:border-0">
                  <div className="w-32 flex items-center gap-3">
                    <Switch 
                      checked={!dayData.isClosed}
                      onCheckedChange={(c) => updateDay(day.id, "isClosed", !c)}
                    />
                    <span className={`text-sm font-medium ${dayData.isClosed ? 'text-adu-text-muted' : 'text-adu-text'}`}>
                      {day.name}
                    </span>
                  </div>

                  {!dayData.isClosed ? (
                    <div className="flex items-center gap-4 flex-1 justify-end">
                      <Select value={dayData.opensAt} onValueChange={v => updateDay(day.id, "opensAt", v)}>
                        <SelectTrigger className="w-32 bg-transparent border-adu-border text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TIME_OPTIONS.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span className="text-adu-text-muted text-sm">to</span>
                      <Select value={dayData.closesAt} onValueChange={v => updateDay(day.id, "closesAt", v)}>
                        <SelectTrigger className="w-32 bg-transparent border-adu-border text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TIME_OPTIONS.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ) : (
                    <div className="flex-1 text-right text-sm font-medium text-adu-text-muted tracking-tight uppercase">
                      Closed
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
