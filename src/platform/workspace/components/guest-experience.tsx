"use client"

import { useState, useEffect } from "react"
import { EmptyState } from "@/components/ui/empty-state"
import { Globe, BookOpen, Settings2, Clock, ListChecks, MessageSquare, Bell, Send, Sparkles, RefreshCcw, Map } from "lucide-react"
import { getWorkspaceSettingsAction, updateGuestExperienceAction } from "../actions/workspace.actions"
import type { GuestExperienceSettingsInput } from "../validators/workspace.validators"

const SECTIONS = [
  {
    title: "Booking",
    items: [
      { id: "onlineBookingEnabled", name: "Online Booking", desc: "Allow guests to discover availability and book with confidence.", icon: Globe, toggleable: true },
      { id: "bookingPage", name: "Booking Page", desc: "Customize the experience guests see before they book.", icon: BookOpen },
      { id: "bookingPreferences", name: "Booking Preferences", desc: "Define booking policies, lead times, buffers, and guest expectations.", icon: Settings2 },
    ]
  },
  {
    title: "Availability",
    items: [
      { id: "availability", name: "Availability", desc: "Control when appointments can be scheduled and how capacity is managed.", icon: Clock },
    ]
  },
  {
    title: "Guest Communications",
    items: [
      { id: "bookingConfirmationsEnabled", name: "Booking Confirmations", desc: "Messages and reminders that keep guests informed and prepared.", icon: MessageSquare, toggleable: true },
      { id: "remindersEnabled", name: "Reminders", desc: "Automated prompts to ensure guests never miss a scheduled visit.", icon: Bell, toggleable: true },
      { id: "followUpsEnabled", name: "Follow-Ups", desc: "Thoughtful check-ins to gather feedback and express gratitude.", icon: Send, toggleable: true },
    ]
  },
  {
    title: "Recommendations",
    items: [
      { id: "suggestedServicesEnabled", name: "Suggested Services", desc: "Guide guests toward the most relevant next experience.", icon: Sparkles, toggleable: true },
      { id: "rebooking", name: "Rebooking Recommendations", desc: "Suggest the optimal timeframe for their return visit.", icon: RefreshCcw },
      { id: "journey", name: "Journey Recommendations", desc: "Map out a sequential plan for long-term guest transformations.", icon: Map },
    ]
  }
]

export function GuestExperience() {
  const [data, setData] = useState<GuestExperienceSettingsInput | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const res = await getWorkspaceSettingsAction()
      if (res.success) {
        setData(res.data.guestExperience)
      }
      setLoading(false)
    }
    load()
  }, [])

  const handleToggle = async (key: keyof GuestExperienceSettingsInput) => {
    if (!data) return
    const updated = { ...data, [key]: !data[key] }
    setData(updated) // Optimistic update
    await updateGuestExperienceAction(updated)
  }

  if (loading) {
    return <div className="py-12 px-8 flex items-center justify-center text-adu-text-secondary text-[12px] uppercase tracking-tight font-medium">Loading Experience...</div>
  }

  // Empty state simulation if online booking is completely off
  const hasConfigured = data?.onlineBookingEnabled

  if (!hasConfigured) {
    return (
      <div className="py-20 px-8 max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[500px]">
        <h2 className="text-lg tracking-tight font-light text-adu-text mb-2 tracking-tight">Guest Experience</h2>
        <EmptyState
          heading="Create a booking experience that feels as thoughtful as the service itself."
          body="Shape how guests discover, book, and return to your business."
          action={{
            label: "Prepare Online Booking",
            onClick: () => {}
          }}
        />
      </div>
    )
  }

  return (
    <div className="py-12 px-8 md:px-12 max-w-5xl">
      <div className="mb-16 max-w-2xl">
        <h2 className="text-base font-medium tracking-tight text-adu-text mb-4">Every guest interaction matters.</h2>
        <p className="text-[14px] text-adu-text-secondary leading-relaxed">
          From the first booking to the next visit, create a seamless experience that feels personal, thoughtful, and effortless.
        </p>
      </div>

      <div className="flex flex-col gap-16">
        {SECTIONS.map((section, idx) => (
          <div key={idx} className="flex flex-col md:flex-row gap-8 md:gap-16">
            <div className="w-48 max-md:w-full shrink-0 pt-1">
              <h3 className="text-[11px] uppercase tracking-tight font-medium text-adu-text-muted">
                {section.title}
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 flex-1">
              {section.items.map((item: any, i) => {
                const isToggleable = item.toggleable
                const isOn = isToggleable && data ? data[item.id as keyof GuestExperienceSettingsInput] : false
                
                return (
                  <div key={i} className="group p-6 bg-adu-surface border border-adu-border rounded-[12px] hover:border-adu-border hover:bg-adu-surface-hover transition-colors cursor-pointer relative">
                    {isToggleable && (
                      <div className="absolute top-6 right-6">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation()
                            handleToggle(item.id as keyof GuestExperienceSettingsInput)
                          }}
                          className={`w-6 h-5 rounded-full transition-colors flex items-center px-1 ${isOn ? "bg-adu-positive" : "bg-adu-surface0"}`}
                        >
                          <div className={`w-3.5 h-3.5 rounded-full bg-adu-neon text-white border-transparent transition-transform ${isOn ? "translate-x-4.5" : "translate-x-0"}`} />
                        </button>
                      </div>
                    )}
                    <div className="mb-4">
                      <item.icon className={`w-5 h-5 transition-colors ${isOn || !isToggleable ? "text-adu-text" : "text-adu-text/30"}`} strokeWidth={1.5} />
                    </div>
                    <h4 className="text-[14px] font-medium text-adu-text mb-2">{item.name}</h4>
                    <p className="text-[13px] text-adu-text-secondary leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
