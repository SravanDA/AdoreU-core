"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Sparkles, TrendingUp, Activity, Layers } from "lucide-react"
import { getPremiumFeaturesAction, toggleSmartCartAction, toggleContinuityAction, toggleLiveFloorIntelligenceAction, toggleRevenuePulseAction } from "../actions/premium.actions"

export function PremiumAddonsSettings() {
  const [loading, setLoading] = useState(true)
  const [togglingSmartCart, setTogglingSmartCart] = useState(false)
  const [togglingContinuity, setTogglingContinuity] = useState(false)
  const [smartCartEnabled, setSmartCartEnabled] = useState(false)
  const [continuityEnabled, setContinuityEnabled] = useState(false)
  const [liveFloorEnabled, setLiveFloorEnabled] = useState(false)
  const [togglingLiveFloor, setTogglingLiveFloor] = useState(false)
  const [revenuePulseEnabled, setRevenuePulseEnabled] = useState(false)
  const [togglingRevenuePulse, setTogglingRevenuePulse] = useState(false)

  useEffect(() => {
    loadFeatures()
  }, [])

  const loadFeatures = async () => {
    setLoading(true)
    const res = await getPremiumFeaturesAction()
    if (res.success && res.data) {
      setSmartCartEnabled(res.data.smartCartEnabled)
      setContinuityEnabled(res.data.advancedDraftEnabled)
      setLiveFloorEnabled(res.data.liveFloorIntelligenceEnabled || false)
      setRevenuePulseEnabled(res.data.revenuePulseEnabled || false)
    }
    setLoading(false)
  }

  const handleToggleSmartCart = async () => {
    setTogglingSmartCart(true)
    const res = await toggleSmartCartAction(!smartCartEnabled)
    if (res.success) {
      setSmartCartEnabled(!smartCartEnabled)
    }
    setTogglingSmartCart(false)
  }

  const handleToggleContinuity = async () => {
    setTogglingContinuity(true)
    const res = await toggleContinuityAction(!continuityEnabled)
    if (res.success) {
      setContinuityEnabled(!continuityEnabled)
    }
    setTogglingContinuity(false)
  }

  const handleToggleLiveFloor = async () => {
    setTogglingLiveFloor(true)
    const res = await toggleLiveFloorIntelligenceAction(!liveFloorEnabled)
    if (res.success) {
      setLiveFloorEnabled(!liveFloorEnabled)
    }
    setTogglingLiveFloor(false)
  }

  const handleToggleRevenuePulse = async () => {
    setTogglingRevenuePulse(true)
    const res = await toggleRevenuePulseAction(!revenuePulseEnabled)
    if (res.success) {
      setRevenuePulseEnabled(!revenuePulseEnabled)
    }
    setTogglingRevenuePulse(false)
  }

  if (loading) {
    return <div className="text-muted-foreground text-sm">Loading Add-On Modules...</div>
  }

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h2 className="text-lg font-medium tracking-tight text-foreground">Operational Add-Ons</h2>
        <p className="text-muted-foreground text-sm mt-1">Configure advanced floor intelligence and operational modules.</p>
      </div>

      <div className="space-y-10">
        {/* Intelligence Section */}
        <div>
          <h3 className="text-[11px] font-mono font-medium text-muted-foreground uppercase tracking-wider mb-4">FLOOR & COMMERCE</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* AdoreU Smart Cart */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleToggleSmartCart}
              className={`relative rounded-lg border transition-colors p-5 flex flex-col cursor-pointer ${
                smartCartEnabled 
                ? "border-border bg-card" 
                : "border-border/50 bg-card/40 hover:bg-card hover:border-border"
              } ${togglingSmartCart ? "opacity-50 pointer-events-none" : ""}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-md bg-muted/80 border border-border/60 flex items-center justify-center shrink-0 text-foreground">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-medium text-foreground">Smart Cart</h3>
                
                <div className="ml-auto flex items-center gap-2">
                  {smartCartEnabled ? (
                    <span className="text-[10px] font-mono font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Enabled</span>
                  ) : (
                    <span className="text-xs font-medium text-muted-foreground">$49/mo</span>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                POS assistant analyzing client history to recommend relevant retail and service add-ons at checkout.
              </p>
            </motion.div>

            {/* Revenue Pulse */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              onClick={handleToggleRevenuePulse}
              className={`relative rounded-lg border transition-colors p-5 flex flex-col cursor-pointer ${
                revenuePulseEnabled 
                ? "border-border bg-card" 
                : "border-border/50 bg-card/40 hover:bg-card hover:border-border"
              } ${togglingRevenuePulse ? "opacity-50 pointer-events-none" : ""}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-md bg-muted/80 border border-border/60 flex items-center justify-center shrink-0 text-foreground">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-medium text-foreground">Revenue Pulse</h3>
                
                <div className="ml-auto flex items-center gap-2">
                  {revenuePulseEnabled ? (
                    <span className="text-[10px] font-mono font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Enabled</span>
                  ) : (
                    <span className="text-xs font-medium text-muted-foreground">$39/mo</span>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Gap analysis, chair utilization heatmaps, and dead-zone rebooking triggers directly on the calendar.
              </p>
            </motion.div>
          </div>
        </div>

        {/* Workflow Section */}
        <div>
          <h3 className="text-[11px] font-mono font-medium text-muted-foreground uppercase tracking-wider mb-4">WORKFLOW RESILIENCE</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* AdoreU Continuity */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              onClick={handleToggleContinuity}
              className={`relative rounded-lg border transition-colors p-5 flex flex-col cursor-pointer ${
                continuityEnabled 
                ? "border-border bg-card" 
                : "border-border/50 bg-card/40 hover:bg-card hover:border-border"
              } ${togglingContinuity ? "opacity-50 pointer-events-none" : ""}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-md bg-muted/80 border border-border/60 flex items-center justify-center shrink-0 text-foreground">
                  <Layers className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-medium text-foreground">Draft Continuity</h3>
                
                <div className="ml-auto flex items-center gap-2">
                  {continuityEnabled ? (
                    <span className="text-[10px] font-mono font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Enabled</span>
                  ) : (
                    <span className="text-xs font-medium text-muted-foreground">$19/mo</span>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Background draft engine preserving in-flight bookings and cart states when navigating across screens.
              </p>
            </motion.div>

            {/* Live Floor Intelligence */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              onClick={handleToggleLiveFloor}
              className={`relative rounded-lg border transition-colors p-5 flex flex-col cursor-pointer ${
                liveFloorEnabled 
                ? "border-border bg-card" 
                : "border-border/50 bg-card/40 hover:bg-card hover:border-border"
              } ${togglingLiveFloor ? "opacity-50 pointer-events-none" : ""}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-md bg-muted/80 border border-border/60 flex items-center justify-center shrink-0 text-foreground">
                  <Activity className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-medium text-foreground">Live Floor Status</h3>
                
                <div className="ml-auto flex items-center gap-2">
                  {liveFloorEnabled ? (
                    <span className="text-[10px] font-mono font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Enabled</span>
                  ) : (
                    <span className="text-xs font-medium text-muted-foreground">$29/mo</span>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Automated status transitions, live chair timers, and real-time floor occupancy indicators.
              </p>
            </motion.div>
          </div>
        </div>

      </div>
    </div>
  )
}
