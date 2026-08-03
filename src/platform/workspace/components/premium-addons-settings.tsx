"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Sparkles, Check, ShoppingCart, Zap, TrendingUp, ShieldCheck, Activity, SaveAll } from "lucide-react"
import { Button } from "@/components/ui/button"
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
    return <div className="text-adu-text-secondary">Loading Add-On Store...</div>
  }

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Premium Add-Ons</h2>
        <p className="text-adu-text-secondary text-[15px] mt-1">Supercharge your workspace with premium features designed to grow your business.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* AdoreU Smart Cart */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`relative rounded-xl border p-6 flex flex-col ${
            smartCartEnabled 
            ? "border-primary bg-primary/5 shadow-sm" 
            : "border-adu-border bg-adu-surface"
          }`}
        >
          {smartCartEnabled && (
            <div className="absolute -top-3 -right-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground shadow-lg">
              <Check className="w-4 h-4" />
            </div>
          )}
          
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            {!smartCartEnabled && (
              <span className="text-xs font-semibold uppercase tracking-wider text-adu-text-secondary bg-adu-surface-hover px-2 py-1 rounded">
                $49 / mo
              </span>
            )}
          </div>
          
          <h3 className="text-lg font-semibold mb-2">AdoreU Smart Cart</h3>
          <p className="text-[14px] text-adu-text-secondary mb-6 flex-1">
            An AI-powered checkout assistant that analyzes client history and current services to recommend highly relevant retail and service upsells right at the POS.
          </p>

          <div className="space-y-2 mb-6 text-[13px] text-adu-text">
            <div className="flex items-center gap-2"><Zap className="w-3.5 h-3.5 text-amber-500" /> Real-time intelligent recommendations</div>
            <div className="flex items-center gap-2"><TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> Increases Average Ticket Value (ATV)</div>
            <div className="flex items-center gap-2"><ShoppingCart className="w-3.5 h-3.5 text-blue-500" /> Seamless 1-click POS integration</div>
          </div>

          <Button 
            className={`w-full ${smartCartEnabled ? "bg-adu-surface-hover text-adu-text hover:bg-adu-surface-active" : "bg-primary text-primary-foreground hover:opacity-90"}`}
            disabled={togglingSmartCart}
            onClick={handleToggleSmartCart}
          >
            {togglingSmartCart ? "Updating..." : smartCartEnabled ? "Manage Subscription" : "Enable Smart Cart"}
          </Button>
        </motion.div>

        {/* AdoreU Continuity */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`relative rounded-xl border p-6 flex flex-col ${
            continuityEnabled 
            ? "border-primary bg-primary/5 shadow-sm" 
            : "border-adu-border bg-adu-surface"
          }`}
        >
          {continuityEnabled && (
            <div className="absolute -top-3 -right-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground shadow-lg">
              <Check className="w-4 h-4" />
            </div>
          )}
          
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shrink-0">
              <Activity className="w-6 h-6 text-white" />
            </div>
            {!continuityEnabled && (
              <span className="text-xs font-semibold uppercase tracking-wider text-adu-text-secondary bg-adu-surface-hover px-2 py-1 rounded">
                $19 / mo
              </span>
            )}
          </div>
          
          <h3 className="text-lg font-semibold mb-2">AdoreU Continuity</h3>
          <p className="text-[14px] text-adu-text-secondary mb-6 flex-1">
            An advanced background draft system that seamlessly saves your incomplete appointments and quick-sales. Never lose your place when switching views.
          </p>

          <div className="space-y-2 mb-6 text-[13px] text-adu-text">
            <div className="flex items-center gap-2"><SaveAll className="w-3.5 h-3.5 text-blue-500" /> Persistent Session State</div>
            <div className="flex items-center gap-2"><Zap className="w-3.5 h-3.5 text-amber-500" /> Works across Calendar & POS</div>
            <div className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Prevents data loss</div>
          </div>

          <Button 
            className={`w-full ${continuityEnabled ? "bg-adu-surface-hover text-adu-text hover:bg-adu-surface-active" : "bg-primary text-primary-foreground hover:opacity-90"}`}
            disabled={togglingContinuity}
            onClick={handleToggleContinuity}
          >
            {togglingContinuity ? "Updating..." : continuityEnabled ? "Manage Subscription" : "Enable Continuity"}
          </Button>
        </motion.div>

        {/* Live Floor Intelligence */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`relative rounded-xl border p-6 flex flex-col ${
            liveFloorEnabled 
            ? "border-primary bg-primary/5 shadow-sm" 
            : "border-adu-border bg-adu-surface"
          }`}
        >
          {liveFloorEnabled && (
            <div className="absolute -top-3 -right-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground shadow-lg">
              <Check className="w-4 h-4" />
            </div>
          )}
          
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shrink-0">
              <Activity className="w-6 h-6 text-white" />
            </div>
            {!liveFloorEnabled && (
              <span className="text-xs font-semibold uppercase tracking-wider text-adu-text-secondary bg-adu-surface-hover px-2 py-1 rounded">
                $29 / mo
              </span>
            )}
          </div>
          
          <h3 className="text-lg font-semibold mb-2">Live Floor Intelligence</h3>
          <p className="text-[14px] text-adu-text-secondary mb-6 flex-1">
            Automate status transitions with a smart action button. Get live service timers and real-time floor view insights.
          </p>

          <div className="space-y-2 mb-6 text-[13px] text-adu-text">
            <div className="flex items-center gap-2"><Zap className="w-3.5 h-3.5 text-amber-500" /> One-tap status updates</div>
            <div className="flex items-center gap-2"><Activity className="w-3.5 h-3.5 text-blue-500" /> Live service timers</div>
            <div className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Auto-corrects missed states</div>
          </div>

          <Button 
            className={`w-full ${liveFloorEnabled ? "bg-adu-surface-hover text-adu-text hover:bg-adu-surface-active" : "bg-primary text-primary-foreground hover:opacity-90"}`}
            disabled={togglingLiveFloor}
            onClick={handleToggleLiveFloor}
          >
            {togglingLiveFloor ? "Updating..." : liveFloorEnabled ? "Manage Subscription" : "Enable Intelligence"}
          </Button>
        </motion.div>

        {/* Revenue Pulse */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={`relative rounded-xl border p-6 flex flex-col ${
            revenuePulseEnabled 
            ? "border-primary bg-primary/5 shadow-sm" 
            : "border-adu-border bg-adu-surface"
          }`}
        >
          {revenuePulseEnabled && (
            <div className="absolute -top-3 -right-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground shadow-lg">
              <Check className="w-4 h-4" />
            </div>
          )}
          
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            {!revenuePulseEnabled && (
              <span className="text-xs font-semibold uppercase tracking-wider text-adu-text-secondary bg-adu-surface-hover px-2 py-1 rounded">
                $39 / mo
              </span>
            )}
          </div>
          
          <h3 className="text-lg font-semibold mb-2">Revenue Pulse</h3>
          <p className="text-[14px] text-adu-text-secondary mb-6 flex-1">
            See the cost of every empty minute on your calendar. Gap analysis, dead zone heatmaps, and auto-recovery actions.
          </p>

          <div className="space-y-2 mb-6 text-[13px] text-adu-text">
            <div className="flex items-center gap-2"><Zap className="w-3.5 h-3.5 text-amber-500" /> Gap analysis & heatmaps</div>
            <div className="flex items-center gap-2"><Activity className="w-3.5 h-3.5 text-blue-500" /> Revenue recovery tracking</div>
            <div className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Empty minute costing</div>
          </div>

          <Button 
            className={`w-full ${revenuePulseEnabled ? "bg-adu-surface-hover text-adu-text hover:bg-adu-surface-active" : "bg-primary text-primary-foreground hover:opacity-90"}`}
            disabled={togglingRevenuePulse}
            onClick={handleToggleRevenuePulse}
          >
            {togglingRevenuePulse ? "Updating..." : revenuePulseEnabled ? "Manage Subscription" : "Enable Revenue Pulse"}
          </Button>
        </motion.div>

      </div>
    </div>
  )
}
