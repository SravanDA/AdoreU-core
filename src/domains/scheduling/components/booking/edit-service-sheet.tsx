"use client"


import { ArrowLeft, Trash2, Heart, Plus } from "lucide-react"
import { SelectedService } from "./service-selection-panel"
import { format } from "date-fns"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useAnimationMount } from "@/lib/hooks/use-animation-mount"
import { Loader2 } from "lucide-react"

function formatDuration(minutes: number): string {
  if (minutes >= 60) {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return m ? `${h}h ${m}min` : `${h}h`
  }
  return `${minutes}min`
}

interface EditServiceSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  service: SelectedService | null
  resources: any[]
  onRemove?: (id: string) => void
  onUpdate?: (id: string, updates: Partial<SelectedService>) => void
}

export function EditServiceSheet({
  open,
  onOpenChange,
  service,
  resources,
  onRemove,
  onUpdate
}: EditServiceSheetProps) {
  const isAnimationReady = useAnimationMount(open, 200)

  if (!service) return null

  const handleApply = () => {
    // In the future: handle discount/extra time logic and commit changes.
    onOpenChange(false)
  }

  const handleRemove = () => {
    onRemove?.(service.id)
    onOpenChange(false)
  }

  const resource = resources.find(r => r.id === service.resourceId)
  const resourceInitials = resource?.name?.substring(0, 2).toUpperCase() || "UN"

  return (
    <div className="flex flex-col w-full h-full bg-adu-background absolute inset-0 z-10 animate-in slide-in-from-right-8 fade-in duration-200">
      
      {/* Header */}
      <div className="px-6 py-6 pb-4 space-y-4 text-left flex flex-col">
        <button 
          onClick={() => onOpenChange(false)}
          className="flex items-center justify-center gap-2 h-9 px-4 w-fit text-[13px] font-medium transition-colors hover:bg-adu-surface rounded-full border border-adu-border/50 text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <h2 className="text-[22px] font-semibold text-white tracking-tight">
          Edit service
        </h2>
      </div>

      {!isAnimationReady ? (
        <div className="flex-1 flex flex-col items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-adu-text-secondary" />
        </div>
      ) : (
        <>
          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto px-6 py-2 pb-24 space-y-6 hide-scrollbar">
            
            {/* Service Banner */}
            <div className="w-full flex items-center justify-between p-4 rounded-[12px] bg-adu-surface border border-adu-border/50 relative overflow-hidden group cursor-pointer hover:border-adu-border transition-colors">
              <span className="text-[15px] font-medium text-white pl-2">{service.serviceName}, {formatDuration(service.durationMinutes)}</span>
              <svg className="w-4 h-4 text-adu-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
            </div>

            {/* Form Fields */}
            <div className="space-y-6">
              {/* Resource */}
              <div className="space-y-3">
                <Label className="text-[14px] font-medium text-white">Resource</Label>
                <div className="flex gap-3">
                  <Select value={service.resourceId || undefined} onValueChange={(val) => {
                    const r = resources.find(res => res.id === val)
                    if (r) onUpdate?.(service.id, { resourceId: r.id, resourceName: r.name })
                  }}>
                    <SelectTrigger className="flex-1 h-12 bg-[#1A1A1A] border-adu-border/30 hover:border-adu-border/60 transition-colors rounded-[10px] pl-3 pr-4">
                      <div className="flex items-center gap-3 w-full overflow-hidden">
                        <Avatar className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center shrink-0">
                          <span className="text-[11px] font-medium text-white">{resourceInitials}</span>
                        </Avatar>
                        <span className="text-[15px] text-white truncate">{service.resourceName || "Select Resource"}</span>
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      {resources.map(r => (
                        <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <button className="w-12 h-12 shrink-0 rounded-[10px] bg-[#1A1A1A] border border-adu-border/30 hover:border-adu-border/60 flex items-center justify-center text-adu-text hover:bg-adu-surface transition-colors">
                    <Heart className="w-5 h-5 text-white/70" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Service price */}
                <div className="space-y-3">
                  <Label className="text-[14px] font-medium text-white">Service price</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[15px] text-adu-text-muted">INR</span>
                    <Input 
                      type="number" 
                      value={service.price}
                      onChange={(e) => onUpdate?.(service.id, { price: parseFloat(e.target.value) || 0 })}
                      className="h-12 bg-[#1A1A1A] border-adu-border/30 hover:border-adu-border/60 transition-colors rounded-[10px] pl-12 text-[15px] text-white" 
                    />
                  </div>
                </div>

                {/* Discount (Stub) */}
                <div className="space-y-3 opacity-50 cursor-not-allowed">
                  <Label className="text-[14px] font-medium text-white">Discount</Label>
                  <Select disabled value="no-discount">
                    <SelectTrigger className="h-12 bg-[#1A1A1A] border-adu-border/30 rounded-[10px]">
                      <SelectValue placeholder="No discount" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no-discount">No discount</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Start time */}
                <div className="space-y-3">
                  <Label className="text-[14px] font-medium text-white">Start time</Label>
                  <Select value="5:45am">
                    <SelectTrigger className="h-12 bg-[#1A1A1A] border-adu-border/30 rounded-[10px]">
                      <SelectValue placeholder={format(service.startTime, "h:mma").toLowerCase()} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5:45am">{format(service.startTime, "h:mma").toLowerCase()}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Duration */}
                <div className="space-y-3">
                  <Label className="text-[14px] font-medium text-white">Duration</Label>
                  <Select value="1h15m">
                    <SelectTrigger className="h-12 bg-[#1A1A1A] border-adu-border/30 rounded-[10px]">
                      <SelectValue placeholder={formatDuration(service.durationMinutes)} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1h15m">{formatDuration(service.durationMinutes)}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Extra time button */}
              <button className="flex items-center justify-center gap-2 h-10 px-4 rounded-full border border-adu-border/50 text-[14px] font-medium text-white hover:bg-adu-surface transition-colors mt-2">
                <Plus className="w-4 h-4" /> Add extra time
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 pt-5 border-t border-adu-border/30 bg-[#0a0a0a] pb-8 flex flex-col mt-auto">
            <div className="flex items-center justify-between mb-5">
              <span className="text-[16px] font-medium text-white">Total</span>
              <div className="flex items-center gap-2">
                <span className="text-[15px] text-adu-text-secondary">{formatDuration(service.durationMinutes)}</span>
                <CurrencyDisplay amount={service.price} className="text-[16px] font-semibold text-white tabular-nums" />
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button 
                onClick={handleRemove}
                className="w-12 h-12 shrink-0 flex items-center justify-center rounded-full border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
              <button 
                onClick={handleApply}
                className="flex-1 h-12 flex items-center justify-center rounded-full bg-white text-black text-[15px] font-medium hover:bg-white/90 transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
