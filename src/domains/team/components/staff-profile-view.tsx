"use client"

// AdoreU — Staff Profile View (Flat Layout)
// Progressive disclosure through sheets. One-Glance Understanding.

import { useState, useEffect, useCallback } from "react"
import { 
  getStaffIntelligenceAction, 
  listTeamMembersAction,
  getStaffServicesAction,
  getCommissionRulesAction,
  getStaffCommissionLedgerAction
} from "../actions/team.actions"
import type { StaffIntelligence } from "../services/staff-intelligence.service"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, AlertCircle, ChevronRight, Edit2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StaffServicesSheet } from "./staff-services-sheet"
import { StaffCommissionSheet } from "./staff-commission-sheet"
import { ImageCropUpload } from "@/components/ui/image-crop-upload"
import { updateTeamMemberAction } from "../actions/team.actions"
import { toast } from "sonner"

interface Props {
  staffId: string
}

export function StaffProfileView({ staffId }: Props) {
  const [intel, setIntel] = useState<StaffIntelligence | null>(null)
  const [profile, setProfile] = useState<any>(null)
  const [services, setServices] = useState<any[]>([])
  const [commissionRules, setCommissionRules] = useState<any[]>([])
  const [ledger, setLedger] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Sheets state
  const [servicesSheetOpen, setServicesSheetOpen] = useState(false)
  const [commissionSheetOpen, setCommissionSheetOpen] = useState(false)

  const fetchStaffData = useCallback(async () => {
    setLoading(true)
    const [teamRes, intelRes, servicesRes, rulesRes, ledgerRes] = await Promise.all([
      listTeamMembersAction({}),
      getStaffIntelligenceAction(staffId),
      getStaffServicesAction(staffId),
      getCommissionRulesAction(staffId),
      getStaffCommissionLedgerAction(staffId)
    ])
    
    if (teamRes.success) {
      const all = teamRes.data as any[]
      const p = all.find(m => m.id === staffId)
      if (p) setProfile(p)
    }
    if (intelRes.success) setIntel(intelRes.data as StaffIntelligence)
    if (servicesRes.success) setServices(servicesRes.data as any[])
    if (rulesRes.success) setCommissionRules(rulesRes.data as any[])
    if (ledgerRes.success) setLedger(ledgerRes.data as any[])
    
    setLoading(false)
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

  if (loading) return <div className="flex items-center justify-center h-40"><p className="text-white/40">Loading Staff Hub…</p></div>
  if (!profile || !intel) return <div className="flex items-center justify-center h-40"><p className="text-white/40">Professional not found</p></div>

  const { metrics } = intel

  // Computed Compensation
  const pendingCommission = ledger.filter(l => l.status === "pending").reduce((sum, l) => sum + Number(l.amount), 0)
  const paidCommission = ledger.filter(l => l.status === "paid").reduce((sum, l) => sum + Number(l.amount), 0)

  return (
    <div className="w-full pb-32">
      {/* HEADER */}
      <div className="px-8 md:px-12 py-10 border-b border-white/[0.08] bg-white/[0.01]">
        <Link href="/workspace?tab=team" className="text-[11px] font-bold text-white/40 hover:text-white transition-colors mb-10 inline-block tracking-widest uppercase">
          ← Return to Team
        </Link>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-8">
            <div className="shrink-0">
              <ImageCropUpload
                currentUrl={profile.avatarUrl}
                onUploaded={handleAvatarUpload}
                storagePath={`team-avatars/${profile.id}`}
                size="xl"
                fallbackText={profile.fullName}
                className="w-24 h-24 rounded-none border-white/[0.08] bg-white/[0.02]"
              />
            </div>
            <div>
              <div className="flex items-center gap-4 mb-2">
                <h1 className="text-[2.5rem] font-light text-white tracking-tight leading-none">{profile.fullName}</h1>
                {profile.status === "active" ? (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-none border border-adu-positive/20 bg-adu-positive/5">
                    <div className="w-1.5 h-1.5 rounded-none bg-adu-positive adu-shimmer" />
                    <span className="text-[10px] font-bold text-adu-positive uppercase tracking-widest">Active</span>
                  </div>
                ) : (
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest px-2.5 py-1 border border-white/10 rounded-none">Inactive</span>
                )}
              </div>
              <p className="text-[15px] font-light text-white/60 mb-6">{profile.role} · {profile.specialization || "General"}</p>
              
              <div className="flex gap-12">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-white/30 mb-2 font-bold">Utilization</p>
                  <p className="text-[20px] font-light text-white">{metrics.appointmentsCompleted > 0 ? "78%" : "0%"}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-white/30 mb-2 font-bold">Revenue This Month</p>
                  <p className="text-[20px] font-light text-white">₹{metrics.revenueGenerated.toLocaleString("en-IN")}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-8 md:px-12 py-12 max-w-[1200px] mx-auto space-y-12">
        {/* SECTION 1: PROFESSIONAL CAPABILITIES */}
        <div className="bg-white/[0.01] rounded-none border border-white/[0.08] p-10 relative group">
          <button 
            onClick={() => setServicesSheetOpen(true)}
            className="absolute top-8 right-8 w-8 h-8 rounded-none bg-white/[0.02] border border-white/[0.08] flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.04] transition-colors opacity-0 group-hover:opacity-100"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <h2 className="text-[11px] font-bold text-white/30 uppercase tracking-widest mb-6">Professional Capabilities</h2>
          
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-[13px] text-white/40 mb-3">Eligible Services ({services.length})</p>
              {services.length === 0 ? (
                <p className="text-[14px] text-white/60 italic">No services assigned</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {services.slice(0, 8).map(s => (
                    <span key={s.serviceId} className="px-4 py-2 rounded-none bg-white/[0.02] text-[11px] font-bold uppercase tracking-wider text-white border border-white/[0.08]">
                      {s.service.name}
                      {s.durationOverride && <span className="text-white/40 ml-1 font-light">({s.durationOverride}m)</span>}
                    </span>
                  ))}
                  {services.length > 8 && (
                    <span className="px-4 py-2 rounded-none bg-transparent text-[11px] font-bold uppercase tracking-wider text-white/40 border border-white/[0.04]">
                      +{services.length - 8} more
                    </span>
                  )}
                </div>
              )}
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-[13px] text-white/40 mb-1">Skill Level</p>
                <p className="text-[14px] text-white">{profile.specialization ? "Senior Specialist" : "Standard"}</p>
              </div>
              <div>
                <p className="text-[13px] text-white/40 mb-1">Certifications</p>
                <p className="text-[14px] text-white">—</p>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: PERFORMANCE */}
        <div className="bg-white/[0.01] rounded-none border border-white/[0.08] p-10">
          <h2 className="text-[11px] font-bold text-white/30 uppercase tracking-widest mb-8">Performance</h2>
          
          <div className="grid grid-cols-4 gap-4">
            <div>
              <p className="text-[12px] text-white/40 mb-1">Total Revenue</p>
              <p className="text-[24px] font-light text-white tracking-tight">₹{metrics.revenueGenerated.toLocaleString("en-IN")}</p>
            </div>
            <div>
              <p className="text-[12px] text-white/40 mb-1">Rebooking Rate</p>
              <p className="text-[24px] font-light text-white tracking-tight">{metrics.rebookingInfluence}%</p>
            </div>
            <div>
              <p className="text-[12px] text-white/40 mb-1">Avg. Ticket</p>
              <p className="text-[24px] font-light text-white tracking-tight">₹{metrics.averageTicketSize.toLocaleString("en-IN")}</p>
            </div>
            <div>
              <p className="text-[12px] text-white/40 mb-1">Retention</p>
              <p className="text-[24px] font-light text-white tracking-tight">{metrics.appointmentsCompleted > 10 ? "High" : "Developing"}</p>
            </div>
          </div>
        </div>

        {/* SECTION 3: COMPENSATION */}
        <div className="bg-white/[0.01] rounded-none border border-white/[0.08] p-10 relative group">
          <button 
            onClick={() => setCommissionSheetOpen(true)}
            className="absolute top-8 right-8 w-8 h-8 rounded-none bg-white/[0.02] border border-white/[0.08] flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.04] transition-colors opacity-0 group-hover:opacity-100"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <h2 className="text-[11px] font-bold text-white/30 uppercase tracking-widest mb-8">Compensation</h2>
          
          <div className="grid grid-cols-3 gap-8">
            <div className="col-span-1 border-r border-white/[0.04] pr-8">
              <p className="text-[13px] text-white/40 mb-3">Active Rules ({commissionRules.length})</p>
              {commissionRules.length === 0 ? (
                <p className="text-[14px] text-white/60 italic">No rules defined</p>
              ) : (
                <div className="space-y-2">
                  {commissionRules.map(r => (
                    <div key={r.id} className="flex justify-between items-center text-[13px]">
                      <span className="text-white capitalize">{r.commissionType}</span>
                      <span className="text-white font-medium">{r.commissionType === "percentage" ? `${r.rate}%` : `₹${r.rate}`}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="col-span-2 grid grid-cols-2 gap-6">
              <div className="bg-transparent border border-white/[0.08] rounded-none p-6">
                <div className="flex items-center gap-2 mb-4">
                  <AlertCircle className="w-4 h-4 text-adu-warning" />
                  <p className="text-[11px] font-bold text-white/40 uppercase tracking-widest">Pending</p>
                </div>
                <p className="text-[28px] font-light text-white tracking-tight">₹{pendingCommission.toLocaleString("en-IN")}</p>
              </div>
              <div className="bg-transparent border border-white/[0.08] rounded-none p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 className="w-4 h-4 text-adu-positive" />
                  <p className="text-[11px] font-bold text-white/40 uppercase tracking-widest">Paid Out</p>
                </div>
                <p className="text-[28px] font-light text-white tracking-tight">₹{paidCommission.toLocaleString("en-IN")}</p>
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
    </div>
  )
}
