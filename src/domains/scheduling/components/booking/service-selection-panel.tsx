"use client"

import { useState } from "react"
import { Search, Plus, X, ChevronDown, Check, AlertCircle, MoreHorizontal, Pencil, Trash2, User } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { motion, AnimatePresence } from "framer-motion"
import type { ClientData } from "./client-selection-panel"
import { Button } from "@/components/ui/button"

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } }
}

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 400, damping: 30 } }
} as const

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

  const isSummaryView = selectedServices.length > 0 && !searchFocused && !searchQuery

  const grandTotal = selectedServices.reduce((sum, s) => sum + s.price, 0)

  // Header format: "Sat 4 Jul"
  const formattedDate = format(baseStartTime, "EEE d MMM")
  // Time format: "4:30pm"
  const formattedTime = format(baseStartTime, "h:mma").toLowerCase()

  return (
    <div className="w-[400px] h-full flex flex-col bg-transparent border-l border-white/5 relative shrink-0">
      
      {/* Top Close Button (Floating outside or top right) */}
      <Button 
        onClick={onClose}
        className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/[0.05] flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.1] transition-colors z-50" > <X className="w-5 h-5" />
      </Button>

      {isSummaryView ? (
        // STATE 1: SUMMARY VIEW
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <div className="p-6 pb-4 border-b border-white/5">
            <Button className="flex items-center gap-2 text-h4 hover:opacity-80 transition-opacity"> {formattedDate} <ChevronDown className="w-5 h-5 text-white/60" />
            </Button>
            <p className="text-body2 text-white/60 mt-1">
              {formattedTime} • Doesn't repeat
            </p>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6 hide-scrollbar">
            <h3 className="text-subtitle1 text-white mb-4">Services</h3>
            
            <motion.div variants={containerVariants} initial="hidden" animate="show" className="flex flex-col gap-3">
              <AnimatePresence>
              {selectedServices.map(svc => (
                <motion.div variants={itemVariants} exit={{ opacity: 0, scale: 0.95 }} layout key={svc.id} className="flex flex-col p-4 rounded-[12px] bg-white/[0.03] border-l-[3px] border-[#50C2C9] relative group">
                  <div className="flex items-start justify-between">
                    <div className="pr-2">
                      <h4 className="text-subtitle2 text-white">{svc.serviceName}</h4>
                      <p className="text-caption1 text-white/60 mt-1">
                        {format(svc.startTime, "h:mma").toLowerCase()} • {svc.durationMinutes >= 60 ? `${Math.floor(svc.durationMinutes / 60)}h ${svc.durationMinutes % 60 ? svc.durationMinutes % 60 + 'min' : ''}` : `${svc.durationMinutes}min`} • {svc.staffName}
                      </p>
                    </div>
                    
                    {/* Price & Actions container */}
                    <div className="relative flex items-center justify-end min-w-[76px] h-8 shrink-0">
                      {/* Price (visible by default, hidden on hover) */}
                      <div className="absolute right-0 flex items-center transition-opacity duration-200 opacity-100 group-hover:opacity-0 group-hover:pointer-events-none">
                        <CurrencyDisplay amount={svc.price} className="text-subtitle2 text-white" />
                      </div>
                      
                      {/* Actions (hidden by default, visible on hover) */}
                      <div className="absolute right-0 flex items-center gap-1 transition-opacity duration-200 opacity-0 group-hover:opacity-100">
                        <Button 
                          type="button"
                          className="w-8 h-8 flex items-center justify-center rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors" title="Edit Service" > <Pencil className="w-4 h-4" />
                        </Button>
                        <Button 
                          type="button"
                          onClick={() => onRemoveService(svc.id)}
                          className="w-8 h-8 flex items-center justify-center rounded-full text-white/50 hover:text-[#E5484D] hover:bg-[#E5484D]/10 transition-colors"
                          title="Remove Service"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Warning Example */}
                  <div className="mt-3 inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#3D2514] text-[#E58941] text-caption1 border border-[#E58941]/20 w-fit">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Team member is not available
                  </div>
                </motion.div>
              ))}
              </AnimatePresence>
            </motion.div>

            <Button 
              onClick={() => setSearchFocused(true)}
              className="mt-6 flex items-center justify-center gap-2 h-10 px-4 rounded-full border border-white/20 text-white font-button2 hover:bg-white/[0.05] transition-colors w-fit"
            >
              <Plus className="w-4 h-4" />
              Add service
            </Button>
          </div>

          {/* Fixed Footer */}
          <div className="p-6 border-t border-white/10 bg-[#0a0a0a]/80 backdrop-blur-2xl">
            <div className="flex justify-between items-center mb-1">
              <span className="text-caption2 uppercase tracking-widest text-white/50">Luxury Fee</span>
              <span className="text-caption2 text-white/50">₹0.00</span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-caption2 uppercase tracking-widest text-white/50">Total</span>
              <CurrencyDisplay amount={grandTotal} className="text-caption2 text-white/50" />
            </div>
            <div className="flex justify-between items-center mb-6 cursor-pointer group">
              <span className="text-body uppercase tracking-widest text-white/80 flex items-center gap-2 group-hover:text-white transition-colors">
                To pay <ChevronDown className="w-4 h-4 rotate-[-90deg] text-white/40" />
              </span>
              <CurrencyDisplay amount={grandTotal} className="text-2xl font-light text-white" />
            </div>

            <div className="flex items-center gap-3">
              <Button className="w-14 h-14 shrink-0 rounded-full border border-white/10 bg-white/[0.02] flex items-center justify-center text-white/70 hover:text-white hover:bg-white/[0.08] transition-all"> <MoreHorizontal className="w-5 h-5" />
              </Button>
              <Button 
                onClick={onCheckout}
                disabled={!selectedCustomer}
                className="flex-1 h-14 rounded-full border border-white/10 bg-white/[0.02] flex items-center justify-center text-caption2 uppercase tracking-widest font-semibold text-white/80 hover:text-white hover:bg-white/[0.08] transition-all disabled:opacity-50 disabled:cursor-not-allowed" > Checkout </Button> <Button onClick={onSave} disabled={!selectedCustomer} className="flex-1 h-14 rounded-full bg-white flex items-center justify-center text-caption2 uppercase tracking-widest font-bold hover:bg-gray-200 transition-all active:scale-95 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed" > Save </Button> </div> </div> </div> ) : !selectedCustomer ? ( /* STATE 3: REQUIRE CUSTOMER SELECTION */ 
        <div className="flex-1 flex flex-col items-center justify-center h-full px-8"> 
          <div className="w-[88px] h-[88px] rounded-full bg-white/[0.02] flex items-center justify-center mb-6 border border-white/10 shadow-lg relative">
            <div className="absolute inset-0 rounded-full bg-[#5C45FD]/5 blur-xl"></div>
            <div className="w-12 h-12 rounded-full bg-[#5C45FD]/10 flex items-center justify-center border border-[#5C45FD]/20 relative z-10">
              <User className="w-5 h-5 text-[#8271FF]" />
            </div>
          </div>
          <h3 className="text-white font-medium text-lg mb-2">Select a Client</h3>
          <p className="text-white/40 text-caption text-center max-w-[250px] leading-relaxed">
            Please select an existing client, add a new one, or choose Walk-In to continue booking.
          </p>
        </div>
      ) : (
        // STATE 2: SERVICE SEARCH
        <div className="flex-1 flex flex-col h-full">
          <div className="p-6 pb-4">
            <h2 className="text-h6 text-white mb-6">Select a service</h2>
            <div className={cn(
              "relative flex items-center w-full h-12 rounded-[12px] border border-white/10 bg-white/[0.03] transition-colors",
              searchFocused ? "border-[#5C45FD] ring-1 ring-[#5C45FD]" : "hover:border-white/20"
            )}>
              <Search className="absolute left-3.5 w-5 h-5 text-white/40" />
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
                className="w-full h-full pl-11 pr-4 bg-transparent outline-none text-body1 text-white placeholder:text-white/30"
                autoFocus={selectedServices.length > 0}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 pb-6 hide-scrollbar">
            {Object.entries(groupedServices).map(([category, svcs]) => (
              <div key={category} className="mb-8 last:mb-0">
                <h3 className="text-subtitle1 text-white mb-4 flex items-center gap-2">
                  {category} 
                  <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-micro font-semibold">
                    {svcs.length}
                  </span>
                </h3>
                
                <motion.div variants={containerVariants} initial="hidden" animate="show" className="flex flex-col gap-2">
                  {svcs.map(svc => (
                    <motion.button
                      variants={itemVariants}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      key={svc.id}
                      onClick={() => {
                        onAddService(svc)
                        setSearchQuery("")
                        setSearchFocused(false)
                      }}
                      className="flex items-center justify-between p-4 rounded-[12px] hover:bg-white/[0.03] border-l-[3px] border-[#50C2C9] text-left transition-colors"
                    >
                      <div>
                        <h4 className="text-subtitle2 text-white">{svc.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-caption2 text-white/50">
                            {svc.durationMinutes >= 60 ? `${Math.floor(svc.durationMinutes / 60)}h ${svc.durationMinutes % 60 ? svc.durationMinutes % 60 + 'min' : ''}` : `${svc.durationMinutes}min`}
                          </p>
                          {svc.extraTimeMinutes && svc.extraTimeMinutes > 0 && (
                            <span className="text-micro px-1.5 py-0.5 rounded-sm bg-white/10 text-white/70">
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
                      <CurrencyDisplay amount={svc.price} className="text-subtitle2 text-white" />
                    </motion.button>
                  ))}
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
