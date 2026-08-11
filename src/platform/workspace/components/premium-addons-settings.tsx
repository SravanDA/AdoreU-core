"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Sparkles, TrendingUp, Activity } from "lucide-react"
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
        <h2 className="text-lg tracking-tight font-medium tracking-tight">Premium Add-Ons</h2>
        <p className="text-adu-text-secondary text-[15px] mt-1">Supercharge your workspace with premium features designed to grow your business.</p>
      </div>

      <div className="space-y-10">
        
        {/* Intelligence Section */}
        <div>
          <h3 className="text-[11px] font-semibold text-adu-text-muted uppercase tracking-wider mb-4">INTELLIGENCE</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* AdoreU Smart Cart */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleToggleSmartCart}
              className={`relative rounded-[12px] border transition-colors p-5 flex flex-col cursor-pointer ${
                smartCartEnabled 
                ? "border-adu-border bg-adu-surface/30" 
                : "border-adu-border bg-transparent hover:bg-adu-surface/50"
              } ${togglingSmartCart ? "opacity-50 pointer-events-none" : ""}`}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-sm">
                  <Sparkles className="w-5 h-5 text-black" />
                </div>
                <h3 className="text-[15px] font-medium text-adu-text">AdoreU Smart Cart</h3>
                
                <div className="ml-auto flex items-center gap-2">
                  {smartCartEnabled ? (
                    <span className="text-[11px] font-medium text-adu-success bg-adu-success/10 px-2 py-0.5 rounded-full">Enabled</span>
                  ) : (
                    <span className="text-[12px] font-medium text-adu-text-muted">$49/mo</span>
                  )}
                </div>
              </div>
              <p className="text-[13px] text-adu-text-secondary leading-relaxed">
                An AI-powered checkout assistant that analyzes client history and current services to recommend highly relevant retail and service upsells right at the POS.
              </p>
            </motion.div>

            {/* Revenue Pulse */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              onClick={handleToggleRevenuePulse}
              className={`relative rounded-[12px] border transition-colors p-5 flex flex-col cursor-pointer ${
                revenuePulseEnabled 
                ? "border-adu-border bg-adu-surface/30" 
                : "border-adu-border bg-transparent hover:bg-adu-surface/50"
              } ${togglingRevenuePulse ? "opacity-50 pointer-events-none" : ""}`}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-sm">
                  <TrendingUp className="w-5 h-5 text-black" />
                </div>
                <h3 className="text-[15px] font-medium text-adu-text">Revenue Pulse</h3>
                
                <div className="ml-auto flex items-center gap-2">
                  {revenuePulseEnabled ? (
                    <span className="text-[11px] font-medium text-adu-success bg-adu-success/10 px-2 py-0.5 rounded-full">Enabled</span>
                  ) : (
                    <span className="text-[12px] font-medium text-adu-text-muted">$39/mo</span>
                  )}
                </div>
              </div>
              <p className="text-[13px] text-adu-text-secondary leading-relaxed">
                See the cost of every empty minute on your calendar. Gap analysis, dead zone heatmaps, and auto-recovery actions.
              </p>
            </motion.div>
          </div>
        </div>

        {/* Workflow Section */}
        <div>
          <h3 className="text-[11px] font-semibold text-adu-text-muted uppercase tracking-wider mb-4">WORKFLOW</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* AdoreU Continuity */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              onClick={handleToggleContinuity}
              className={`relative rounded-[12px] border transition-colors p-5 flex flex-col cursor-pointer ${
                continuityEnabled 
                ? "border-adu-border bg-adu-surface/30" 
                : "border-adu-border bg-transparent hover:bg-adu-surface/50"
              } ${togglingContinuity ? "opacity-50 pointer-events-none" : ""}`}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-sm">
                  <Activity className="w-5 h-5 text-black" />
                </div>
                <h3 className="text-[15px] font-medium text-adu-text">AdoreU Continuity</h3>
                
                <div className="ml-auto flex items-center gap-2">
                  {continuityEnabled ? (
                    <span className="text-[11px] font-medium text-adu-success bg-adu-success/10 px-2 py-0.5 rounded-full">Enabled</span>
                  ) : (
                    <span className="text-[12px] font-medium text-adu-text-muted">$19/mo</span>
                  )}
                </div>
              </div>
              <p className="text-[13px] text-adu-text-secondary leading-relaxed">
                An advanced background draft system that seamlessly saves your incomplete appointments and quick-sales. Never lose your place when switching views.
              </p>
            </motion.div>

            {/* Live Floor Intelligence */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              onClick={handleToggleLiveFloor}
              className={`relative rounded-[12px] border transition-colors p-5 flex flex-col cursor-pointer ${
                liveFloorEnabled 
                ? "border-adu-border bg-adu-surface/30" 
                : "border-adu-border bg-transparent hover:bg-adu-surface/50"
              } ${togglingLiveFloor ? "opacity-50 pointer-events-none" : ""}`}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-sm">
                  <Activity className="w-5 h-5 text-black" />
                </div>
                <h3 className="text-[15px] font-medium text-adu-text">Live Floor Intelligence</h3>
                
                <div className="ml-auto flex items-center gap-2">
                  {liveFloorEnabled ? (
                    <span className="text-[11px] font-medium text-adu-success bg-adu-success/10 px-2 py-0.5 rounded-full">Enabled</span>
                  ) : (
                    <span className="text-[12px] font-medium text-adu-text-muted">$29/mo</span>
                  )}
                </div>
              </div>
              <p className="text-[13px] text-adu-text-secondary leading-relaxed">
                Automate status transitions with a smart action button. Get live service timers and real-time floor view insights.
              </p>
            </motion.div>
          </div>
        </div>

      </div>
    </div>
  )
}
