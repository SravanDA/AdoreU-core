"use client"

import { useState } from "react"
import { Search, ArrowLeft, Plus, X, Clock, AlertCircle, Loader2, User, Pencil, Trash2 } from "lucide-react"
import { format, addMinutes } from "date-fns"
import { cn } from "@/lib/utils"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { EditServiceSheet } from "./edit-service-sheet"
import { InlineStaffSelector, InlineResourceSelector } from "@/components/ui/inline-staff-resource-selector"
import type { ClientData } from "./client-selection-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CheckoutFooter } from "@/components/ui/checkout-footer"
import { Textarea } from "@/components/ui/textarea"
export interface ServiceData {
  id: string
  name: string
  durationMinutes: number
  price: number
  category?: string
  extraTimeType?: string
  extraTimeMinutes?: number | null
  onlineBookingEnabled?: boolean
  commissionEnabled?: boolean
  luxuryTier?: string
  consultationRequirement?: string
  requiresPatchTest?: boolean
  liabilityWaiverRequired?: boolean
  taxRate?: any
  serviceResources?: any[]
  serviceProducts?: any[]
  staffServices?: any[]
  depositRequired?: boolean
  depositAmount?: number
}

export interface SelectedService {
  id: string 
  serviceId: string
  serviceName: string
  staffId: string
  staffName: string
  resourceId?: string | null
  resourceName?: string | null
  durationMinutes: number
  price: number
  depositRequired?: boolean
  depositAmount?: number
  startTime: Date 
}

function formatDuration(minutes: number): string {
  if (minutes >= 60) {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return m ? `${h}h ${m}min` : `${h}h`
  }
  return `${minutes}min`
}

interface ServiceSelectionPanelProps {
  services: ServiceData[]
  onAddService: (service: ServiceData) => void
  /** Show "← Back" button (when returning from summary view) */
  showBack?: boolean
  onBack?: () => void
  /** Title override */
  title?: string
  // ─── Legacy props (for book-appointment-sheet / book-group-sheet) ────
  selectedServices?: SelectedService[]
  selectedCustomer?: ClientData | null
  baseStartTime?: Date
  onRemoveService?: (id: string) => void
  onUpdateService?: (id: string, updates: Partial<SelectedService>) => void
  staffMembers?: any[]
  onClose?: () => void
  onSave?: () => void
  onCheckout?: () => void
  submitting?: boolean
  recurrenceFrequency?: string
  recurrenceCount?: number
  onChangeRecurrenceFrequency?: (freq: string) => void
  onChangeRecurrenceCount?: (count: number) => void
  hideActions?: boolean
  resources?: any[]
  selectedResourceId?: string | null
  onSelectResource?: (id: string | null) => void
  appointmentNote?: string
  onChangeAppointmentNote?: (note: string) => void
}

/**
 * Service catalog browser with optional summary mode.
 * 
 * Minimal mode (appointment drawer): Just search + categorized list.
 * Legacy mode (book-appointment-sheet): Full summary + catalog with footer actions.
 */
export function ServiceSelectionPanel({
  services,
  onAddService,
  showBack = false,
  onBack,
  title,
  // Legacy props
  selectedServices = [],
  selectedCustomer,
  baseStartTime = new Date(),
  onRemoveService,
  onUpdateService,
  staffMembers = [],
  onClose,
  onSave,
  onCheckout,
  submitting = false,
  recurrenceFrequency = "none",
  recurrenceCount = 1,
  onChangeRecurrenceFrequency,
  onChangeRecurrenceCount,
  hideActions,
  resources = [],
  appointmentNote = "",
  onChangeAppointmentNote,
}: ServiceSelectionPanelProps) {
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null)
  
  const [showRecurrence, setShowRecurrence] = useState(recurrenceFrequency !== "none")
  const [showNote, setShowNote] = useState(false)

  const filtered = services.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const grouped = filtered.reduce((acc, svc) => {
    const cat = svc.category || "Other"
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(svc)
    return acc
  }, {} as Record<string, ServiceData[]>)

  // Determine if we're in legacy mode (book-appointment-sheet passes selectedServices)
  const isLegacyMode = !!(onSave || onCheckout || onClose) && selectedServices.length >= 0
  const isSummaryView = isLegacyMode && selectedServices.length > 0 && !searchFocused && !searchQuery

  const grandTotal = selectedServices.reduce((sum, s) => sum + s.price, 0)
  const isQuickSale = selectedCustomer?.id === "quick-sale"
  const totalDeposit = isQuickSale ? 0 : selectedServices.reduce((sum, s) => sum + (s.depositRequired ? (s.depositAmount || 0) : 0), 0)
  const allStaffAssigned = selectedServices.every(s => !!s.staffId)
  const formattedDate = format(baseStartTime, "EEE d MMM")
  const formattedTime = format(baseStartTime, "h:mma").toLowerCase()

  function getServiceResources(serviceId: string): { id: string; name: string }[] {
    const svc = services.find(s => s.id === serviceId)
    if (!svc?.serviceResources?.length) return []
    return svc.serviceResources
      .map((sr: any) => resources.find(r => r.id === sr.resourceId))
      .filter(Boolean) as { id: string; name: string }[]
  }

  function isResourceRequired(serviceId: string): boolean {
    const svc = services.find(s => s.id === serviceId)
    return svc?.serviceResources?.some((sr: any) => sr.isRequired) || false
  }

  function getEligibleStaff(serviceId: string): any[] {
    const svc = services.find(s => s.id === serviceId)
    if (!svc?.staffServices?.length) return staffMembers
    const eligibleIds = new Set(svc.staffServices.map((ss: any) => ss.staffId))
    const eligible = staffMembers.filter(s => eligibleIds.has(s.id))
    return eligible.length > 0 ? eligible : staffMembers
  }

  // ─── LEGACY SUMMARY VIEW (for book-appointment-sheet) ────────
  if (isSummaryView && isLegacyMode) {
    return (
      <>
      <div className="w-full h-full flex flex-col bg-transparent relative shrink-0">
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <div className="p-6 pb-4">
            <h2 className="text-[28px] font-medium text-adu-text tracking-tight flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity w-fit">
              {formattedDate} <svg className="w-5 h-5 text-adu-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/></svg>
            </h2>
            <p className="text-adu-text-secondary text-body mt-1">{formattedTime} · Doesn't repeat</p>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4 hide-scrollbar">
            <h3 className="text-subtitle1 font-medium text-adu-text mb-4">Services</h3>
            <div className="flex flex-col gap-2">
              {selectedServices.map(svc => {
                const hasStaff = !!svc.staffId
                return (
                  <div 
                    key={svc.id} 
                    onClick={() => setEditingServiceId(svc.id)}
                    className={cn(
                      "flex flex-col p-4 pl-5 transition-all duration-300 relative rounded-[10px] mb-2 group",
                      !hasStaff 
                        ? "bg-adu-warning/[0.03] border border-adu-warning/30" 
                        : "hover:bg-[#1A1A1A] border border-transparent cursor-pointer"
                    )}
                  >
                    {/* Category Pill */}
                    <div className="absolute left-0 top-4 bottom-4 w-[4px] rounded-r-full bg-[#38bdf8]" />

                    <div className="flex flex-col gap-1 w-full relative">
                      <div className="flex justify-between items-center w-full relative">
                        <h4 className="text-[17px] font-medium text-white leading-tight truncate pr-4">{svc.serviceName}</h4>
                        <div className="group-hover:opacity-0 transition-opacity duration-200">
                          <CurrencyDisplay amount={svc.price} className="text-[16px] font-medium text-white tabular-nums" />
                        </div>
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto">
                          <button type="button" onClick={(e) => { e.stopPropagation(); setEditingServiceId(svc.id); }} className="w-8 h-8 flex items-center justify-center rounded-full text-white/70 hover:text-white transition-colors hover:bg-white/10" title="Edit">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); onRemoveService?.(svc.id); }} className="w-8 h-8 flex items-center justify-center rounded-full text-white/70 hover:text-red-500 transition-colors hover:bg-red-500/10" title="Remove">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center flex-wrap gap-y-1 gap-x-1.5 text-[15px] text-adu-text-secondary mt-0.5">
                        <span>{format(svc.startTime, "h:mma").toLowerCase()}</span>
                        <span className="opacity-50 mx-0.5">•</span>
                        <span>{formatDuration(svc.durationMinutes)}</span>
                        <span className="opacity-50 mx-0.5">•</span>
                        <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                          <InlineStaffSelector staffMembers={getEligibleStaff(svc.serviceId)} selectedStaffId={svc.staffId || null} onSelect={(staffId, staffName) => onUpdateService?.(svc.id, { staffId, staffName })} required />
                        </div>
                      </div>
                    </div>
                    
                    {svc.depositRequired && !isQuickSale && (
                      <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-adu-warning/10 text-adu-warning text-[11px] font-medium border border-adu-warning/20 w-fit">
                        <AlertCircle className="w-3.5 h-3.5" /> Deposit required
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            <button onClick={() => setSearchFocused(true)} className="mt-5 flex items-center gap-2 h-6 px-5 rounded-full border border-adu-border text-[13px] font-medium text-adu-text hover:bg-adu-surface-hover transition-colors w-fit">
              <Plus className="w-4 h-4" /> Add service
            </button>
          </div>

          {!hideActions && (
            <>
              {/* Optional Inline Note / Recurrence Inputs */}
              {(showRecurrence || showNote) && (
                <div className="px-6 py-4 border-t border-adu-border/30 bg-[#1A1A1A]/30 flex flex-col gap-4">
                  {showRecurrence && (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[13px] text-adu-text-secondary">Recurrence</span>
                        <div className="flex items-center gap-2">
                          <Select value={recurrenceFrequency} onValueChange={(val) => {
                            onChangeRecurrenceFrequency?.(val || "none")
                            if (val === "none") setShowRecurrence(false)
                          }}>
                            <SelectTrigger className="w-32 h-9 text-[13px] bg-transparent border-adu-border/50"><SelectValue placeholder="Does not repeat" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">Does not repeat</SelectItem>
                              <SelectItem value="weekly">Weekly</SelectItem>
                              <SelectItem value="biweekly">Bi-weekly</SelectItem>
                              <SelectItem value="monthly">Monthly</SelectItem>
                            </SelectContent>
                          </Select>
                          <button onClick={() => { setShowRecurrence(false); onChangeRecurrenceFrequency?.("none"); }} className="p-2 text-adu-text-muted hover:text-white transition-colors"><X className="w-4 h-4" /></button>
                        </div>
                      </div>
                      {recurrenceFrequency !== "none" && (
                        <div className="flex justify-between items-center">
                          <span className="text-[13px] text-adu-text-secondary">Repeat instances</span>
                          <div className="flex items-center gap-2">
                            <Input type="number" min={1} max={52} value={recurrenceCount} onChange={(e) => onChangeRecurrenceCount?.(parseInt(e.target.value) || 1)} className="w-20 h-9 text-[13px] text-right bg-transparent border-adu-border/50" />
                            <span className="text-[13px] text-adu-text-muted">times</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {showNote && (
                    <div className="space-y-2 relative">
                      <div className="flex justify-between items-center">
                        <span className="text-[13px] text-adu-text-secondary">Appointment note</span>
                        <button onClick={() => { setShowNote(false); onChangeAppointmentNote?.(""); }} className="text-adu-text-muted hover:text-white transition-colors"><X className="w-3.5 h-3.5" /></button>
                      </div>
                      <Textarea 
                        value={appointmentNote}
                        onChange={(e) => onChangeAppointmentNote?.(e.target.value)}
                        placeholder="Add internal note..."
                        className="min-h-[60px] text-[13px] bg-transparent border-adu-border/50 resize-none"
                      />
                    </div>
                  )}
                </div>
              )}

              <CheckoutFooter 
                subtotal={grandTotal}
                depositAmount={totalDeposit}
                primaryActionLabel="Save"
                onPrimaryAction={() => onSave?.()}
                primaryActionDisabled={!allStaffAssigned}
                primaryActionLoading={submitting}
                secondaryActionLabel="Checkout"
                onSecondaryAction={() => onCheckout?.()}
                secondaryActionDisabled={!allStaffAssigned || submitting}
                disabledMessage={!allStaffAssigned && selectedServices.length > 0 ? "Assign staff to all services before saving" : undefined}
                quickActionItems={[
                  {
                    label: "Add a note",
                    icon: Pencil,
                    onClick: () => setShowNote(true)
                  },
                  {
                    label: "Set as repeating",
                    icon: Clock,
                    onClick: () => {
                      setShowRecurrence(true)
                      if (recurrenceFrequency === "none") onChangeRecurrenceFrequency?.("weekly")
                    }
                  },
                  {
                    label: "Cancel",
                    onClick: () => onClose?.(),
                    variant: "destructive",
                    separator: true
                  }
                ]}
              />
            </>
          )}
        </div>
      </div>

      <EditServiceSheet
        open={!!editingServiceId}
        onOpenChange={(isOpen) => !isOpen && setEditingServiceId(null)}
        service={selectedServices.find(s => s.id === editingServiceId) || null}
        resources={editingServiceId ? getServiceResources(selectedServices.find(s => s.id === editingServiceId)?.serviceId || "") : []}
        onRemove={onRemoveService}
        onUpdate={onUpdateService}
      />
      </>
    )
  }

  // ─── CATALOG VIEW (Linear-styled) ───────────────────────────
  const catalogTitle = title || (isLegacyMode 
    ? (selectedServices.length > 0 ? "Add a service" : "Select a service") 
    : "Select a service")

  const showDoneButton = isLegacyMode && selectedServices.length > 0

  return (
    <div className="flex-1 flex flex-col h-full" style={{ background: 'var(--background)' }}>
      <div className="px-6 pt-6 pb-4">
        {(showBack || showDoneButton) && (
          <div className="flex items-center justify-between mb-4">
            {showBack && (
              <button
                onClick={onBack}
                className="flex items-center gap-1.5 h-10 px-3 text-[13px] font-medium transition-colors hover:opacity-80"
                style={{ borderRadius: '9999px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--foreground)' }}
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
            )}
            {showDoneButton && (
              <button
                onClick={() => { setSearchQuery(""); setSearchFocused(false) }}
                className="text-[12px] font-medium transition-opacity hover:opacity-80"
                style={{ color: 'var(--primary)' }}
              >
                Done ({selectedServices.length})
              </button>
            )}
          </div>
        )}

        <h2 className="mb-5" style={{ fontSize: '20px', fontWeight: 510, letterSpacing: '-0.24px', color: 'var(--foreground)' }}>
          {catalogTitle}
        </h2>

        <div 
          className="relative flex items-center w-full h-6 transition-all"
          style={{ 
            borderRadius: '6px',
            border: searchFocused ? '1px solid var(--foreground)' : '1px solid color-mix(in srgb, var(--adu-tint) 8%, transparent)',
            background: 'color-mix(in srgb, var(--adu-tint) 2%, transparent)'
          }}
        >
          <Search className="absolute left-3 w-4 h-4" style={{ color: 'var(--adu-text-muted)' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => {
              if (!searchQuery && isLegacyMode && selectedServices.length > 0) {
                setTimeout(() => setSearchFocused(false), 150)
              }
            }}
            placeholder="Search by service name"
            className="w-full h-full pl-9 pr-4 bg-transparent outline-none"
            style={{ fontSize: '14px', color: 'var(--foreground)', fontWeight: 400 }}
            autoFocus={showBack || (isLegacyMode && selectedServices.length > 0)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6 hide-scrollbar">
        {Object.entries(grouped).map(([category, svcs]) => (
          <div key={category} className="mb-6 last:mb-0">
            <h3 className="mb-2" style={{ fontSize: '15px', fontWeight: 510, color: 'var(--foreground)', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
              {category}
            </h3>            <div className="flex flex-col">
              {svcs.map(svc => (
                <button
                  key={svc.id}
                  onClick={() => {
                    onAddService(svc)
                    if (!isLegacyMode) {
                      setSearchQuery("")
                      setSearchFocused(false)
                    } else {
                      setSearchQuery("")
                      setSearchFocused(false)
                    }
                  }}
                  className="w-full flex items-stretch py-4 pl-4 text-left transition-all group relative"
                  style={{ borderBottom: '1px solid color-mix(in srgb, var(--adu-tint) 5%, transparent)' }}
                >
                  {/* Category Pill */}
                  <div className="absolute left-0 top-4 bottom-4 w-[4px] rounded-r-full bg-[#38bdf8]" />

                  <div className="flex flex-col flex-1 gap-1">
                    <div className="flex justify-between items-start">
                      <span className="group-hover:text-white transition-colors text-[16px] font-medium leading-tight" style={{ color: 'var(--foreground)' }}>{svc.name}</span>
                      <CurrencyDisplay amount={svc.price} className="text-[16px] font-medium text-white shrink-0 tabular-nums" />
                    </div>
                    <p style={{ fontSize: '14px', color: 'var(--adu-text-muted)' }}>{formatDuration(svc.durationMinutes)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="flex items-center justify-center py-12">
            <span style={{ fontSize: '13px', color: 'var(--adu-text-muted)' }}>No services found</span>
          </div>
        )}
      </div>
    </div>
  )
}
