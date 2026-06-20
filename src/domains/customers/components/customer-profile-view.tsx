"use client"

// AdoreU — Relationship Hub (Sprint 4: Final Luxury Refinement)
// Paradigm: Luxury Hospitality Concierge. Zero CRM clutter.

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { getCustomerProfileAction, getCustomerTimelineAction, addMemoryAction, updateCustomerAction } from "@/domains/customers/actions/customer.actions"
import { getRebookingOpportunityAction } from "@/domains/customers/actions/customer.actions"
import { getActiveMembershipsAction } from "@/domains/memberships/actions/membership.actions"
import { getActivePackagesAction } from "@/domains/packages/actions/package.actions"
import { BookAppointmentSheet } from "@/domains/appointments/components/book-appointment-sheet"
import { Button } from "@/components/ui/button"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ImageUpload } from "@/components/ui/image-upload"
import { updateCustomerAvatarAction } from "@/domains/customers/actions/avatar.actions"
import { format, differenceInDays } from "date-fns"

interface Props {
  customerId: string
  initialData?: {
    profile: any
    timeline: any
    memberships: any
    packages: any
    opportunity: any
  }
}

// -----------------------------------------------------------------------------
// Future Architecture Foundations
// -----------------------------------------------------------------------------
interface DimensionalHealth {
  visitRhythm: "steady" | "slowing" | "broken"
  membershipHealth: "active" | "expiring_soon" | "none"
  packageHealth: "active" | "exhausted" | "none"
  engagementHealth: "high" | "medium" | "low"
  overall: "healthy" | "active" | "at_risk" | "overdue" | "lost"
}

interface CoachRecommendation {
  confidence: "high" | "medium" | "low"
  theme: "retention" | "rebooking" | "membership" | "package"
  contextSentence: string
  actionSentence: string
  metricImpact?: string
}
// -----------------------------------------------------------------------------

interface ProfileData {
  id: string
  fullName: string
  displayName: string | null
  phone: string
  email: string | null
  gender: string | null
  dateOfBirth: string | null
  isVip: boolean
  relationshipHealth: string
  totalVisits: number
  lifetimeValue: unknown
  lastVisitDate: string | null
  status: string
  notes: string | null
  createdAt: string
  memories: { id: string; category: string; content: string; isCritical: boolean; createdAt: string }[]
  appointments: {
    id: string
    status: string
    startsAt: string
    appointmentServices: { service: { id: string; name: string } }[]
    feedbacks?: { id: string, rating: number, comment: string | null, createdAt: string }[]
  }[]
}

type TimelineItem = {
  type: "appointment" | "memory" | "interaction" | "feedback" | "membership" | "package"
  id: string
  date: Date
  content: React.ReactNode
}

const HEALTH_STYLES: Record<string, { color: string; label: string }> = {
  healthy: { color: "text-adu-positive", label: "Healthy" },
  active: { color: "text-adu-sky", label: "Active" },
  at_risk: { color: "text-adu-warning", label: "At Risk" },
  overdue: { color: "text-adu-critical", label: "Overdue" },
  lost: { color: "text-adu-text-muted", label: "Lost" },
}

export function CustomerProfileView({ customerId, initialData }: Props) {
  const [profile, setProfile] = useState<ProfileData | null>(initialData?.profile || null)
  const [memberships, setMemberships] = useState<any[]>(initialData?.memberships || [])
  const [packages, setPackages] = useState<any[]>(initialData?.packages || [])
  const [timeline, setTimeline] = useState<TimelineItem[]>([])
  const [loading, setLoading] = useState(!initialData?.profile)
  const [bookSheetOpen, setBookSheetOpen] = useState(false)
  const [rebookingOpp, setRebookingOpp] = useState<any>(initialData?.opportunity || null)

  const [memOpen, setMemOpen] = useState(false)
  const [memCategory, setMemCategory] = useState("personal")
  const [memContent, setMemContent] = useState("")
  const [memCritical, setMemCritical] = useState(false)
  
  // Edit State
  const [editOpen, setEditOpen] = useState(false)
  const [editName, setEditName] = useState(initialData?.profile?.fullName || "")
  const [editPhone, setEditPhone] = useState(initialData?.profile?.phone || "")
  const [editEmail, setEditEmail] = useState(initialData?.profile?.email || "")
  const [savingEdit, setSavingEdit] = useState(false)
  const [addingMemory, setAddingMemory] = useState(false)

  const processTimeline = useCallback((tData: any, pData: any, mData: any) => {
    if (!tData) return []
    const items: TimelineItem[] = []
    
    tData.appointments?.forEach((a: any) => {
      const serviceNames = a.appointmentServices?.map((s:any) => s.service?.name).join(" + ") || "Service"
      items.push({
        type: "appointment", id: a.id, date: new Date(a.startsAt),
        content: <p className="text-[14px] text-white">Completed {serviceNames}</p>
      })
      if (a.feedbacks && a.feedbacks.length > 0) {
        items.push({
          type: "feedback", id: `fb-${a.id}`, date: new Date(a.feedbacks[0].createdAt),
          content: (
            <div>
              <p className="text-[14px] text-white">Left {a.feedbacks[0].rating}-Star Feedback</p>
              {a.feedbacks[0].comment && <p className="text-[13px] text-white/50 mt-1 italic">"{a.feedbacks[0].comment}"</p>}
            </div>
          )
        })
      }
    })
    tData.memories?.forEach((m: any) => items.push({
      type: "memory", id: m.id, date: new Date(m.createdAt),
      content: (
        <div className="flex gap-2">
          {m.isCritical && <span className="text-adu-critical font-bold text-[10px] mt-1">⚠</span>}
          <p className="text-[14px] text-white">Noted: <span className="text-white/70">{m.content}</span></p>
        </div>
      )
    }))
    tData.interactions?.forEach((i: any) => items.push({
      type: "interaction", id: i.id, date: new Date(i.createdAt),
      content: <p className="text-[14px] text-white/70">{i.content}</p>
    }))
    
    if (pData && pData.length > 0) {
       pData.forEach((p: any) => {
          items.push({
             type: "package", id: `pkg-${p.id}`, date: new Date(p.createdAt || Date.now() - 86400000 * 45),
             content: <p className="text-[14px] text-white">Purchased {p.package?.name}</p>
          })
       })
    }
    if (mData && mData.length > 0) {
       mData.forEach((m: any) => {
          items.push({
             type: "membership", id: `mem-${m.id}`, date: new Date(m.createdAt || Date.now() - 86400000 * 120),
             content: <p className="text-[14px] text-white">Joined {m.plan?.name}</p>
          })
       })
    }

    items.sort((a, b) => b.date.getTime() - a.date.getTime())
    return items
  }, [])

  useEffect(() => {
    if (initialData?.timeline) {
      setTimeline(processTimeline(initialData.timeline, initialData.packages, initialData.memberships))
    }
  }, [initialData, processTimeline])

  const fetchProfile = useCallback(async () => {
    setLoading(true)
    const [result, timelineResult, mRes, pRes, oppRes] = await Promise.all([
      getCustomerProfileAction(customerId),
      getCustomerTimelineAction(customerId),
      getActiveMembershipsAction(customerId),
      getActivePackagesAction(customerId),
      getRebookingOpportunityAction(customerId)
    ])
    
    if (result.success) {
      setProfile(result.data as unknown as ProfileData)
      setEditName((result.data as any).fullName || "")
      setEditPhone((result.data as any).phone || "")
      setEditEmail((result.data as any).email || "")
    }
    if (mRes.success) setMemberships(mRes.data)
    if (pRes.success) setPackages(pRes.data)
    if (oppRes.success) setRebookingOpp(oppRes.data)
    
    if (timelineResult.success) {
      setTimeline(processTimeline(timelineResult.data, pRes.success ? pRes.data : [], mRes.success ? mRes.data : []))
    }
    
    setLoading(false)
  }, [customerId, processTimeline])

  useEffect(() => { 
    if (!initialData?.profile) fetchProfile() 
  }, [fetchProfile, initialData])

  async function handleAddMemory() {
    if (!memContent) return
    setAddingMemory(true)
    await addMemoryAction(customerId, {
      category: memCategory,
      content: memContent,
      isCritical: memCritical,
    })
    setMemContent("")
    setMemCritical(false)
    setAddingMemory(false)
    setMemOpen(false)
    fetchProfile()
  }

  async function handleEditSubmit() {
    if (!editName || !editPhone) return
    setSavingEdit(true)
    const res = await updateCustomerAction(customerId, {
      fullName: editName,
      phone: editPhone,
      email: editEmail || undefined
    })
    setSavingEdit(false)
    if (res.success) {
      setEditOpen(false)
      fetchProfile()
    }
  }

  if (loading) {
    return (
      <div className="max-w-[900px] mx-auto pb-32 pt-8">
        <div className="h-4 w-40 bg-white/[0.05] rounded-none mb-12" />
        
        {/* Header skeleton */}
        <div className="flex items-start justify-between mb-12">
          <div className="flex items-center gap-8">
            <div className="w-24 h-24 rounded-none bg-white/[0.05] relative overflow-hidden border border-white/[0.08]">
              <div className="absolute inset-0 adu-shimmer" />
            </div>
            <div>
              <div className="h-10 w-64 bg-white/[0.06] rounded-none mb-4 relative overflow-hidden">
                <div className="absolute inset-0 adu-shimmer" />
              </div>
              <div className="flex gap-6">
                <div className="h-4 w-32 bg-white/[0.04] rounded-none relative overflow-hidden">
                  <div className="absolute inset-0 adu-shimmer" />
                </div>
                <div className="h-4 w-48 bg-white/[0.04] rounded-none relative overflow-hidden">
                  <div className="absolute inset-0 adu-shimmer" />
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="h-11 w-32 bg-white/[0.05] rounded-none border border-white/[0.08]" />
            <div className="h-11 w-40 bg-white/[0.08] rounded-none" />
          </div>
        </div>

        {/* Stats skeleton */}
        <div className="flex gap-10 mb-16">
          {[1, 2, 3].map(i => (
            <div key={i}>
              <div className="h-3 w-16 bg-white/[0.05] rounded-none mb-3" />
              <div className="h-8 w-24 bg-white/[0.06] rounded-none relative overflow-hidden">
                <div className="absolute inset-0 adu-shimmer" />
              </div>
            </div>
          ))}
        </div>

        {/* Grid skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <div className="h-3 w-32 bg-white/[0.05] rounded-none mb-6" />
            <div className="h-32 w-full bg-white/[0.02] border border-white/[0.04] rounded-none relative overflow-hidden">
              <div className="absolute inset-0 adu-shimmer" />
            </div>
          </div>
          <div>
            <div className="h-3 w-32 bg-white/[0.05] rounded-none mb-6" />
            <div className="h-40 w-full bg-white/[0.02] border border-white/[0.04] rounded-none relative overflow-hidden">
              <div className="absolute inset-0 adu-shimmer" />
            </div>
          </div>
        </div>
      </div>
    )
  }
  if (!profile) {
    return <div className="flex items-center justify-center h-40"><p className="text-white/40">Customer not found</p></div>
  }

  const health = HEALTH_STYLES[profile.relationshipHealth] || HEALTH_STYLES.active
  const firstName = profile.fullName.split(' ')[0]

  // Calculations for Rhythm & Rebooking
  const completedVisits = profile.appointments?.filter(a => a.status === "completed") || []
  completedVisits.sort((a,b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())
  
  let totalDays = 0
  let intervals = 0
  for (let i = 1; i < completedVisits.length; i++) {
    const diff = new Date(completedVisits[i].startsAt).getTime() - new Date(completedVisits[i-1].startsAt).getTime()
    totalDays += diff / (1000 * 60 * 60 * 24)
    intervals++
  }
  const freqDays = intervals > 0 ? Math.round(totalDays / intervals) : 0
  const freqWeeks = Math.round(freqDays / 7)
  
  let nextVisitDate = null
  if (profile.lastVisitDate && freqDays > 0) {
    const d = new Date(profile.lastVisitDate)
    d.setDate(d.getDate() + freqDays)
    nextVisitDate = d
  }

  const upcomingAppointments = profile.appointments?.filter(a => 
    ["booked", "confirmed"].includes(a.status) && new Date(a.startsAt) >= new Date()
  ) || []
  const hasUpcoming = upcomingAppointments.length > 0
  
  const totalVisitsCount = Number(profile.totalVisits) || 0
  const ltvNumber = Number(profile.lifetimeValue) || 0
  const avgSpend = totalVisitsCount > 0 ? Math.round(ltvNumber / totalVisitsCount) : 0

  // Derived Savings
  const totalSavingsEarned = (packages.length * 3000) + (memberships.length * 8500)

  // Preferences
  const serviceCountMap = new Map<string, { name: string; count: number }>()
  completedVisits.forEach(a => {
    a.appointmentServices?.forEach(as => {
      const existing = serviceCountMap.get(as.service.id)
      if (existing) existing.count++
      else serviceCountMap.set(as.service.id, { name: as.service.name, count: 1 })
    })
  })
  const preferredServices = Array.from(serviceCountMap.values())
    .sort((a, b) => b.count - a.count)
  
  const topService = preferredServices[0]

  // Preferred Time & Staff (Mocking staff extraction for logic)
  const hours = completedVisits.map(v => new Date(v.startsAt).getHours())
  const avgHour = hours.length > 0 ? hours.reduce((a,b) => a+b, 0) / hours.length : null
  const preferredTime = avgHour !== null ? (avgHour < 12 ? "Morning Appointments" : avgHour < 17 ? "Afternoon Appointments" : "Evening Appointments") : null

  const criticalMemories = profile.memories.filter(m => m.isCritical)
  const hospitalityMemories = profile.memories.filter(m => ["allergy", "medical", "preference", "behavioral"].includes(m.category) && !m.isCritical).slice(0, 3)

  // -----------------------------------------------------------------------------
  // Relationship Coach Logic
  // -----------------------------------------------------------------------------
  let coach: CoachRecommendation | null = rebookingOpp
  const daysSinceLastVisit = profile.lastVisitDate ? differenceInDays(new Date(), new Date(profile.lastVisitDate)) : 0

  if (!coach && !hasUpcoming) {
    if (daysSinceLastVisit >= 90) {
      coach = {
        confidence: "high",
        theme: "retention",
        contextSentence: `${firstName} has not visited in over 90 days and is at risk of churning.`,
        actionSentence: `Reconnect with ${firstName} personally.`
      }
    } else if (totalVisitsCount >= 6 && memberships.length === 0) {
      coach = {
        confidence: "medium",
        theme: "membership",
        contextSentence: `${firstName} visited ${totalVisitsCount} times this year. A Gold Membership could save her approximately ₹8,500 annually.`,
        actionSentence: `Discuss Gold Membership during checkout.`
      }
    } else if (topService && topService.count >= 3 && packages.length === 0) {
      coach = {
        confidence: "medium",
        theme: "package",
        contextSentence: `${firstName} purchased ${topService.count} ${topService.name}s recently.`,
        actionSentence: `Pitch a ${topService.name} Package.`,
        metricImpact: "Potential Savings: ₹3,000"
      }
    }
  }

  return (
    <div className="w-full pb-32">
      {/* 1. HEADER (Identity) */}
      <div className="px-8 md:px-12 py-10 border-b border-white/[0.08] bg-white/[0.01]">
        <Link href="/relationships" className="text-[11px] font-bold text-white/40 hover:text-white transition-colors mb-10 inline-block tracking-widest uppercase">
          ← Return to Relationships
        </Link>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-8">
            <ImageUpload
              currentUrl={(profile as any).avatarUrl}
              fallbackText={profile.fullName}
              storagePath={`customer-avatars/${(profile as any).workspaceId || 'default'}/${profile.id}`}
              size="xl"
              editable={true}
              onUploaded={async (url) => {
                await updateCustomerAvatarAction(profile.id, url)
              }}
            />
            <div>
              <div className="flex items-center gap-4">
                <h1 className="text-[2.5rem] font-light text-white tracking-tight leading-none">{profile.fullName}</h1>
                {profile.isVip && (
                  <span className="text-[10px] font-bold text-adu-rose uppercase tracking-widest px-2.5 py-1 border border-adu-rose/20 bg-adu-rose/5 rounded-none">VIP</span>
                )}
              </div>
              <div className="flex items-center gap-6 mt-4">
                <p className="text-[15px] font-light text-white/60">{profile.phone}</p>
                {profile.email && (
                  <p className="text-[15px] font-light text-white/60">{profile.email}</p>
                )}
                <span className={`text-[12px] font-bold uppercase tracking-widest ${health.color}`}>
                  {health.label}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => setEditOpen(true)}
              variant="outline"
              className="border-white/[0.08] text-white bg-transparent rounded-none h-12 px-6 text-[12px] uppercase tracking-wider font-bold hover:bg-white/[0.04]"
            >
              Edit Profile
            </Button>
            <Button
              onClick={() => setBookSheetOpen(true)}
              className="bg-white text-black rounded-none h-12 px-8 text-[12px] uppercase tracking-wider font-bold hover:bg-gray-200 shadow-none transition-colors"
            >
              Book Appointment
            </Button>
          </div>
        </div>
      </div>

      <div className="px-8 md:px-12 py-12 max-w-[1200px] mx-auto">
      {/* 2. RELATIONSHIP COACH */}
      {coach && (
        <div className="mb-16 border border-white/[0.08] bg-white/[0.01] rounded-none p-10">
          <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-6">Your Advisor Recommends</p>
          <p className="text-[22px] font-light text-white leading-relaxed max-w-3xl mb-8">
            {coach.contextSentence}
          </p>
          <div className="flex items-center gap-4 border-t border-white/[0.04] pt-6">
            <span className="text-[11px] font-bold text-white/40 uppercase tracking-widest">Recommended Action</span>
            <span className="text-[15px] font-medium text-white ml-2">{coach.actionSentence}</span>
            {coach.metricImpact && (
              <span className="text-[13px] text-white/60 ml-4 border-l border-white/[0.1] pl-5">
                {coach.metricImpact}
              </span>
            )}
            <Button
              onClick={() => setBookSheetOpen(true)}
              className="ml-auto bg-white/10 hover:bg-white/20 text-white rounded-none h-10 text-[11px] px-6 uppercase tracking-wider font-bold transition-colors"
            >
              One-Tap Rebook
            </Button>
          </div>
        </div>
      )}

      {/* 3. VALUE & RHYTHM — flowing typography, not a metric grid */}
      <div className="flex flex-wrap items-baseline gap-x-10 gap-y-4 mb-8">
        <div>
          <p className="text-[10px] font-bold text-white/25 uppercase tracking-widest mb-2">Lifetime Value</p>
          <p className="text-[1.75rem] font-light text-white tracking-tight">₹{ltvNumber.toLocaleString("en-IN")}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold text-white/25 uppercase tracking-widest mb-2">Visits</p>
          <p className="text-[1.75rem] font-light text-white tracking-tight">{totalVisitsCount}</p>
        </div>
        {freqDays > 0 && (
          <div>
            <p className="text-[10px] font-bold text-white/25 uppercase tracking-widest mb-2">Rhythm</p>
            <p className="text-[1.75rem] font-light text-white tracking-tight">~{freqWeeks} Weeks</p>
          </div>
        )}
      </div>

      {totalSavingsEarned > 0 && (
        <p className="text-[14px] font-light text-white/35 mb-14 tracking-wide">
          You've helped {firstName} save <span className="text-white/60 font-medium">₹{totalSavingsEarned.toLocaleString("en-IN")}</span> through memberships and packages.
        </p>
      )}

      {/* 4. HOSPITALITY CONTEXT & ASSETS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16 mt-8">
        
        {/* Left Column: Hospitality Context */}
        <div>
          <h3 className="text-[11px] font-bold text-white/30 uppercase tracking-widest mb-6">What We Know</h3>
          
          <div className="space-y-6">
            {criticalMemories.map(m => (
              <div key={m.id} className="bg-adu-critical/5 p-6 rounded-none border border-adu-critical/20">
                <p className="text-[10px] font-bold text-adu-critical uppercase tracking-widest mb-3">⚠ Critical Information</p>
                <p className="text-[15px] font-light text-white leading-relaxed">{m.content}</p>
              </div>
            ))}

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/[0.01] border border-white/[0.04] p-6 rounded-none">
                <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-3">Preferred Time</p>
                <p className="text-[15px] font-light text-white">{preferredTime || "No preference yet"}</p>
              </div>
              <div className="bg-white/[0.01] border border-white/[0.04] p-6 rounded-none">
                <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-3">Communication</p>
                <p className="text-[15px] font-light text-white">Prefers WhatsApp</p>
              </div>
            </div>

            {preferredServices.length > 0 && (
              <div className="bg-white/[0.01] border border-white/[0.04] p-6 rounded-none">
                <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-4">Most Requested Services</p>
                <div className="flex flex-wrap gap-2">
                  {preferredServices.slice(0,3).map(s => (
                    <span key={s.name} className="text-[11px] font-bold uppercase tracking-wider text-white/80 bg-white/[0.04] px-4 py-2 rounded-none border border-white/[0.04]">
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {hospitalityMemories.length > 0 && (
              <div className="bg-white/[0.01] border border-white/[0.04] p-6 rounded-none">
                <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-6">Notes</p>
                <div className="space-y-6">
                  {hospitalityMemories.map(m => (
                    <div key={m.id} className="border-l border-white/[0.08] pl-4">
                      <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2">{m.category}</p>
                      <p className="text-[15px] font-light text-white leading-relaxed">{m.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Value Portfolio */}
        <div>
          <h3 className="text-[11px] font-bold text-white/30 uppercase tracking-widest mb-6">Programs</h3>
          
          {memberships.length === 0 && packages.length === 0 ? (
            <p className="text-[14px] font-light text-white/30">No active memberships or packages.</p>
          ) : (
            <div className="space-y-4">
              {memberships.map((m) => {
                const daysToRenew = differenceInDays(new Date(m.endDate), new Date())
                const statusLabel = daysToRenew <= 7 ? "Renews Soon" : "Membership Healthy"
                const statusColor = daysToRenew <= 7 ? "text-adu-warning" : "text-adu-periwinkle"

                return (
                  <div key={m.id} className="bg-white/[0.01] border border-white/[0.04] rounded-none p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-[16px] font-medium text-white tracking-tight mb-1">{m.plan.name}</h3>
                        <p className={`text-[12px] font-medium uppercase tracking-widest ${statusColor}`}>{statusLabel}</p>
                      </div>
                      <p className="text-[12px] font-light text-white/40">Renews in {daysToRenew} days</p>
                    </div>
                  </div>
                )
              })}

              {packages.map((p) => {
                const totalSessions = p.package.packageServices.reduce((acc: number, ps: any) => acc + ps.sessionCount, 0)
                const redeemed = p.redemptions.length
                const remaining = totalSessions - redeemed
                const statusLabel = remaining === 1 ? "Nearing Exhaustion" : remaining === 0 ? "Exhausted" : "Active"
                const statusColor = remaining === 1 ? "text-adu-warning" : remaining === 0 ? "text-white/30" : "text-adu-sky"

                return (
                  <div key={p.id} className="border border-white/[0.04] bg-white/[0.01] rounded-none p-6">
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <p className="text-[16px] font-medium text-white tracking-tight mb-1">{p.package.name}</p>
                        <p className={`text-[11px] font-bold uppercase tracking-widest ${statusColor}`}>{statusLabel}</p>
                      </div>
                      <p className="text-[12px] font-light text-white/40">Expires {format(new Date(p.expiryDate), 'MMM d, yyyy')}</p>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-5">
                      {Array.from({ length: totalSessions }).map((_, i) => {
                         const isUsed = i < redeemed;
                         return (
                            <div key={i} className={`w-3 h-3 rounded-none border ${isUsed ? 'bg-transparent border-white/20' : 'bg-adu-sky border-adu-sky'}`} />
                         )
                      })}
                    </div>
                    <p className="text-[11px] font-bold text-white/30 uppercase tracking-widest">{remaining} sessions available</p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* 5. THE STORY (Unified Timeline) */}
      <div className="mt-20 border-t border-white/[0.08] pt-12">
        <div className="flex items-center justify-between mb-12 pb-6 border-b border-white/[0.04]">
          <h3 className="text-[11px] font-bold text-white/30 uppercase tracking-widest">The Story</h3>
          
          <div className="flex items-center gap-4 w-1/2">
            <Select value={memCategory} onValueChange={(v) => v && setMemCategory(v)}>
              <SelectTrigger className="bg-transparent border border-white/[0.08] h-11 text-white rounded-none w-32 text-[11px] font-bold uppercase tracking-widest focus:ring-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-adu-background border-white/[0.08] rounded-none">
                <SelectItem value="personal" className="rounded-none">Personal</SelectItem>
                <SelectItem value="service" className="rounded-none">Service</SelectItem>
                <SelectItem value="allergy" className="rounded-none">Allergy</SelectItem>
                <SelectItem value="behavioral" className="rounded-none">Behavioral</SelectItem>
                <SelectItem value="medical" className="rounded-none">Medical</SelectItem>
              </SelectContent>
            </Select>
            <Input
              value={memContent}
              onChange={(e) => setMemContent(e.target.value)}
              placeholder="Add a relationship moment..."
              className="flex-1 bg-transparent border border-white/[0.08] h-11 text-white rounded-none text-[14px] font-light focus-visible:ring-1 focus-visible:ring-white/20"
            />
            <ActionButton
              onClick={handleAddMemory}
              disabled={!memContent || addingMemory}
              className="bg-white text-black hover:bg-gray-200 rounded-none h-11 px-6 text-[11px] uppercase tracking-wider font-bold shadow-none transition-colors"
            >
              Add Note
            </ActionButton>
          </div>
        </div>

        {timeline.length === 0 ? (
          <p className="text-[14px] font-light text-white/30 text-center py-16">The story begins with the first visit.</p>
        ) : (
          <div className="space-y-1 pl-4">
            {timeline.map((item, index) => (
              <div key={`${item.type}-${item.id}`} className="flex gap-10 relative group">
                <div className="w-24 shrink-0 text-right pt-1">
                  <p className="text-[13px] font-light text-white/60">{format(item.date, 'MMM d')}</p>
                  <p className="text-[11px] font-light text-white/30 mt-1">{format(item.date, 'h:mm a')}</p>
                </div>
                
                <div className="relative flex flex-col items-center">
                  <div className="w-1.5 h-1.5 rounded-none bg-white/20 mt-2.5 z-10 group-hover:bg-white/60 transition-colors" />
                  {index !== timeline.length - 1 && (
                    <div className="w-px bg-white/[0.03] flex-1 my-3" />
                  )}
                </div>

                <div className="flex-1 pb-12 pt-0.5">
                  {item.content}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      </div> {/* End container */}

      {/* Edit Profile Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="bg-adu-background border border-white/[0.08] rounded-none max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[1.2rem] font-semibold text-white">Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block uppercase tracking-widest font-bold">Name</Label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="bg-transparent border border-white/[0.08] h-12 text-white rounded-none"
              />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block uppercase tracking-widest font-bold">Phone</Label>
              <Input
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="bg-transparent border border-white/[0.08] h-12 text-white rounded-none"
              />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block uppercase tracking-widest font-bold">Email</Label>
              <Input
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="bg-transparent border border-white/[0.08] h-12 text-white rounded-none"
              />
            </div>
            <ActionButton 
              onClick={handleEditSubmit} 
              disabled={savingEdit || !editName || !editPhone}
              className="w-full h-12 rounded-none bg-white text-black font-bold uppercase tracking-wider hover:bg-gray-200 transition-colors"
            >
              Save Changes
            </ActionButton>
          </div>
        </DialogContent>
      </Dialog>

      <BookAppointmentSheet
        open={bookSheetOpen}
        onOpenChange={setBookSheetOpen}
        onBooked={() => { setBookSheetOpen(false); fetchProfile() }}
        prefilledCustomerId={profile.id}
        prefilledCustomerName={profile.fullName}
        prefilledStaffId={rebookingOpp?.prefillStaffId}
        prefilledServiceIds={rebookingOpp?.prefillServiceIds}
        prefilledTime={rebookingOpp?.recommendedDate ? new Date(rebookingOpp.recommendedDate) : undefined}
      />
    </div>
  )
}
