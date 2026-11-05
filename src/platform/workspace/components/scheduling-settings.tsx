"use client"

import { useState } from "react"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { BusinessHoursSettings } from "./business-hours-settings"

import { updateWorkspacePreferencesAction } from "../actions/workspace.actions"

export function SchedulingSettings() {
  const [loading, setLoading] = useState(false)
  const [calendarInterval, setCalendarInterval] = useState("15")
  const [bookingBuffer, setBookingBuffer] = useState("10")
  
  const handleSave = async () => {
    setLoading(true)
    try {
      const res = await updateWorkspacePreferencesAction({
        calendarInterval: parseInt(calendarInterval, 10) || 15,
        bookingBuffer: parseInt(bookingBuffer, 10) || 10,
      })
      if (res.success) {
        toast.success("Scheduling settings saved")
      } else {
        toast.error(res.error || "Failed to save settings")
      }
    } catch (e: any) {
      toast.error(e.message || "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-10 max-w-4xl pb-20 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl tracking-tight font-light text-adu-text mb-2 tracking-tight">Scheduling</h2>
          <p className="text-[13px] text-adu-text-secondary max-w-lg">Configure your calendar intervals, online booking availability, and scheduling rules.</p>
        </div>
        <ActionButton onClick={handleSave} className={`bg-adu-neon text-white border-transparent text-adu-text-inverse hover:opacity-90 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}>
          {loading ? "Saving..." : "Save Settings"}
        </ActionButton>
      </div>

      <div className="bg-adu-surface border border-adu-border p-6 rounded-[12px] flex flex-col gap-6">
        <h3 className="text-lg font-medium text-adu-text tracking-tight">Calendar Preferences</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-medium text-adu-text-muted uppercase tracking-tight">Calendar Interval (Minutes)</label>
            <Input 
              type="number"
              value={calendarInterval}
              onChange={(e) => setCalendarInterval(e.target.value)}
              className="bg-adu-surface border-adu-border text-adu-text"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-medium text-adu-text-muted uppercase tracking-tight">Default Buffer Time (Minutes)</label>
            <Input 
              type="number"
              value={bookingBuffer}
              onChange={(e) => setBookingBuffer(e.target.value)}
              className="bg-adu-surface border-adu-border text-adu-text"
            />
          </div>
        </div>
      </div>

      <BusinessHoursSettings />
    </div>
  )
}
