"use client"

import { useState } from "react"
import { Search, Plus, X, ChevronDown, ChevronRight, AlertCircle, MoreVertical, Pencil, Trash2, User, Loader2, Armchair } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import type { ClientData } from "./client-selection-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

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
import { EditServiceModal } from "./edit-service-modal"

export interface SelectedService {
  id: string 
  serviceId: string
  serviceName: string
  staffId: string
  staffName: string
  durationMinutes: number
  price: number
  depositRequired?: boolean
  depositAmount?: number
  startTime: Date 
}

interface ServiceSelectionPanelProps {
  services: ServiceData[]
  selectedServices: SelectedService[]
  selectedCustomer: ClientData | null
  baseStartTime: Date
  onAddService: (service: ServiceData) => void
  onRemoveService: (id: string) => void
  onUpdateService?: (id: string, updates: Partial<SelectedService>) => void
  staffMembers?: any[]
  onClose: () => void
  onSave: () => void
  onCheckout: () => void
  submitting?: boolean
  recurrenceFrequency?: string
  recurrenceCount?: number
  onChangeRecurrenceFrequency?: (freq: string) => void
  onChangeRecurrenceCount?: (count: number) => void
  hideActions?: boolean
  resources?: any[]
  selectedResourceId?: string | null
  onSelectResource?: (id: string | null) => void
}

// Fresha uses a single cyan/teal accent for all service borders
const SERVICE_BORDER_COLOR = "border-[#36B5A0]"

function formatDuration(minutes: number): string {
  if (minutes >= 60) {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return m ? `${h}h ${m}min` : `${h}h`
  }
  return `${minutes}min`
}

export function ServiceSelectionPanel({
  services,
  selectedServices,
  selectedCustomer,
  baseStartTime,
  onAddService,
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
  selectedResourceId,
  onSelectResource
}: ServiceSelectionPanelProps) {
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [editingService, setEditingService] = useState<SelectedService | null>(null)

  const filteredServices = services.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Group services by category
  const groupedServices = filteredServices.reduce((acc, svc) => {
    const cat = svc.category || "Other"
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(svc)
    return acc
  }, {} as Record<string, ServiceData[]>)

  const isSummaryView = selectedServices.length > 0 && !searchFocused && !searchQuery

  const grandTotal = selectedServices.reduce((sum, s) => sum + s.price, 0)
  const isWalkIn = selectedCustomer?.id === "walk-in"
  const totalDeposit = isWalkIn ? 0 : selectedServices.reduce((sum, s) => sum + (s.depositRequired ? (s.depositAmount || 0) : 0), 0)

  // Header format: "Sat 4 Jul"
  const formattedDate = format(baseStartTime, "EEE d MMM")
  // Time format: "4:30pm"
  const formattedTime = format(baseStartTime, "h:mma").toLowerCase()

  return (
    <div className="w-[480px] h-full flex flex-col bg-transparent relative shrink-0">
      
      {isSummaryView ? (
        // ─── SUMMARY VIEW (services selected) ───────────────────
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {/* Date/Time Header */}
          <div className="p-6 pb-4">
            <h2 className="text-[28px] font-semibold text-adu-text tracking-tight flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity w-fit">
              {formattedDate} <ChevronDown className="w-5 h-5 text-adu-text-secondary" />
            </h2>
            <p className="text-adu-text-secondary text-body mt-1">
              {formattedTime} · Doesn't repeat
            </p>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4 hide-scrollbar">
            {/* Resource Selector */}
            {resources.length > 0 && onSelectResource && (
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-adu-border">
                <span className="text-body text-adu-text-secondary flex items-center gap-2">
                  <Armchair className="w-4 h-4" />
                  Resource
                </span>
                <Select
                  value={selectedResourceId || "none"}
                  onValueChange={(val) => onSelectResource(val === "none" ? null : val)}
                >
                  <SelectTrigger className="w-40 h-8 text-sm">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {resources.map((r: any) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <h3 className="text-subtitle1 font-semibold text-adu-text mb-4">Services</h3>
            
            <div className="flex flex-col gap-1">
              {selectedServices.map(svc => (
                <div key={svc.id} className={cn(
                  "flex flex-col py-4 pl-4 pr-3 bg-transparent hover:bg-adu-surface-hover transition-colors rounded-r-[8px] border-l-[3px] relative group animate-in slide-in-from-bottom-2 duration-300",
                  SERVICE_BORDER_COLOR
                )}>
                  <div className="flex items-start justify-between">
                    <div className="pr-2">
                      <h4 className="text-[15px] font-medium text-adu-text">{svc.serviceName}</h4>
                      <p className="text-[13px] text-adu-text-secondary mt-1">
                        {format(svc.startTime, "h:mma").toLowerCase()} · {formatDuration(svc.durationMinutes)} · {svc.staffName}
                      </p>
                    </div>
                    
                    {/* Price & Actions container */}
                    <div className="relative flex items-center justify-end min-w-[76px] h-8 shrink-0">
                      {/* Price (visible by default, hidden on hover) */}
                      <div className="absolute right-0 flex items-center transition-opacity duration-200 opacity-100 group-hover:opacity-0 group-hover:pointer-events-none">
                        <CurrencyDisplay amount={svc.price} className="text-[15px] font-medium text-adu-text" />
                      </div>
                      
                      {/* Actions (hidden by default, visible on hover) */}
                      <div className="absolute right-0 flex items-center gap-1 transition-opacity duration-200 opacity-0 group-hover:opacity-100">
                        <Button 
                          type="button"
                          variant="ghost"
                          onClick={() => setEditingService(svc)}
                          className="w-8 h-8 flex items-center justify-center rounded-full text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover transition-colors p-0" title="Edit Service" > <Pencil className="w-4 h-4" />
                        </Button>
                        <Button 
                          type="button"
                          variant="ghost"
                          onClick={() => onRemoveService(svc.id)}
                          className="w-8 h-8 flex items-center justify-center rounded-full text-adu-text-secondary hover:text-[#E5484D] hover:bg-[#E5484D]/10 transition-colors p-0"
                          title="Remove Service"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Warning badges */}
                  {svc.depositRequired && !isWalkIn && (
                    <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 text-[11px] font-medium border border-amber-500/20 w-fit">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Team member is not available
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button 
              onClick={() => setSearchFocused(true)}
              className="mt-5 flex items-center gap-2 h-10 px-5 rounded-full border border-adu-border text-[13px] font-medium text-adu-text hover:bg-adu-surface-hover transition-colors w-fit"
            >
              <Plus className="w-4 h-4" />
              Add service
            </button>
          </div>

          {/* ─── Fixed Footer ─── */}
          {!hideActions && (
          <div className="p-6 pt-4 border-t border-adu-border">
            {/* Recurrence */}
            <div className="mb-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[13px] text-adu-text-secondary">Recurrence</span>
                <Select value={recurrenceFrequency} onValueChange={(val) => onChangeRecurrenceFrequency?.(val || "none")}>
                  <SelectTrigger className="w-32 h-8 text-sm">
                    <SelectValue placeholder="Does not repeat" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Does not repeat</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="biweekly">Bi-weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {recurrenceFrequency !== "none" && (
                <div className="flex justify-between items-center">
                  <span className="text-[13px] text-adu-text-secondary">Repeat instances</span>
                  <div className="flex items-center gap-2">
                    <Input 
                      type="number" 
                      min={1} 
                      max={52} 
                      value={recurrenceCount} 
                      onChange={(e) => onChangeRecurrenceCount?.(parseInt(e.target.value) || 1)}
                      className="w-20 h-8 text-sm text-right"
                    />
                    <span className="text-sm text-adu-text-muted">times</span>
                  </div>
                </div>
              )}
            </div>
            
            {/* Totals */}
            <div className="flex justify-between items-center mb-1">
              <span className="text-[13px] text-adu-text-secondary">Total</span>
              <CurrencyDisplay amount={grandTotal} className="text-[13px] text-adu-text-secondary" />
            </div>
            {totalDeposit > 0 && (
              <div className="flex justify-between items-center mb-1">
                <span className="text-[13px] text-amber-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> Deposit Required
                </span>
                <CurrencyDisplay amount={totalDeposit} className="text-[13px] text-amber-500 font-medium" />
              </div>
            )}
            <div className="flex justify-between items-center mb-5 cursor-pointer group">
              <span className="text-[15px] font-semibold text-adu-text flex items-center gap-1 group-hover:text-adu-text transition-colors">
                To pay <ChevronRight className="w-4 h-4 text-adu-text-muted" />
              </span>
              <CurrencyDisplay amount={grandTotal} className="text-[15px] font-semibold text-adu-text" />
            </div>

            {/* Action Buttons — Fresha style: ⋮ | Checkout | Save */}
            <div className="flex items-center gap-3">
              <button className="w-12 h-12 shrink-0 flex items-center justify-center rounded-xl border border-adu-border text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover transition-colors">
                <MoreVertical className="w-5 h-5" />
              </button>
              <button 
                onClick={onCheckout}
                disabled={!selectedCustomer || submitting}
                className="flex-1 h-12 flex items-center justify-center rounded-xl border border-adu-border text-[14px] font-medium text-adu-text hover:bg-adu-surface-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Checkout
              </button>
              <button 
                onClick={onSave} 
                disabled={!selectedCustomer || submitting} 
                className="flex-1 h-12 flex items-center justify-center rounded-xl bg-white text-[14px] font-medium text-black hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Save
              </button>
            </div>
          </div>
          )}
        </div>
      ) : !selectedCustomer ? (
        // ─── REQUIRE CUSTOMER SELECTION ───────────────────────
        <div className="flex-1 flex flex-col items-center justify-center h-full px-8"> 
          <div className="w-[88px] h-[88px] rounded-full bg-adu-surface0 flex items-center justify-center mb-6 border border-adu-border relative">
            <div className="absolute inset-0 rounded-full bg-[#5C45FD]/5 blur-xl"></div>
            <div className="w-12 h-12 rounded-full bg-[#5C45FD]/10 flex items-center justify-center border border-adu-border/20 relative z-10">
              <User className="w-5 h-5 text-[#8271FF]" />
            </div>
          </div>
          <h3 className="text-adu-text font-medium text-lg mb-2">Select a Client</h3>
          <p className="text-adu-text-muted text-[13px] text-center max-w-[250px] leading-relaxed">
            Please select an existing client, add a new one, or choose Walk-In to continue booking.
          </p>
        </div>
      ) : (
        // ─── SERVICE CATALOG (search + browse) ───────────────
        <div className="flex-1 flex flex-col h-full">
          <div className="p-6 pb-4">
            <h2 className="text-[22px] font-semibold text-adu-text mb-5">Select a service</h2>
            <div className={cn(
              "relative flex items-center w-full h-12 rounded-xl border bg-adu-surface transition-colors",
              searchFocused ? "border-adu-border ring-1 ring-adu-neon" : "border-adu-border hover:border-adu-border"
            )}>
              <Search className="absolute left-3.5 w-5 h-5 text-adu-text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => {
                  // Only close search if query is empty and we have selected services
                  if (!searchQuery && selectedServices.length > 0) {
                    setTimeout(() => setSearchFocused(false), 150)
                  }
                }}
                placeholder="Search by service name"
                className="w-full h-full pl-11 pr-4 bg-transparent outline-none text-[14px] text-adu-text placeholder:text-adu-text/30"
                autoFocus={selectedServices.length > 0}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 pb-6 hide-scrollbar">
            {Object.entries(groupedServices).map(([category, svcs]) => (
              <div key={category} className="mb-8 last:mb-0">
                {/* Category Header — Fresha style: name + count badge */}
                <h3 className="text-[15px] font-semibold text-adu-text mb-4 flex items-center gap-2">
                  {category}
                  <span className="min-w-[22px] h-[22px] rounded-full bg-adu-surface0 flex items-center justify-center text-[11px] font-semibold text-adu-text-secondary px-1.5">
                    {svcs.length}
                  </span>
                </h3>
                
                <div className="flex flex-col">
                  {svcs.map(svc => (
                    <button
                      key={svc.id}
                      onClick={() => {
                        onAddService(svc)
                        setSearchQuery("")
                        setSearchFocused(false)
                      }}
                      className={cn(
                        "flex items-center justify-between py-4 pl-4 pr-3 text-left transition-colors hover:bg-adu-surface-hover rounded-r-[8px] border-l-[3px]",
                        SERVICE_BORDER_COLOR
                      )}
                    >
                      <div>
                        <h4 className="text-[15px] font-medium text-adu-text">{svc.name}</h4>
                        <p className="text-[13px] text-adu-text-secondary mt-0.5">
                          {formatDuration(svc.durationMinutes)}
                        </p>
                      </div>
                      <CurrencyDisplay amount={svc.price} className="text-[15px] font-medium text-adu-text" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Edit Service Modal */}
      <EditServiceModal 
        open={!!editingService}
        onOpenChange={(open) => !open && setEditingService(null)}
        service={editingService}
        staffMembers={staffMembers}
        onSave={(id, updates) => {
          if (onUpdateService) {
            onUpdateService(id, updates)
          }
        }}
      />
    </div>
  )
}
