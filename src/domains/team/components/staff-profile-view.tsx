"use client"

// AdoreU — Staff Profile View (Flat Layout)
// Progressive disclosure through sheets. One-Glance Understanding.

import { useState, useEffect, useCallback } from "react"
import { 
  getStaffIntelligenceAction, 
  getTeamMemberAction,
  updateTeamMemberAction,
  getStaffServicesAction,
  getCommissionRulesAction,
  getStaffCommissionLedgerAction,
  getStaffCertificationsAction
} from "../actions/team.actions"
import type { StaffIntelligence } from "../services/staff-intelligence.service"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, AlertCircle, ChevronRight, Edit2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StaffServicesSheet } from "./staff-services-sheet"
import { StaffCommissionSheet } from "./staff-commission-sheet"
import { StaffMemoryPanel } from "./staff-memory-panel"
import { EditStaffProfileSheet } from "./edit-staff-profile-sheet"
import { StaffCertificationsSheet } from "./staff-certifications-sheet"
import { StaffScheduleSheet } from "./staff-schedule-sheet"
import { ImageCropUpload } from "@/components/ui/image-crop-upload"
import { toast } from "sonner"
import { format, differenceInMonths, differenceInYears } from "date-fns"
import { CurrencyDisplay } from "@/components/ui/currency-display"

interface Props {
  staffId: string
}

export function StaffProfileView({ staffId }: Props) {
  const [intel, setIntel] = useState<StaffIntelligence | null>(null)
  const [profile, setProfile] = useState<any>(null)
  const [services, setServices] = useState<any[]>([])
  const [commissionRules, setCommissionRules] = useState<any[]>([])
  const [ledger, setLedger] = useState<any[]>([])
  const [certifications, setCertifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Sheets state
  const [servicesSheetOpen, setServicesSheetOpen] = useState(false)
  const [commissionSheetOpen, setCommissionSheetOpen] = useState(false)
  const [editSheetOpen, setEditSheetOpen] = useState(false)
  const [certSheetOpen, setCertSheetOpen] = useState(false)
  const [scheduleSheetOpen, setScheduleSheetOpen] = useState(false)

  const fetchStaffData = useCallback(async () => {
    setLoading(true)
    try {
      const [teamRes, intelRes, servicesRes, rulesRes, ledgerRes, certsRes] = await Promise.all([
        getTeamMemberAction(staffId),
        getStaffIntelligenceAction(staffId),
        getStaffServicesAction(staffId),
        getCommissionRulesAction(staffId),
        getStaffCommissionLedgerAction(staffId),
        getStaffCertificationsAction(staffId)
      ])
      
      if (teamRes.success && teamRes.data) {
        setProfile(teamRes.data as any)
      }
      if (intelRes.success) setIntel(intelRes.data as StaffIntelligence)
      if (servicesRes.success) setServices(servicesRes.data as any[])
      if (rulesRes.success) setCommissionRules(rulesRes.data as any[])
      if (ledgerRes.success) setLedger(ledgerRes.data as any[])
      if (certsRes.success) setCertifications(certsRes.data as any[])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [staffId])

  const handleAvatarUpload = async (url: string) => {
    const res = await updateTeamMemberAction(staffId, { avatarUrl: url })
    if (res.success) {
      toast.success("Profile photo updated")
      fetchStaffData() // Refresh
    } else {
      toast.error("Failed to update photo")
    }
  }

  useEffect(() => { fetchStaffData() }, [fetchStaffData])

  if (loading) return <div className="flex items-center justify-center h-40"><p className="text-adu-text-muted">Loading Team Member Hub…</p></div>
  if (!profile || !intel) return <div className="flex items-center justify-center h-40"><p className="text-adu-text-muted">Professional not found</p></div>

  const { metrics } = intel

  // Computed Compensation
  const pendingCommission = ledger.filter(l => l.status === "pending").reduce((sum, l) => sum + Number(l.amount), 0)
  const paidCommission = ledger.filter(l => l.status === "paid").reduce((sum, l) => sum + Number(l.amount), 0)

  return (
    <div className="w-full pb-32">
      {/* ─── PILLAR 1: IDENTITY (HEADER) ─── */}
      <div className="px-6 md:px-10 py-8 border-b border-adu-border bg-adu-surface relative group/header">
        <Button 
          onClick={() => setEditSheetOpen(true)}
          className="absolute top-8 right-10 w-8 h-8 rounded-[20px] bg-adu-surface border border-adu-border flex items-center justify-center text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-colors opacity-0 group-hover/header:opacity-100"
        >
          <Edit2 className="w-4 h-4" />
        </Button>
        <Link href="/operations" className="text-xs text-adu-text-muted hover:text-adu-text transition-colors mb-6 inline-flex items-center gap-1">
          ← Back to Team
        </Link>

        <div className="flex items-start justify-between">
          <div className="flex items-center gap-8">
            <div className="shrink-0">
              <ImageCropUpload
                currentUrl={profile.avatarUrl}
                onUploaded={handleAvatarUpload}
                onRemove={async () => {
                  const res = await updateTeamMemberAction(staffId, { avatarUrl: null })
                  if (res.success) {
                    toast.success("Profile photo removed");
                    fetchStaffData(); // trigger refresh
                  } else {
                    toast.error("Failed to remove photo");
                  }
                }}
                storagePath={`team-avatars/${profile.id}`}
                size="xl"
                fallbackText={profile.fullName}
                className="w-24 h-24 rounded-[20px] border-adu-border bg-adu-surface"
              />
            </div>
            <div>
              <div className="flex items-center gap-4 mb-2">
                <h1 className="text-2xl font-semibold text-adu-text tracking-tight">{profile.fullName}</h1>
                {profile.status === "active" ? (
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-[20px] border border-adu-positive/20 bg-adu-positive/5">
                    <div className="w-1.5 h-1.5 rounded-full bg-adu-positive" />
                    <span className="text-micro font-semibold text-adu-positive uppercase tracking-widest">Active</span>
                  </div>
                ) : (
                  <span className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest px-2 py-0.5 border border-adu-border rounded-[20px]">Inactive</span>
                )}
                {profile.employmentType && (
                  <span className="text-micro font-semibold text-adu-text-secondary uppercase tracking-widest px-2 py-0.5 border border-adu-border rounded-[20px]">
                    {profile.employmentType.replace('_', ' ')}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mb-6">
                <p className="text-subheading font-light text-adu-text-secondary">{profile.roleLegacy} · {profile.specialization || "General"}</p>
                {profile.joiningDate && (
                  <>
                    <span className="text-adu-text/20">•</span>
                    <p className="text-subheading font-light text-adu-text-secondary">
                      Joined {format(new Date(profile.joiningDate), 'MMM yyyy')} 
                      ({differenceInYears(new Date(), new Date(profile.joiningDate)) > 0 
                          ? `${differenceInYears(new Date(), new Date(profile.joiningDate))} yrs` 
                          : `${differenceInMonths(new Date(), new Date(profile.joiningDate))} mos`} tenure)
                    </p>
                  </>
                )}
              </div>
              
              <div className="flex gap-12">
                <div>
                  <p className="text-micro uppercase tracking-widest text-adu-text/30 mb-2 font-semibold">Utilization</p>
                  <p className="text-heading font-light text-adu-text">{metrics.utilizationRate}%</p>
                </div>
                <div>
                  <p className="text-micro uppercase tracking-widest text-adu-text/30 mb-2 font-semibold">Revenue This Month</p>
                  <p className="text-heading font-light text-adu-text"><CurrencyDisplay amount={metrics.revenueGenerated} /></p>
                </div>
                <div>
                  <p className="text-micro uppercase tracking-widest text-adu-text/30 mb-2 font-semibold">Retail Attach</p>
                  <p className="text-heading font-light text-adu-text">{metrics.retailAttachRate}%</p>
                </div>
                <div>
                  <p className="text-micro uppercase tracking-widest text-adu-text/30 mb-2 font-semibold">Avg. Rating</p>
                  <p className="text-heading font-light text-adu-text">★ {intel.reputation.averageRating}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-8 md:px-12 py-12 max-w-[1200px] mx-auto space-y-12">

        {/* ─── INTELLIGENCE LAYER (Risks & Growth) ─── */}
        <div className="grid grid-cols-2 gap-8">
          <div className="bg-adu-surface border border-adu-border p-8">
            <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-6 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-adu-critical" /> Dependency Risk
            </h3>
            <div className="grid grid-cols-2 gap-y-6">
              <div>
                <p className="text-micro uppercase text-adu-text-muted mb-1">Revenue Dependency</p>
                <p className={`text-body font-medium ${intel.dependencyRisk.revenueDependency === 'High' ? 'text-adu-critical' : 'text-adu-text'}`}>{intel.dependencyRisk.revenueDependency}</p>
              </div>
              <div>
                <p className="text-micro uppercase text-adu-text-muted mb-1">VIP Dependency</p>
                <p className={`text-body font-medium ${intel.dependencyRisk.vipDependency === 'High' ? 'text-adu-critical' : 'text-adu-text'}`}>{intel.dependencyRisk.vipDependency}</p>
              </div>
              <div>
                <p className="text-micro uppercase text-adu-text-muted mb-1">Service Dependency</p>
                <p className={`text-body font-medium ${intel.dependencyRisk.serviceDependency === 'High' ? 'text-adu-critical' : 'text-adu-text'}`}>{intel.dependencyRisk.serviceDependency}</p>
              </div>
              <div>
                <p className="text-micro uppercase text-adu-text-muted mb-1">Relationship Dependency</p>
                <p className={`text-body font-medium ${intel.dependencyRisk.relationshipDependency === 'Critical' ? 'text-adu-critical' : 'text-adu-text'}`}>{intel.dependencyRisk.relationshipDependency}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-adu-surface border border-adu-border p-8">
            <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-6 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-adu-sky" /> Growth & Coaching
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-micro uppercase text-adu-text-muted mb-2">Strengths</p>
                <div className="flex gap-2">
                  {intel.growth.strengths.map((s, i) => <span key={i} className="text-micro font-medium text-adu-text bg-adu-surface-hover px-2 py-1">{s}</span>)}
                </div>
              </div>
              <div>
                <p className="text-micro uppercase text-adu-text-muted mb-2">Development Areas</p>
                <div className="flex gap-2">
                  {intel.growth.developmentAreas.map((s, i) => <span key={i} className="text-micro font-medium text-adu-text bg-adu-surface-hover px-2 py-1">{s}</span>)}
                </div>
              </div>
              <div>
                <p className="text-micro uppercase text-adu-text-muted mb-1">Promotion Readiness</p>
                <p className="text-caption text-adu-text">{intel.growth.promotionReadiness}</p>
              </div>
            </div>
          </div>
        </div>

        {/* ─── PILLAR 4: CUSTOMER RELATIONSHIPS (Reputation & Following) ─── */}
        <div className="bg-adu-surface rounded-[20px] border border-adu-border p-10">
          <h2 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-8">Professional Reputation</h2>
          <div className="grid grid-cols-4 gap-8 mb-8">
            <div>
              <p className="text-caption2 text-adu-text-muted mb-1">Requested By</p>
              <p className="text-lg font-medium text-adu-text tracking-tight">{intel.reputation.requestedByCount}</p>
            </div>
            <div>
              <p className="text-caption2 text-adu-text-muted mb-1">Repeat Appointment</p>
              <p className="text-lg font-medium text-adu-text tracking-tight">{intel.reputation.repeatBookingRate}%</p>
            </div>
            <div>
              <p className="text-caption2 text-adu-text-muted mb-1">Guests</p>
              <p className="text-lg font-medium text-adu-text tracking-tight">{intel.reputation.vipCustomerCount}</p>
            </div>
            <div>
              <p className="text-caption2 text-adu-text-muted mb-1">Active Following</p>
              <p className="text-lg font-medium text-adu-text tracking-tight">{intel.following.activeFollowing}</p>
            </div>
          </div>
          
          <div className="pt-8 border-t border-adu-border grid grid-cols-2 gap-8">
            <div>
              <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-4">Guests</h3>
              {intel.following.topCustomers.length === 0 ? <p className="text-caption text-adu-text-muted">guest</p> : (
                <div className="space-y-3">
                  {intel.following.topCustomers.map(c => (
                    <div key={c.id} className="flex justify-between text-caption">
                      <span className="text-adu-text">{c.name} {c.isVip && <span className="text-adu-rose ml-2 text-micro uppercase font-semibold">VIP</span>}</span>
                      <span className="text-adu-text-muted">{c.visits} visits</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-4">Review Mentions</h3>
              <div className="flex flex-wrap gap-2">
                {intel.reputation.reviewMentions.map((m, i) => (
                  <span key={i} className="text-caption2 text-adu-text bg-adu-surface-hover px-3 py-1.5 rounded-[20px] border border-adu-border">"{m}"</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ─── PILLAR 2: CAPABILITY ─── */}
        <div className="bg-adu-surface rounded-[20px] border border-adu-border p-10 relative group">
          <Button 
            onClick={() => setServicesSheetOpen(true)}
            className="absolute top-8 right-8 w-8 h-8 rounded-[20px] bg-adu-surface border border-adu-border flex items-center justify-center text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-colors opacity-0 group-hover:opacity-100"
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          <h2 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-6">Professional Capabilities</h2>
          
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-caption text-adu-text-muted mb-3">Specializes In</p>
              {services.filter(s => s.isSpecialty).length === 0 ? (
                <p className="text-body text-adu-text-secondary italic mb-6">No specialties assigned</p>
              ) : (
                <div className="flex flex-wrap gap-2 mb-6">
                  {services.filter(s => s.isSpecialty).map(s => (
                    <span key={s.serviceId} className="px-4 py-2 rounded-[20px] bg-adu-periwinkle/10 text-micro font-semibold uppercase tracking-wider text-adu-periwinkle border border-adu-periwinkle/20">
                      ★ {s.service.name}
                    </span>
                  ))}
                </div>
              )}

              <p className="text-caption text-adu-text-muted mb-3">Can Perform ({services.filter(s => !s.isSpecialty).length})</p>
              {services.filter(s => !s.isSpecialty).length === 0 ? (
                <p className="text-body text-adu-text-secondary italic">No services assigned</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {services.filter(s => !s.isSpecialty).slice(0, 8).map(s => (
                    <span key={s.serviceId} className="px-3 py-1.5 rounded-[20px] bg-adu-surface text-micro font-medium uppercase tracking-wider text-adu-text border border-adu-border">
                      {s.service.name}
                    </span>
                  ))}
                  {services.filter(s => !s.isSpecialty).length > 8 && (
                    <span className="px-3 py-1.5 rounded-[20px] bg-transparent text-micro font-medium uppercase tracking-wider text-adu-text-muted border border-adu-border">
                      +{services.filter(s => !s.isSpecialty).length - 8} more
                    </span>
                  )}
                </div>
              )}
            </div>
            
            <div className="space-y-8">
              <div className="relative group/cert">
                <Button 
                  onClick={() => setCertSheetOpen(true)}
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-[20px] bg-adu-surface border border-adu-border flex items-center justify-center text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-colors opacity-0 group-hover/cert:opacity-100"
                >
                  <Edit2 className="w-3 h-3" />
                </Button>
                <p className="text-caption text-adu-text-muted mb-3">Certifications</p>
                {certifications.length === 0 ? (
                  <p className="text-body text-adu-text-secondary italic">None logged</p>
                ) : (
                  <div className="space-y-2">
                    {certifications.map(c => (
                      <div key={c.id} className="p-3 bg-adu-surface border border-adu-border">
                        <p className="text-caption font-medium text-adu-text">{c.name}</p>
                        {c.issuedBy && <p className="text-micro text-adu-text-muted">{c.issuedBy}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="relative group/roster pt-8 border-t border-adu-border">
                <Button 
                  onClick={() => setScheduleSheetOpen(true)}
                  className="absolute top-6 -right-2 w-6 h-6 rounded-[20px] bg-adu-surface border border-adu-border flex items-center justify-center text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-colors opacity-0 group-hover/roster:opacity-100"
                >
                  <Edit2 className="w-3 h-3" />
                </Button>
                <p className="text-caption text-adu-text-muted mb-3">Availability Roster</p>
                <Button 
                  onClick={() => setScheduleSheetOpen(true)}
                  className="w-full text-left p-3 border border-adu-border hover:bg-adu-surface-hover transition-colors"
                >
                  <p className="text-caption text-adu-text">View 7-Day Schedule</p>
                  <p className="text-micro text-adu-text-muted">Manage shifts and time off</p>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* ─── HR & CONTACT INFORMATION ─── */}
        <div className="bg-adu-surface rounded-[20px] border border-adu-border p-10">
          <h2 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-8">HR & Contact Information</h2>
          <div className="grid grid-cols-3 gap-8">
            <div className="space-y-6">
              <div>
                <p className="text-caption2 text-adu-text-muted mb-1">Date of Birth</p>
                <p className="text-body text-adu-text">{profile.dateOfBirth ? format(new Date(profile.dateOfBirth), "MMMM d, yyyy") : <span className="italic text-adu-text-muted">Not provided</span>}</p>
              </div>
              <div>
                <p className="text-caption2 text-adu-text-muted mb-1">Phone</p>
                <p className="text-body text-adu-text">{profile.phone || <span className="italic text-adu-text-muted">Not provided</span>}</p>
              </div>
              <div>
                <p className="text-caption2 text-adu-text-muted mb-1">Email</p>
                <p className="text-body text-adu-text">{profile.email || <span className="italic text-adu-text-muted">Not provided</span>}</p>
              </div>
            </div>
            <div className="space-y-6 border-l border-adu-border pl-8">
              <div>
                <p className="text-caption2 text-adu-text-muted mb-1">Emergency Contact</p>
                <p className="text-body text-adu-text">{profile.emergencyContactName || <span className="italic text-adu-text-muted">Not provided</span>}</p>
              </div>
              <div>
                <p className="text-caption2 text-adu-text-muted mb-1">Emergency Phone</p>
                <p className="text-body text-adu-text">{profile.emergencyContactPhone || <span className="italic text-adu-text-muted">Not provided</span>}</p>
              </div>
              <div>
                <p className="text-caption2 text-adu-text-muted mb-1">Comm. Preference</p>
                <p className="text-body text-adu-text capitalize">{profile.communicationPreference || <span className="italic text-adu-text-muted">Not specified</span>}</p>
              </div>
            </div>
            <div className="space-y-6 border-l border-adu-border pl-8">
              <div>
                <p className="text-caption2 text-adu-text-muted mb-1 flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5" /> Internal Notes
                </p>
                <p className="text-caption text-adu-text whitespace-pre-line leading-relaxed">
                  {profile.internalNotes || <span className="italic text-adu-text-muted">No internal notes</span>}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ─── INSTITUTIONAL MEMORY ─── */}
        <StaffMemoryPanel staffId={staffId} />

        {/* ─── PILLAR 3: PERFORMANCE ─── */}
        <div className="bg-adu-surface rounded-[20px] border border-adu-border p-10">
          <h2 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-8">Business Performance</h2>
          
          <div className="grid grid-cols-5 gap-4">
            <div>
              <p className="text-caption2 text-adu-text-muted mb-1">Total Revenue</p>
              <p className="text-h5 font-light text-adu-text tracking-tight"><CurrencyDisplay amount={metrics.revenueGenerated.toLocaleString("en-IN")} /></p>
            </div>
            <div>
              <p className="text-caption2 text-adu-text-muted mb-1">Return Appointment Rate</p>
              <p className="text-h5 font-light text-adu-text tracking-tight">{metrics.rebookingInfluence}%</p>
            </div>
            <div>
              <p className="text-caption2 text-adu-text-muted mb-1">Avg. Ticket</p>
              <p className="text-h5 font-light text-adu-text tracking-tight"><CurrencyDisplay amount={metrics.averageTicketSize.toLocaleString("en-IN")} /></p>
            </div>
            <div>
              <p className="text-caption2 text-adu-text-muted mb-1">Retention</p>
              <p className="text-h5 font-light text-adu-text tracking-tight">{metrics.appointmentsCompleted > 10 ? "High" : "Developing"}</p>
            </div>
            <div>
              <p className="text-caption2 text-adu-text-muted mb-1">Retail Attach</p>
              <p className="text-h5 font-light text-adu-text tracking-tight">12%</p>
            </div>
          </div>
        </div>

        {/* ─── JOURNEY TIMELINE ─── */}
        <div className="bg-adu-surface rounded-[20px] border border-adu-border p-10">
          <h2 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-8">Professional Journey</h2>
          <div className="relative border-l border-adu-border ml-3 space-y-8">
            {intel.timeline.map((event, i) => (
              <div key={i} className="relative pl-8">
                <div className={`absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full ${event.type === 'milestone' ? 'bg-adu-periwinkle' : event.type === 'feedback' ? 'bg-adu-positive' : 'bg-adu-surface0'}`} />
                <p className="text-micro uppercase tracking-widest text-adu-text-muted mb-1 font-medium">{format(new Date(event.date), "MMM d, yyyy")}</p>
                <p className="text-body text-adu-text font-medium">{event.title}</p>
                <p className="text-caption text-adu-text-secondary">{event.subtitle}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ─── COMMISSION CENTER ─── */}
        <div className="bg-adu-surface rounded-[20px] border border-adu-border p-10 relative group">
          <Button 
            onClick={() => setCommissionSheetOpen(true)}
            className="absolute top-8 right-8 w-8 h-8 rounded-[20px] bg-adu-surface border border-adu-border flex items-center justify-center text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-colors opacity-0 group-hover:opacity-100"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
          <h2 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-8">Commission Center</h2>
          
          <div className="grid grid-cols-3 gap-8">
            <div className="col-span-1 border-r border-adu-border pr-8">
              <p className="text-caption text-adu-text-muted mb-3">Active Rules ({commissionRules.length})</p>
              {commissionRules.length === 0 ? (
                <p className="text-body text-adu-text-secondary italic">No rules defined</p>
              ) : (
                <div className="space-y-2">
                  {commissionRules.map(r => (
                    <div key={r.id} className="flex justify-between items-center text-caption">
                      <span className="text-adu-text capitalize">{r.commissionType}</span>
                      <span className="text-adu-text font-medium">{r.commissionType === "percentage" ? `${r.rate}%` : `₹${r.rate}`}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="col-span-2 grid grid-cols-2 gap-6">
              <div className="bg-transparent border border-adu-border rounded-[20px] p-6">
                <div className="flex items-center gap-2 mb-4">
                  <AlertCircle className="w-4 h-4 text-adu-warning" />
                  <p className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest">Pending</p>
                </div>
                <p className="text-lg font-medium text-adu-text tracking-tight"><CurrencyDisplay amount={pendingCommission.toLocaleString("en-IN")} /></p>
              </div>
              <div className="bg-transparent border border-adu-border rounded-[20px] p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 className="w-4 h-4 text-adu-positive" />
                  <p className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest">Paid Out</p>
                </div>
                <p className="text-lg font-medium text-adu-text tracking-tight"><CurrencyDisplay amount={paidCommission.toLocaleString("en-IN")} /></p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {servicesSheetOpen && (
        <StaffServicesSheet 
          open={servicesSheetOpen} 
          onOpenChange={setServicesSheetOpen} 
          staffId={staffId} 
          currentServices={services}
          onSaved={fetchStaffData}
        />
      )}
      
      {commissionSheetOpen && (
        <StaffCommissionSheet 
          open={commissionSheetOpen} 
          onOpenChange={setCommissionSheetOpen} 
          staffId={staffId} 
          rules={commissionRules}
          ledger={ledger}
          onSaved={fetchStaffData}
        />
      )}

      {editSheetOpen && (
        <EditStaffProfileSheet 
          open={editSheetOpen} 
          onOpenChange={setEditSheetOpen} 
          staffId={staffId} 
          profile={profile}
          onSaved={fetchStaffData}
        />
      )}

      <StaffCertificationsSheet open={certSheetOpen} onOpenChange={setCertSheetOpen} staffId={staffId} certifications={certifications} onUpdate={fetchStaffData} />
      <StaffScheduleSheet open={scheduleSheetOpen} onOpenChange={setScheduleSheetOpen} staffId={staffId} onUpdate={fetchStaffData} />
    </div>
  )
}
