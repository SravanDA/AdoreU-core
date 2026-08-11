"use client"

import { useState, useEffect } from "react"
import { Sparkles, Activity, Clock, Zap, Percent, ShieldCheck, Calculator } from "lucide-react"
import { calculateYieldPriceAction, toggleYieldEngineAction } from "../actions/yield-engine.actions"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function YieldDashboard({ initialEnabled }: { initialEnabled: boolean }) {
  const [enabled, setEnabled] = useState(initialEnabled)
  const [basePrice, setBasePrice] = useState(2500)
  
  // Simulator state
  const [selectedDay, setSelectedDay] = useState(6) // default Saturday
  const [selectedHour, setSelectedHour] = useState(11) // default 11am
  
  const [simulation, setSimulation] = useState<{
    originalPrice: number,
    finalPrice: number,
    tier: string,
    modifierName: string,
    isActive: boolean
  } | null>(null)
  
  const [loading, setLoading] = useState(false)

  // Auto-run simulation when inputs change
  useEffect(() => {
    async function runSim() {
      setLoading(true)
      
      const now = new Date()
      const diff = (selectedDay - now.getUTCDay() + 7) % 7
      const targetDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + diff, selectedHour, 0, 0))
      
      const res = await calculateYieldPriceAction(basePrice, targetDate.toISOString())
      if (res.success && res.data) {
        setSimulation(res.data)
      }
      
      setLoading(false)
    }
    
    runSim()
  }, [basePrice, selectedDay, selectedHour, enabled])

  async function handleToggle() {
    const newState = !enabled
    setEnabled(newState)
    await toggleYieldEngineAction(newState)
  }

  const days = [
    { label: "Sun", value: 0 },
    { label: "Mon", value: 1 },
    { label: "Tue", value: 2 },
    { label: "Wed", value: 3 },
    { label: "Thu", value: 4 },
    { label: "Fri", value: 5 },
    { label: "Sat", value: 6 },
  ]
  
  const hours = Array.from({ length: 11 }, (_, i) => i + 9) // 9am to 7pm (19)

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-adu-background border-b border-adu-border pb-6">
        <div>
          <h1 className="text-lg tracking-tight font-medium text-adu-text mb-1 flex items-center gap-2">
            The Yield Engine
            <span className={cn("text-[10px] uppercase font-medium tracking-tight px-2 py-0.5 rounded-sm", enabled ? "bg-adu-text text-adu-background" : "bg-adu-surface0 text-adu-text-secondary")}>
              {enabled ? "Active" : "Paused"}
            </span>
          </h1>
          <p className="text-adu-text-secondary text-sm max-w-lg">
            Airline-style dynamic pricing. Automatically apply premium pricing during high-demand hours, and smart-saver discounts to fill empty chairs during slow hours.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Switch checked={enabled} onCheckedChange={handleToggle} />
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
        
        {/* Left Column: Intelligence Rules */}
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="text-lg font-medium text-adu-text mb-4">Active Pricing Rules</h2>
            <div className="flex flex-col gap-0 border border-adu-border rounded-[8px] overflow-hidden">
              
              {/* Peak Demand */}
              <div className="flex items-start gap-4 p-5 bg-adu-background border-b border-adu-border">
                <div className="pt-0.5">
                  <span className="text-xs font-medium text-adu-critical bg-adu-critical/10 px-2 py-1 rounded-sm border border-adu-critical">+15%</span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-adu-text mb-1">Peak Demand</h3>
                  <p className="text-sm text-adu-text-secondary leading-relaxed">
                    Saturdays & Sundays (10:00 AM - 4:00 PM). Applies "Premium Time" pricing when salon capacity exceeds 85%.
                  </p>
                </div>
              </div>
              
              {/* Smart Saver */}
              <div className="flex items-start gap-4 p-5 bg-adu-background border-b border-adu-border">
                <div className="pt-0.5">
                  <span className="text-xs font-medium text-adu-accent bg-adu-accent/10 px-2 py-1 rounded-sm border border-adu-accent">-15%</span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-adu-text mb-1">Smart Saver</h3>
                  <p className="text-sm text-adu-text-secondary leading-relaxed">
                    Tuesdays & Wednesdays (1:00 PM - 4:00 PM). Applies "Smart Price" tags to historically quiet hours to stimulate bookings.
                  </p>
                </div>
              </div>
              
              {/* Standard */}
              <div className="flex items-start gap-4 p-5 bg-adu-background">
                <div className="pt-0.5">
                  <span className="text-xs font-medium text-adu-text-secondary bg-adu-surface-hover px-2 py-1 rounded-sm border border-adu-border">0%</span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-adu-text mb-1">Standard Rate</h3>
                  <p className="text-sm text-adu-text-secondary leading-relaxed">
                    All other operational hours default to standard service prices. No badges or modifiers are shown.
                  </p>
                </div>
              </div>
              
            </div>
          </div>
        </div>
        
        {/* Right Column: Live Simulator */}
        <div className="flex flex-col gap-6">
          <h2 className="text-lg font-medium text-adu-text mb-0">Pricing Simulator</h2>
          
          <div className="bg-adu-background border border-adu-border rounded-[8px] p-5 flex flex-col relative">
            {!enabled && (
              <div className="absolute inset-0 bg-adu-background/80 rounded-[8px] flex items-center justify-center z-10">
                <span className="text-adu-text-secondary text-sm font-medium px-4 py-2 bg-adu-surface rounded-full border border-adu-border">
                  Engine is paused
                </span>
              </div>
            )}
            
            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-adu-text-secondary uppercase tracking-tight">Day</label>
                  <Select value={selectedDay.toString()} onValueChange={(val) => { if (val) setSelectedDay(parseInt(val, 10)) }}>
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {days.map(d => (
                        <SelectItem key={d.value} value={d.value.toString()}>{d.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-adu-text-secondary uppercase tracking-tight">Hour</label>
                  <Select value={selectedHour.toString()} onValueChange={(val) => { if (val) setSelectedHour(parseInt(val, 10)) }}>
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {hours.map(h => (
                        <SelectItem key={h} value={h.toString()}>{h > 12 ? `${h-8}:00 PM` : `${h}:00 AM`}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-adu-text-secondary uppercase tracking-tight">Base Price (₹)</label>
                <input 
                  type="number" 
                  value={basePrice} 
                  onChange={(e) => setBasePrice(Number(e.target.value) || 0)}
                  className="w-full bg-transparent border border-adu-border text-adu-text text-sm rounded-[6px] px-3 h-9 focus:outline-none focus:border-adu-text/20 transition-colors"
                />
              </div>
            </div>

            <div className="border-t border-adu-border pt-5">
              <label className="text-[11px] font-medium text-adu-text-secondary uppercase tracking-tight mb-3 block">
                Client View
              </label>
              
              <div className="flex flex-col items-center justify-center p-0">
                {loading ? (
                  <div className="h-[72px] flex items-center justify-center">
                    <div className="w-4 h-4 border border-adu-border border-t-adu-text rounded-full animate-spin" />
                  </div>
                ) : simulation ? (
                  <div className="w-full border border-adu-border rounded-[8px] bg-adu-surface p-4 flex flex-col hover:border-adu-border transition-colors cursor-pointer group shadow-subtle">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-[15px] font-medium text-adu-text">Haircut & Styling</div>
                      <div className="flex flex-col items-end">
                        {simulation.tier !== 'STANDARD' && (
                          <span className="text-[12px] text-adu-text-muted line-through">₹{simulation.originalPrice.toLocaleString()}</span>
                        )}
                        <span className="text-[15px] font-medium text-adu-text">₹{simulation.finalPrice.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center mt-auto">
                      <div className="text-[13px] text-adu-text-muted font-medium">45 min</div>
                      {simulation.tier === 'PEAK' && (
                        <span className="text-[10px] font-medium text-adu-critical bg-adu-critical/10 px-1.5 py-0.5 rounded-sm border border-adu-critical flex items-center gap-1">
                          <Zap className="w-3 h-3" /> Premium Time
                        </span>
                      )}
                      {simulation.tier === 'SAVER' && (
                        <span className="text-[10px] font-medium text-adu-accent bg-adu-accent/10 px-1.5 py-0.5 rounded-sm border border-adu-accent flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Smart Price
                        </span>
                      )}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            
          </div>
        </div>

      </div>
    </div>
  )
}
