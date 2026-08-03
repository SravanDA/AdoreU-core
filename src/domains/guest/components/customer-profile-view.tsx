"use client"

// AdoreU — Relationship Hub (Sprint 4: Final Luxury Refinement)
// Paradigm: Luxury Hospitality Concierge. Zero CRM clutter.

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { getCustomerProfileAction, getCustomerTimelineAction, addMemoryAction, updateCustomerAction, getCustomerOperationalRollupAction } from "@/domains/guest/actions/customer.actions"
import { getRebookingOpportunityAction } from "@/domains/guest/actions/customer.actions"
const getActiveplansAction = async (id: string) => ({ success: true, data: [] });
const getActivePackagesAction = async (id: string) => ({ success: true, data: [] });
import { BookAppointmentSheet } from "@/domains/scheduling/components/book-appointment-sheet"
import { TransactionWorkspaceSheet } from "@/domains/revenue/components/transaction-workspace-sheet"
import { CustomerAssetsView } from "@/platform/assets/components/customer-assets-view"
import { getCustomerAssetsAction } from "@/platform/assets/actions/asset.actions"
import { Button } from "@/components/ui/button"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { Plus, Edit2, Star, Mail, Phone, Calendar, Clock, ArrowRight, User as UserIcon, Tag, Store, CreditCard, FileText, MessageCircle, MoreHorizontal, Beaker } from "lucide-react"
import { HospitalityLoadingOverlay } from "@/components/ui/hospitality-loading"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ImageCropUpload } from "@/components/ui/image-crop-upload"
import { CustomerMemoryCenter } from "./memory/customer-memory-center"
import { updateCustomerAvatarAction } from "@/domains/guest/actions/avatar.actions"
import { format, differenceInDays } from "date-fns"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { ConsultationSheet } from "./consultation-sheet"
import { FormulaSheet } from "./formula-sheet"
import { CarePlanCard } from "./care-plan-card"
import { LoyaltyMemberCard } from "@/domains/loyalty/components/loyalty-member-card"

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
  contextSentence: React.ReactNode
  actionSentence: string
  metricImpact?: React.ReactNode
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
    primaryStaff?: { id: string; fullName: string }
  }[]
  purchasedVouchers?: any[]
  preferredChannel?: string | null
  photoConsent?: boolean
  doNotUpsell?: boolean
  preferredStaff?: { fullName: string } | null
  aiRelationshipSummary?: string | null
  aiNextBestAction?: string | null
  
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
  const [memberships, setplans] = useState<any[]>(initialData?.memberships || [])
  const [packages, setPackages] = useState<any[]>(initialData?.packages || [])
  const [issuedAssets, setIssuedAssets] = useState<any[]>([])
  const [giftVouchers, setGiftVouchers] = useState<any[]>(initialData?.profile?.purchasedVouchers || [])
  const [timeline, setTimeline] = useState<TimelineItem[]>([])
  const [loading, setLoading] = useState(!initialData?.profile)
  const [bookSheetOpen, setBookSheetOpen] = useState(false)
  const [rebookingOpp, setRebookingOpp] = useState<any>(initialData?.opportunity || null)
  const [rollup, setRollup] = useState<any>(null)

  const [memOpen, setMemOpen] = useState(false)
  const [memCategory, setMemCategory] = useState("personal")
  const [memContent, setMemContent] = useState("")
  const [memCritical, setMemCritical] = useState(false)
  
  // Edit State
  const [editOpen, setEditOpen] = useState(false)
  const [editName, setEditName] = useState(initialData?.profile?.fullName || "")
  const [editPhone, setEditPhone] = useState(initialData?.profile?.phone || "")
  const [editEmail, setEditEmail] = useState(initialData?.profile?.email || "")
  const [editPreferredChannel, setEditPreferredChannel] = useState(initialData?.profile?.preferredChannel || "none")
  const [editMarketingOptIn, setEditMarketingOptIn] = useState(initialData?.profile?.marketingOptIn || false)
  const [editPhotoConsent, setEditPhotoConsent] = useState(initialData?.profile?.photoConsent || false)
  
  const [savingEdit, setSavingEdit] = useState(false)
  const [checkoutAppt, setCheckoutAppt] = useState<any>(null)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [addingMemory, setAddingMemory] = useState(false)
  const [consultationSheetOpen, setConsultationSheetOpen] = useState(false)
  const [formulaSheetOpen, setFormulaSheetOpen] = useState(false)

  const processTimeline = useCallback((tData: any, pData: any, mData: any) => {
    if (!tData) return []
    const items: TimelineItem[] = []
    
    tData.appointments?.forEach((a: any) => {
      const serviceNames = a.appointmentServices?.map((s:any) => s.service?.name).join(" + ") || "Service"
      items.push({
        type: "appointment", id: a.id, date: new Date(a.startsAt),
        content: <p className="text-body text-adu-text">Completed {serviceNames}</p>
      })
      if (a.feedbacks && a.feedbacks.length > 0) {
        items.push({
          type: "feedback", id: `fb-${a.id}`, date: new Date(a.feedbacks[0].createdAt),
          content: (
            <div>
              <p className="text-body text-adu-text">Left {a.feedbacks[0].rating}-Star Feedback</p>
              {a.feedbacks[0].comment && <p className="text-caption text-adu-text-secondary mt-1 italic">"{a.feedbacks[0].comment}"</p>}
            </div>
          )
        })
      }
    })
    tData.memories?.forEach((m: any) => items.push({
      type: "memory", id: m.id, date: new Date(m.createdAt),
      content: (
        <div className="flex gap-2">
          {m.isCritical && <span className="text-adu-critical font-semibold text-micro mt-1">⚠</span>}
          <p className="text-body text-adu-text">Noted: <span className="text-adu-text-secondary">{m.content}</span></p>
        </div>
      )
    }))
    tData.interactions?.forEach((i: any) => items.push({
      type: "interaction", id: i.id, date: new Date(i.createdAt),
      content: <p className="text-body text-adu-text-secondary">{i.content}</p>
    }))
    
    if (pData && pData.length > 0) {
       pData.forEach((p: any) => {
          items.push({
             type: "package", id: `pkg-${p.id}`, date: new Date(p.createdAt || Date.now() - 86400000 * 45),
             content: <p className="text-body text-adu-text">Purchased {p.package?.name}</p>
          })
       })
    }
    if (mData && mData.length > 0) {
       mData.forEach((m: any) => {
          items.push({
             type: "membership", id: `mem-${m.id}`, date: new Date(m.createdAt || Date.now() - 86400000 * 120),
             content: <p className="text-body text-adu-text">Joined {m.plan?.name}</p>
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
    const [result, timelineResult, mRes, pRes, oppRes, rollupRes, assetsRes] = await Promise.all([
      getCustomerProfileAction(customerId),
      getCustomerTimelineAction(customerId),
      getActiveplansAction(customerId),
      getActivePackagesAction(customerId),
      getRebookingOpportunityAction(customerId),
      getCustomerOperationalRollupAction(customerId),
      getCustomerAssetsAction(customerId)
    ])
    
    if (result.success) {
      const data = result.data as any
      setProfile(data as unknown as ProfileData)
      setEditName(data.fullName || "")
      setEditPhone((result.data as any).phone || "")
      setEditEmail((result.data as any).email || "")
      setEditPreferredChannel((result.data as any).preferredChannel || "none")
      setEditMarketingOptIn((result.data as any).marketingOptIn || false)
      setEditPhotoConsent((result.data as any).photoConsent || false)
    }
    if (mRes.success) setplans(mRes.data)
    if (pRes.success) setPackages(pRes.data)
    if (oppRes.success) setRebookingOpp(oppRes.data)
    if (rollupRes.success) setRollup(rollupRes.data)
    if (assetsRes.success) setIssuedAssets(assetsRes.data || [])
    
    if (timelineResult.success) {
      setTimeline(processTimeline(timelineResult.data, pRes.success ? pRes.data : [], mRes.success ? mRes.data : []))
    }
    
    setLoading(false)
  }, [customerId, processTimeline])

  useEffect(() => { 
    if (!initialData?.profile) fetchProfile() 
  }, [fetchProfile, initialData])

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await getCustomerAssetsAction(customerId);
      if (active && res.success) {
        setIssuedAssets(res.data || []);
      }
    })();
    return () => { active = false; };
  }, [customerId]);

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
      email: editEmail || null,
      preferredChannel: editPreferredChannel === "none" ? null : editPreferredChannel,
      marketingOptIn: editMarketingOptIn,
      photoConsent: editPhotoConsent
    })
    setSavingEdit(false)
    if (res.success) {
      setEditOpen(false)
      fetchProfile()
    }
  }

  if (loading) {
    return <HospitalityLoadingOverlay page="relationships" greeting={false} />
  }
  if (!profile) {
    return <div className="flex items-center justify-center h-40"><p className="text-adu-text-muted">Guest</p></div>
  }

  const health = HEALTH_STYLES[profile.relationshipHealth] || HEALTH_STYLES.active
  const firstName = profile.fullName.split(' ')[0]

  // Calculations for Rhythm & Rebooking
  const completedVisits = profile.appointments?.filter(a => ["service_complete", "checkout_pending", "checked_out", "closed"].includes(a.status)) || []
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

  const totalSavingsEarned = 
    packages.reduce((acc, p: any) => acc + (Number(p.package?.price || 0) * 0.15), 0) + 
    memberships.reduce((acc, m: any) => acc + (Number(m.plan?.price || 0) * 0.20), 0)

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

  const staffCountMap = new Map<string, { id: string; name: string; count: number }>()
  completedVisits.forEach(v => {
    if (v.primaryStaff) {
      const existing = staffCountMap.get(v.primaryStaff.id)
      if (existing) existing.count++
      else staffCountMap.set(v.primaryStaff.id, { id: v.primaryStaff.id, name: v.primaryStaff.fullName, count: 1 })
    }
  })
  const preferredStaffList = Array.from(staffCountMap.values()).sort((a, b) => b.count - a.count)
  const preferredStaff = preferredStaffList.length > 0 ? preferredStaffList[0].name : "No Preference"

  // Preferred Time
  const hours = completedVisits.map(v => new Date(v.startsAt).getHours())
  const avgHour = hours.length > 0 ? hours.reduce((a,b) => a+b, 0) / hours.length : null
  const preferredTime = avgHour !== null ? (avgHour < 12 ? "Morning Appointments" : avgHour < 17 ? "Afternoon Appointments" : "Evening Appointments") : null

  const criticalMemories = profile.memories.filter(m => m.isCritical)
  const hospitalityMemories = profile.memories.filter(m => ["allergy", "medical", "preference", "behavioral"].includes(m.category) && !m.isCritical).slice(0, 3)

  // -----------------------------------------------------------------------------
  // AI Guest Intelligence (Phase 3 True AI)
  // -----------------------------------------------------------------------------
  const aiSummary = profile.aiRelationshipSummary
  const aiAction = profile.aiNextBestAction

  return (
    <div className="w-full pb-32 bg-adu-background min-h-screen">
      {/* 1. HERO HEADER (Identity) */}
      <div className="relative px-8 md:px-12 pt-10 pb-12 border-b border-adu-border overflow-hidden">
        {/* Subtle glowing background mesh */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-[#8b7aef]/[0.03] rounded-full blur-[100px] -translate-y-1/2 pointer-events-none" />
        
        <Link href="/customers" className="relative z-10 text-micro font-semibold text-adu-text/30 uppercase tracking-widest hover:text-adu-text transition-colors mb-8 inline-flex items-center gap-2">
        </Link>
        <div className="relative z-10 flex flex-col xl:flex-row xl:items-start justify-between gap-8">
          <div className="flex flex-col md:flex-row md:items-start gap-8">
            <ImageCropUpload
              currentUrl={(profile as any).avatarUrl}
              fallbackText={profile.fullName}
              storagePath={`customer-avatars/${(profile as any).workspaceId || 'default'}/${profile.id}`}
              size="xl"
              editable={true}
              onUploaded={async (url) => {
                await updateCustomerAvatarAction(profile.id, url)
                fetchProfile()
              }}
              onRemove={async () => {
                await updateCustomerAvatarAction(profile.id, null)
                fetchProfile()
              }}
            />
            <div>
              <div className="flex items-center gap-4">
                <h1 className="text-h4 md:text-h3 font-light text-adu-text tracking-tight leading-none">{profile.fullName}</h1>
                {profile.isVip && (
                  <span className="text-micro font-semibold text-[#D4AF37] uppercase tracking-widest px-3 py-1 border border-[#D4AF37]/30 bg-[#D4AF37]/10 rounded-full -[0_0_15px_rgba(212,175,55,0.15)] flex items-center gap-1.5">
                    <Star className="w-3 h-3 fill-[#D4AF37]" /> VIP
                  </span>
                )}
              </div>
              
              <div className="mt-4 text-caption text-adu-text-muted tracking-wider font-medium flex flex-wrap items-center gap-3">
                 <span>Client since {format(new Date(profile.createdAt), 'yyyy')}</span>
                 <span className="w-1 h-1 rounded-full bg-adu-surface0" />
                 <span>{totalVisitsCount} visits</span>
                 <span className="w-1 h-1 rounded-full bg-adu-surface0" />
                 <span className="flex items-center gap-1">LTV: <CurrencyDisplay amount={ltvNumber} /></span>
                 {profile.lastVisitDate && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-adu-surface0" />
                    <span>Last Visit: {format(new Date(profile.lastVisitDate), "MMM d")}</span>
                  </>
                 )}
              </div>

              {/* Contact Data & Badges Row */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-5">
                <div className="flex items-center gap-4">
                  {profile.phone && (
                    <div className="group relative flex items-center gap-2">
                       <p className="text-subheading font-light text-adu-text-secondary">{profile.phone}</p>
                       <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onClick={() => window.open(`tel:${profile.phone.replace(/[^0-9+]/g, '')}`, '_self')} className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-adu-surface hover:text-adu-text text-adu-text-muted transition-colors"><Phone className="w-3 h-3" /></button>
                         <button onClick={() => window.open(`https://wa.me/${profile.phone.replace(/[^0-9]/g, '')}`, '_blank')} className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[#25D366]/20 hover:text-[#25D366] text-adu-text-muted transition-colors"><MessageCircle className="w-3 h-3" /></button>
                       </div>
                    </div>
                  )}
                  {profile.email && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-adu-border" />
                      <p className="text-subheading font-light text-adu-text-secondary">{profile.email}</p>
                    </>
                  )}
                </div>
              </div>

              {/* Badges / Preferences Row */}
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <span className={`text-caption2 font-semibold uppercase tracking-widest px-2.5 py-1 rounded-md ${health.color.replace('text-', 'bg-/10 text-')} ${health.color}`}>
                  {health.label}
                </span>
                
                {rollup?.outstandingBalance > 0 && (
                  <span className="text-caption2 font-semibold text-adu-critical tracking-wider px-2.5 py-1 border border-adu-critical/20 bg-adu-critical/10 rounded-md">
                    Balance Due: <CurrencyDisplay amount={rollup.outstandingBalance} />
                  </span>
                )}
                {rollup?.noShowCount > 0 && (
                  <span className="text-caption2 font-semibold text-adu-warning tracking-wider px-2.5 py-1 border border-adu-warning/20 bg-adu-warning/10 rounded-md">
                    {rollup.noShowCount} No-Shows
                  </span>
                )}
                {profile.preferredChannel && (
                  <span className="text-caption2 font-medium text-adu-text-muted tracking-wider px-2.5 py-1 rounded-md bg-adu-surface/50">
                    Prefers {profile.preferredChannel}
                  </span>
                )}
                {preferredStaff !== "No Preference" && (
                  <span className="text-caption2 font-medium text-adu-text-muted tracking-wider px-2.5 py-1 rounded-md bg-adu-surface/50">
                    Team: {preferredStaff}
                  </span>
                )}
                {preferredTime && (
                  <span className="text-caption2 font-medium text-adu-text-muted tracking-wider px-2.5 py-1 rounded-md bg-adu-surface/50">
                    Time: {preferredTime}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons (Right side of header) */}
          <div className="flex flex-wrap items-center gap-3 shrink-0 mt-4 xl:mt-0">
            <Button
              variant="outline"
              onClick={() => setFormulaSheetOpen(true)}
              className="h-9 px-4 rounded-full border border-adu-border text-caption font-medium text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface transition-all flex items-center gap-2"
            >
              <Beaker className="w-3.5 h-3.5" /> Formulas
            </Button>
            <Button
              variant="outline"
              onClick={() => setConsultationSheetOpen(true)}
              className="h-9 px-4 rounded-full border border-adu-border text-caption font-medium text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface transition-all flex items-center gap-2"
            >
              <FileText className="w-3.5 h-3.5" /> Consultation
            </Button>
            <Button
              variant="outline"
              onClick={() => setEditOpen(true)}
              className="w-9 h-9 flex items-center justify-center rounded-full border border-adu-border text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface transition-all"
              aria-label="Edit Profile"
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
            <div className="w-px h-6 bg-adu-border mx-1 hidden sm:block" />
            <Button
              onClick={() => setBookSheetOpen(true)}
              className="h-9 px-6 rounded-full text-caption font-semibold text-adu-text-inverse bg-adu-text hover:bg-adu-text/90 transition-all flex items-center gap-2 "
            >
              <Calendar className="w-3.5 h-3.5" /> Book Appt
            </Button>
          </div>
        </div>
      </div>
      <div className="px-8 md:px-12 py-12 max-w-[1200px] mx-auto">
      
      {/* THE USUAL */}
      {rollup?.theUsual?.lastService && (
        <div className="mb-12 p-8 rounded-[24px] bg-gradient-to-r from-white/[0.04] to-transparent border border-adu-border flex flex-col md:flex-row md:items-center justify-between gap-6 backdrop-blur-md  relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-adu-surface rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
           <div className="flex items-center gap-6 relative z-10">
              <div className="w-14 h-14 rounded-[16px] bg-adu-surface-hover border border-adu-border flex items-center justify-center ">
                 <Star className="w-6 h-6 text-adu-text-secondary" />
              </div>
              <div>
                 <h2 className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest mb-1.5">The Usual</h2>
                 <p className="text-heading text-adu-text font-light tracking-tight">
                   {rollup.theUsual.lastService} <span className="text-adu-text/30 mx-2 text-body1">with</span> <span className="font-medium">{rollup.theUsual.preferredStaff?.name || "Anyone"}</span>
                 </p>
              </div>
           </div>
           <div className="md:text-right relative z-10">
              <p className="text-caption2 font-medium text-adu-text-secondary tracking-wide uppercase mb-1.5">
                Visits {rollup.theUsual.visitRhythmDays ? `every ~${rollup.theUsual.visitRhythmDays} days` : "sporadically"}
              </p>
              <div className="inline-flex items-center gap-2">
                 {rollup?.isNextVisitBooked 
                    ? <><div className="w-2 h-2 rounded-full bg-adu-positive -[0_0_8px_rgba(40,199,111,0.6)]" /><span className="text-body text-adu-text font-semibold">Next visit is booked</span></> 
                    : <><div className="w-2 h-2 rounded-full bg-adu-warning -[0_0_8px_rgba(255,159,67,0.6)] animate-pulse" /><span className="text-body text-adu-text font-semibold">Overdue / Not booked</span></>}
              </div>
           </div>
        </div>
      )}
      {/* SECTION 1 - THE STORY & LOYALTY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16 mt-8">
        <div>
          <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-6">Relationship Memories</h3>
          <CustomerMemoryCenter customerId={profile.id} />
        </div>
        <div>
          <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-6">Care plan</h3>
          <CarePlanCard customerId={profile.id} initialPlan={(profile as any).carePlans?.[0] || null} />
        </div>
        <div>
          <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-6">Loyalty & Rewards</h3>
          <LoyaltyMemberCard customerId={profile.id} />
        </div>
      </div>

      {/* SECTION 2 - AI CONCIERGE BRIEFING (Phase 3 True AI) */}
      <div className="mb-16">
        <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-6 flex items-center gap-2">
           <Star className="w-4 h-4 text-[#D4AF37]" /> AI Concierge Briefing
        </h3>
        
        {aiSummary || aiAction ? (
          <div className="relative border border-adu-border bg-gradient-to-br from-white/[0.04] to-transparent rounded-[24px] p-10 overflow-hidden  backdrop-blur-md">
            {/* Subtle glow effect behind the card */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#8b7aef]/[0.05] rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
            
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-[1fr_300px] gap-12">
               {/* Left: Summary */}
               <div>
                 <p className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest mb-4">Relationship Summary</p>
                 <p className="text-h5 font-light text-adu-text leading-relaxed">
                   {aiSummary || "No relationship summary generated yet. The AI is still analyzing this client's profile."}
                 </p>
               </div>

               {/* Right: Next Best Action */}
               <div className="md:border-l md:border-adu-border md:pl-12 flex flex-col justify-center">
                 <p className="text-micro font-semibold text-[#D4AF37] uppercase tracking-widest mb-4">Next Best Action</p>
                 <p className="text-body1 font-medium text-adu-text mb-6 leading-snug">
                   {aiAction || "Proceed with standard hospitality protocol."}
                 </p>
                 <Button
                   onClick={() => setBookSheetOpen(true)}
                   className="w-full bg-adu-neon text-white border-transparent hover:opacity-90 text-adu-text-inverse rounded-[20px] h-11 text-micro uppercase tracking-wider font-semibold transition-all -[0_0_20px_color-mix(in srgb, var(--foreground) 10%, transparent)]"
                 >
                   Execute Action
                 </Button>
               </div>
            </div>
          </div>
        ) : (
           <div className="border border-adu-border bg-adu-surface rounded-[24px] p-10 backdrop-blur-sm">
             <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-adu-surface-hover flex items-center justify-center animate-pulse">
                   <Star className="w-4 h-4 text-adu-text/30" />
                </div>
                <div>
                   <p className="text-body1 font-medium text-adu-text">Generating AI Profile...</p>
                   <p className="text-caption text-adu-text-secondary">The concierge engine is currently analyzing {firstName}'s history.</p>
                </div>
             </div>
           </div>
        )}
      </div>

      {/* SECTION 3 - VISIT HISTORY (Unified Timeline) */}
      <div className="mt-20 border-t border-adu-border pt-12">
        <div className="flex items-center justify-between mb-12 pb-6 border-b border-adu-border">
          <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest">Visit History</h3>
          
          <div className="flex items-center gap-4 w-1/2">
            <Select value={memCategory} onValueChange={(v) => v && setMemCategory(v)}>
              <SelectTrigger className="bg-transparent border border-adu-border h-11 text-adu-text rounded-[20px] w-32 text-micro font-semibold uppercase tracking-widest focus:ring-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-adu-background border-adu-border rounded-[20px]">
                <SelectItem value="personal" className="rounded-[20px]">Personal</SelectItem>
                <SelectItem value="service" className="rounded-[20px]">Service</SelectItem>
                <SelectItem value="allergy" className="rounded-[20px]">Allergy</SelectItem>
                <SelectItem value="behavioral" className="rounded-[20px]">Behavioral</SelectItem>
                <SelectItem value="medical" className="rounded-[20px]">Medical</SelectItem>
              </SelectContent>
            </Select>
            <Input
              value={memContent}
              onChange={(e) => setMemContent(e.target.value)}
              placeholder="Add a relationship moment..."
              className="flex-1 bg-transparent border border-adu-border h-11 text-adu-text rounded-[20px] text-body font-light focus-visible:ring-1 focus-visible:ring-white/20"
            />
            <ActionButton
              onClick={handleAddMemory}
              disabled={!memContent || addingMemory}
              className="hover:opacity-90 text-micro uppercase tracking-wider font-semibold  transition-colors" > Add Note </ActionButton> </div> </div> {timeline.length === 0 ? ( <div className="py-24 text-center"> <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-adu-surface border border-adu-border flex items-center justify-center"> <Clock className="w-6 h-6 text-adu-text/20" />
             </div>
             <p className="text-body font-light text-adu-text-muted tracking-wide">The story begins with the first visit.</p>
          </div>
        ) : (
          <div className="relative pl-4 space-y-10 before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
            {timeline.map((item, index) => (
              <div key={`${item.type}-${item.id}`} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                {/* Timeline dot */}
                <div className="flex items-center justify-center w-6 h-6 rounded-full border border-adu-border bg-adu-background  shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10 group-hover:border-adu-border0 group-hover:bg-adu-surface-hover transition-colors">
                   <div className="w-1.5 h-1.5 rounded-full bg-adu-surface0 group-hover:bg-adu-neon text-white border-transparent transition-colors" />
                </div>
                
                {/* Content Card */}
                <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-2.5rem)] p-5 rounded-[20px] bg-adu-surface border border-adu-border backdrop-blur-sm group-hover:bg-adu-surface-hover transition-colors ">
                  <div className="flex items-center justify-between mb-3">
                     <p className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest">{format(item.date, 'MMM d, yyyy')}</p>
                     <p className="text-micro font-semibold text-adu-text/20 uppercase tracking-widest">{format(item.date, 'h:mm a')}</p>
                  </div>
                  <div className="text-body text-adu-text font-light leading-relaxed">
                    {item.content}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 4 - FORMULAS & NOTES */}
      <div className="mt-20 border-t border-adu-border pt-12">
         <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-6">Formulas & Notes</h3>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="border border-adu-border p-8 bg-adu-surface">
              <p className="text-body font-light text-adu-text-muted italic">No formulas recorded.</p>
              <Button onClick={() => setFormulaSheetOpen(true)} className="mt-4 bg-adu-surface0 hover:bg-adu-surface-hover text-adu-text rounded-[20px] h-10 text-micro px-6 uppercase tracking-wider font-semibold transition-colors">
                View Formulas
              </Button>
            </div>
            <div className="border border-adu-border p-8 bg-adu-surface">
              <p className="text-body font-light text-adu-text-muted italic">No consultation notes.</p>
              <Button onClick={() => setConsultationSheetOpen(true)} className="mt-4 bg-adu-surface0 hover:bg-adu-surface-hover text-adu-text rounded-[20px] h-10 text-micro px-6 uppercase tracking-wider font-semibold transition-colors">
                View Consultations
              </Button>
            </div>
         </div>
      </div>

      {/* SECTION 5 - WALLET & PACKAGES */}
      <div className="mt-20 border-t border-adu-border pt-12 mb-16">
        <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-6">Wallet & Packages</h3>

          
          {memberships.length === 0 && packages.length === 0 && giftVouchers.length === 0 ? (
            <div className="border border-adu-border p-8 bg-adu-surface">
              <p className="text-body font-light text-adu-text-muted italic">No active memberships, packages, or gift cards.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {giftVouchers.map((gv) => (
                <div key={gv.id} className="border border-adu-border bg-adu-surface rounded-[20px] p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-body1 font-medium text-adu-text tracking-tight mb-1">Gift Card</p>
                      <p className="text-micro font-semibold text-adu-sky uppercase tracking-widest">{gv.code}</p>
                    </div>
                    <div className="text-right">
                      <CurrencyDisplay amount={Number(gv.remainingValue)} className="text-body1 font-medium text-adu-text" />
                      <p className="text-caption2 font-light text-adu-text-muted">Available Balance</p>
                    </div>
                  </div>
                </div>
              ))}
              {memberships.map((m) => {
                const daysToRenew = differenceInDays(new Date(m.endDate), new Date())
                const statusLabel = daysToRenew <= 7 ? "Renews Soon" : "plan Healthy"
                const statusColor = daysToRenew <= 7 ? "text-adu-warning" : "text-adu-periwinkle"

                return (
                  <div key={m.id} className="bg-adu-surface border border-adu-border rounded-[20px] p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-body1 font-medium text-adu-text tracking-tight mb-1">{m.plan.name}</h3>
                        <p className={`text-caption2 font-medium uppercase tracking-widest ${statusColor}`}>{statusLabel}</p>
                      </div>
                      <p className="text-caption2 font-light text-adu-text-muted">Renews in {daysToRenew} days</p>
                    </div>
                  </div>
                )
              })}

              {packages.map((p) => {
                const totalSessions = p.package.packageServices.reduce((acc: number, ps: any) => acc + ps.sessionCount, 0)
                const redeemed = p.redemptions.length
                const remaining = totalSessions - redeemed
                const statusLabel = remaining === 1 ? "Nearing Exhaustion" : remaining === 0 ? "Exhausted" : "Active"
                const statusColor = remaining === 1 ? "text-adu-warning" : remaining === 0 ? "text-adu-text/30" : "text-adu-sky"

                return (
                  <div key={p.id} className="border border-adu-border bg-adu-surface rounded-[20px] p-6">
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <p className="text-body1 font-medium text-adu-text tracking-tight mb-1">{p.package.name}</p>
                        <p className={`text-micro font-semibold uppercase tracking-widest ${statusColor}`}>{statusLabel}</p>
                      </div>
                      <p className="text-caption2 font-light text-adu-text-muted">Expires {format(new Date(p.expiryDate), 'MMM d, yyyy')}</p>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-5">
                      {Array.from({ length: totalSessions }).map((_, i) => {
                         const isUsed = i < redeemed;
                         return (
                            <div key={i} className={`w-3 h-3 rounded-[20px] border ${isUsed ? 'bg-transparent border-adu-border' : 'bg-adu-sky border-adu-sky'}`} />
                         )
                      })}
                    </div>
                    <p className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest">{remaining} sessions available</p>
                  </div>
                )
              })}
            </div>
          )}
      </div>

      {/* SECTION 6 - DIGITAL ASSETS */}
      <div className="mt-20 border-t border-adu-border pt-12 mb-16">
        <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-6">Digital Assets</h3>
        <CustomerAssetsView assets={issuedAssets} />
      </div>
      
      </div> {/* End container */}
      {/* Edit Profile Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="bg-adu-background border border-adu-border rounded-[20px] max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[1.2rem] font-semibold text-adu-text">Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div>
              <Label className="text-caption2 text-adu-text-secondary mb-2 block uppercase tracking-widest font-semibold">Name</Label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="bg-transparent border border-adu-border h-12 text-adu-text rounded-[20px]"
              />
            </div>
            <div>
              <Label className="text-caption2 text-adu-text-secondary mb-2 block uppercase tracking-widest font-semibold">Phone</Label>
              <Input
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="bg-transparent border border-adu-border h-12 text-adu-text rounded-[20px]"
              />
            </div>
            <div>
              <Label className="text-caption2 text-adu-text-secondary mb-2 block uppercase tracking-widest font-semibold">Email</Label>
              <Input
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="bg-transparent border border-adu-border h-12 text-adu-text rounded-[20px]"
              />
            </div>
            
            <div className="pt-4 border-t border-adu-border space-y-4">
               <div>
                 <Label className="text-caption2 text-adu-text-secondary mb-2 block uppercase tracking-widest font-semibold">Preferred Communication Channel</Label>
                 <Select value={editPreferredChannel} onValueChange={setEditPreferredChannel}>
                   <SelectTrigger className="w-full bg-transparent border-adu-border text-adu-text h-12 rounded-[20px]">
                     <SelectValue placeholder="Select channel" />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="none">No Preference</SelectItem>
                     <SelectItem value="whatsapp">WhatsApp</SelectItem>
                     <SelectItem value="sms">SMS</SelectItem>
                     <SelectItem value="email">Email</SelectItem>
                     <SelectItem value="call">Phone Call</SelectItem>
                   </SelectContent>
                 </Select>
               </div>
               
               <div className="flex items-center justify-between py-2">
                 <div>
                   <Label className="text-adu-text text-body">Marketing Consent</Label>
                   <p className="text-adu-text-muted text-caption2">Allow promotional messages</p>
                 </div>
                 <Button 
                   onClick={() => setEditMarketingOptIn(!editMarketingOptIn)}
                   className={`w-12 h-6 rounded-full transition-colors relative ${editMarketingOptIn ? 'bg-adu-sky' : 'bg-adu-surface0'}`}
                 >
                   <span className={`absolute top-1 w-4 h-4 rounded-full bg-adu-neon text-white border-transparent transition-all ${editMarketingOptIn ? 'left-7' : 'left-1'}`} />
                 </Button>
               </div>
               
               <div className="flex items-center justify-between py-2">
                 <div>
                   <Label className="text-adu-text text-body">Photo Consent</Label>
                   <p className="text-adu-text-muted text-caption2">Allow before/after photos on social media</p>
                 </div>
                 <Button 
                   onClick={() => setEditPhotoConsent(!editPhotoConsent)}
                   className={`w-12 h-6 rounded-full transition-colors relative ${editPhotoConsent ? 'bg-adu-sky' : 'bg-adu-surface0'}`}
                 >
                   <span className={`absolute top-1 w-4 h-4 rounded-full bg-adu-neon text-white border-transparent transition-all ${editPhotoConsent ? 'left-7' : 'left-1'}`} />
                 </Button>
               </div>
            </div>
            
            <ActionButton 
              onClick={handleEditSubmit} 
              disabled={savingEdit || !editName || !editPhone}
              className="w-full font-semibold uppercase tracking-wider hover:opacity-90 transition-colors" > Save Changes </ActionButton> </div> </DialogContent> </Dialog> 
        <BookAppointmentSheet 
          open={bookSheetOpen} 
          onOpenChange={setBookSheetOpen} 
          onCheckoutRequested={(appt) => {
            setBookSheetOpen(false)
            setCheckoutAppt(appt)
            setCheckoutOpen(true)
          }}
          onBooked={() => { setBookSheetOpen(false); fetchProfile()}}
        prefilledCustomerId={profile.id}
        prefilledCustomerName={profile.fullName}
        prefilledStaffId={rebookingOpp?.prefillStaffId}
        prefilledServiceIds={rebookingOpp?.prefillServiceIds}
        prefilledTime={rebookingOpp?.recommendedDate ? new Date(rebookingOpp.recommendedDate) : undefined}
      />

      <ConsultationSheet 
        open={consultationSheetOpen}
        onOpenChange={setConsultationSheetOpen}
        customerId={profile.id}
        customerName={profile.fullName}
        onComplete={() => {
          fetchProfile()
        }}
      />

      <TransactionWorkspaceSheet
        open={checkoutOpen}
        onOpenChange={(open) => {
          setCheckoutOpen(open)
          if (!open) setCheckoutAppt(null)
        }}
        appointment={checkoutAppt}
        onComplete={() => {
          setCheckoutOpen(false)
          setCheckoutAppt(null)
          fetchProfile()
        }}
      />

      <FormulaSheet 
        open={formulaSheetOpen}
        onOpenChange={setFormulaSheetOpen}
        customerId={profile.id}
        customerName={profile.fullName}
      />
    </div>
  )
}
