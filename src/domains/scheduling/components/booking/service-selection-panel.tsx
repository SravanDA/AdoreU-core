"use client"

import { useState } from "react"
import { Search, Plus, X, ChevronDown, Check, AlertCircle, MoreHorizontal, Pencil, Trash2, User } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import type { ClientData } from "./client-selection-panel"
import { Button } from "@/components/ui/button"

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
}

export interface SelectedService {
  id: string 
  serviceId: string
  serviceName: string
  staffId: string
  staffName: string
  durationMinutes: number
  price: number
  startTime: Date 
}

interface ServiceSelectionPanelProps {
  services: ServiceData[]
  selectedServices: SelectedService[]
  selectedCustomer: ClientData | null
  baseStartTime: Date
  onAddService: (service: ServiceData) => void
  onRemoveService: (id: string) => void
  onClose: () => void
  onSave: () => void
  onCheckout: () => void
}

export function ServiceSelectionPanel({
  services,
  selectedServices,
  selectedCustomer,
  baseStartTime,
  onAddService,
  onRemoveService,
  onClose,
  onSave,
  onCheckout
}: ServiceSelectionPanelProps) {
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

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

  const getCategoryColor = (category: string) => {
    const borders = [
      "border-pink-500",
      "border-purple-500", 
      "border-amber-500", 
      "border-emerald-500", 
      "border-blue-500",
      "border-rose-500",
      "border-cyan-500"
    ];
    const bgs = [
      "bg-pink-500",
      "bg-purple-500", 
      "bg-amber-500", 
      "bg-emerald-500", 
      "bg-blue-500",
      "bg-rose-500",
      "bg-cyan-500"
    ];
    let hash = 0;
    for (let i = 0; i < category.length; i++) {
      hash = category.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % borders.length;
    return { border: borders[index], bg: bgs[index] };
  };

  const isSummaryView = selectedServices.length > 0 && !searchFocused && !searchQuery

  const grandTotal = selectedServices.reduce((sum, s) => sum + s.price, 0)

  // Header format: "Sat 4 Jul"
  const formattedDate = format(baseStartTime, "EEE d MMM")
  // Time format: "4:30pm"
  const formattedTime = format(baseStartTime, "h:mma").toLowerCase()

  return (
    <div className="w-[400px] h-full flex flex-col bg-transparent border-l border-adu-border relative shrink-0">
      
      {/* Top Close Button (Floating outside or top right) */}
      <Button 
        onClick={onClose}
        className="absolute top-6 right-6 w-10 bg-adu-surface-hover flex items-center justify-center text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover transition-colors z-50" > <X className="w-5 h-5" />
      </Button>

      {isSummaryView ? (
        // STATE 1: SUMMARY VIEW
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <div className="p-6 pb-4 border-b border-adu-border">
            <h2 className="text-[28px] font-semibold text-adu-text tracking-tight flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity w-fit">
              {formattedDate} <ChevronDown className="w-5 h-5 text-adu-text" />
            </h2>
            <p className="text-adu-text text-body mt-1">
              {formattedTime} • Doesn't repeat
            </p>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6 hide-scrollbar">
            <h3 className="text-subtitle1 text-adu-text mb-4">Services</h3>
            
            <div className="flex flex-col gap-3">
              {selectedServices.map(svc => (
                <div key={svc.id} className="flex flex-col py-3 px-4 bg-transparent hover:bg-adu-surface-hover transition-colors rounded-[8px] border-l-[3px] border-adu-border relative group animate-in slide-in-from-bottom-2 duration-300">
                  <div className="flex items-start justify-between">
                    <div className="pr-2">
                      <h4 className="text-subtitle2 text-adu-text">{svc.serviceName}</h4>
                      <p className="text-caption1 text-adu-text-secondary mt-1">
                        {format(svc.startTime, "h:mma").toLowerCase()} • {svc.durationMinutes >= 60 ? `${Math.floor(svc.durationMinutes / 60)}h ${svc.durationMinutes % 60 ? svc.durationMinutes % 60 + 'min' : ''}` : `${svc.durationMinutes}min`} • {svc.staffName}
                      </p>
                    </div>
                    
                    {/* Price & Actions container */}
                    <div className="relative flex items-center justify-end min-w-[76px] h-8 shrink-0">
                      {/* Price (visible by default, hidden on hover) */}
                      <div className="absolute right-0 flex items-center transition-opacity duration-200 opacity-100 group-hover:opacity-0 group-hover:pointer-events-none">
                        <CurrencyDisplay amount={svc.price} className="text-subtitle2 text-adu-text" />
                      </div>
                      
                      {/* Actions (hidden by default, visible on hover) */}
                      <div className="absolute right-0 flex items-center gap-1 transition-opacity duration-200 opacity-0 group-hover:opacity-100">
                        <Button 
                          type="button"
                          variant="ghost"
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
                  
                  {/* Warning Example */}
                  <div className="mt-3 inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#3D2514] text-[#E58941] text-caption1 border border-adu-border/20 w-fit">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Team member is not available
                  </div>
                </div>
              ))}
            </div>

            <Button 
              variant="ghost"
              onClick={() => setSearchFocused(true)}
              className="mt-4 flex items-center justify-center gap-2 h-10 px-4 rounded-full border border-adu-border text-adu-text font-button2 hover:bg-adu-surface-hover transition-colors w-fit"
            >
              <Plus className="w-4 h-4" />
              Add service
            </Button>
          </div>

          {/* Fixed Footer */}
          <div className="p-6 border-t border-adu-border bg-[#0a0a0a]/80 backdrop-blur-2xl">
            <div className="flex justify-between items-center mb-1">
              <span className="text-body text-adu-text-secondary">Luxury Fee</span>
              <span className="text-body text-adu-text-secondary">₹0.00</span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-body text-adu-text-secondary">Total</span>
              <CurrencyDisplay amount={grandTotal} className="text-body text-adu-text-secondary" />
            </div>
            <div className="flex justify-between items-center mb-6 cursor-pointer group">
              <span className="text-body1 font-semibold text-adu-text flex items-center gap-1 group-hover:text-adu-text transition-colors">
                To pay <ChevronDown className="w-4 h-4 rotate-[-90deg] text-adu-text-muted" />
              </span>
              <CurrencyDisplay amount={grandTotal} className="text-body1 font-semibold text-adu-text" />
            </div>

            <div className="flex items-center gap-3">
              <Button variant="outline" className="w-14 shrink-0 flex items-center justify-center transition-all p-0"> <MoreHorizontal className="w-5 h-5" />
              </Button>
              <Button 
                variant="outline"
                onClick={onCheckout}
                disabled={!selectedCustomer}
                className="flex-1 flex items-center justify-center text-caption2 uppercase tracking-widest font-semibold transition-all" > Checkout </Button> <Button onClick={onSave} disabled={!selectedCustomer} className="flex-1 flex items-center justify-center text-caption2 uppercase tracking-widest font-semibold transition-all active:scale-95 shadow-lg" > Save </Button> </div> </div> </div> ) : !selectedCustomer ? ( /* STATE 3: REQUIRE CUSTOMER SELECTION */ 
        <div className="flex-1 flex flex-col items-center justify-center h-full px-8"> 
          <div className="w-[88px] h-[88px] rounded-full bg-adu-surface0 flex items-center justify-center mb-6 border border-adu-border shadow-lg relative">
            <div className="absolute inset-0 rounded-full bg-[#5C45FD]/5 blur-xl"></div>
            <div className="w-12 h-12 rounded-full bg-[#5C45FD]/10 flex items-center justify-center border border-adu-border/20 relative z-10">
              <User className="w-5 h-5 text-[#8271FF]" />
            </div>
          </div>
          <h3 className="text-adu-text font-medium text-lg mb-2">Select a Client</h3>
          <p className="text-adu-text-muted text-caption text-center max-w-[250px] leading-relaxed">
            Please select an existing client, add a new one, or choose Walk-In to continue booking.
          </p>
        </div>
      ) : (
        // STATE 2: SERVICE SEARCH
        <div className="flex-1 flex flex-col h-full">
          <div className="p-6 pb-4">
            <h2 className="text-h6 text-adu-text mb-6">Select a service</h2>
            <div className={cn(
              "relative flex items-center w-full h-12 rounded-[12px] border border-adu-border bg-adu-surface transition-colors",
              searchFocused ? "border-adu-border ring-1 ring-[#006AFE]" : "hover:border-adu-border"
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
                className="w-full h-full pl-11 pr-4 bg-transparent outline-none text-body1 text-adu-text placeholder:text-adu-text/30"
                autoFocus={selectedServices.length > 0}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 pb-6 hide-scrollbar">
            {Object.entries(groupedServices).map(([category, svcs]) => {
              const colors = getCategoryColor(category);
              return (
              <div key={category} className="mb-8 last:mb-0">
                <h3 className="text-subtitle1 text-adu-text mb-4 flex items-center gap-2">
                  <div className={cn("w-2 h-2 rounded-full", colors.bg)} />
                  {category} 
                  <span className="w-5 h-5 rounded-full bg-adu-surface0 flex items-center justify-center text-micro font-semibold">
                    {svcs.length}
                  </span>
                </h3>
                
                <div className="flex flex-col gap-2">
                  {svcs.map(svc => (
                    <button
                      key={svc.id}
                      onClick={() => {
                        onAddService(svc)
                        setSearchQuery("")
                        setSearchFocused(false)
                      }}
                      className={cn(
                        "flex items-center justify-between p-4 rounded-[12px] hover:bg-adu-surface-hover border-l-[3px] text-left transition-colors",
                        colors.border,
                        "border-y border-r border-y-transparent border-r-transparent hover:border-y-adu-border hover:border-r-adu-border"
                      )}
                    >
                      <div>
                        <h4 className="text-subtitle2 text-adu-text">{svc.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-caption2 text-adu-text-secondary">
                            {svc.durationMinutes >= 60 ? `${Math.floor(svc.durationMinutes / 60)}h ${svc.durationMinutes % 60 ? svc.durationMinutes % 60 + 'min' : ''}` : `${svc.durationMinutes}min`}
                          </p>
                          {svc.extraTimeMinutes && svc.extraTimeMinutes > 0 && (
                            <span className="text-micro px-1.5 py-0.5 rounded-sm bg-adu-surface0 text-adu-text-secondary">
                              +{svc.extraTimeMinutes}m {svc.extraTimeType || 'buffer'}
                            </span>
                          )}
                          {svc.consultationRequirement === "required" && (
                            <span className="text-micro px-1.5 py-0.5 rounded-sm bg-blue-500/20 text-blue-400">Consultation</span>
                          )}
                          {svc.requiresPatchTest && (
                            <span className="text-micro px-1.5 py-0.5 rounded-sm bg-orange-500/20 text-orange-400">Patch Test</span>
                          )}
                        </div>
                      </div>
                      <CurrencyDisplay amount={svc.price} className="text-subtitle2 text-adu-text" />
                    </button>
                  ))}
                </div>
              </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
