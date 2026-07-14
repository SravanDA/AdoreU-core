"use client"

import { useState } from "react"
import { Package, AlertCircle, RefreshCw, ShoppingCart, TrendingDown } from "lucide-react"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"

export function InventoryIntelligenceView() {
  const [alerts] = useState([
    { id: 1, item: "Olaplex No. 3", stock: 4, runOutDays: 6, action: "Order 24 units" },
    { id: 2, item: "K18 Hair Mask 50ml", stock: 2, runOutDays: 3, action: "Order 12 units" },
    { id: 3, item: "Balayage Lightener", stock: 1, runOutDays: 2, action: "Order 10 units" },
  ])

  return (
    <div className="w-full min-h-screen bg-adu-background pb-32 text-adu-text">
      {/* Header */}
      <header className="flex flex-col border-b border-adu-border p-8 md:p-16">
        <span className="text-micro uppercase tracking-widest font-medium text-adu-text-muted mb-2">
          Inventory Intelligence
        </span>
        <h1 className="text-4xl md:text-5xl font-light tracking-tight leading-none">
          Stock & Supply
        </h1>
        <p className="text-subheading leading-relaxed text-adu-text-secondary mt-4 max-w-2xl">
          Predictive inventory management. Never run out of what you need, never overstock what you don't.
        </p>
      </header>

      {/* Top Metrics */}
      <section className="grid grid-cols-1 md:grid-cols-4 border-b border-adu-border">
        <div className="flex flex-col p-8 md:p-12 border-b md:border-b-0 md:border-r border-adu-border">
          <span className="text-micro uppercase tracking-widest font-medium text-adu-text-muted mb-4">Total Value Held</span>
          <h2 className="text-3xl font-medium tracking-tight mb-2">
            <CurrencyDisplay amount={14500} />
          </h2>
          <span className="text-micro uppercase tracking-widest text-adu-text-muted">In-house products</span>
        </div>
        <div className="flex flex-col p-8 md:p-12 border-b md:border-b-0 md:border-r border-adu-border">
          <span className="text-micro uppercase tracking-widest font-medium text-adu-text-muted mb-4">Stockouts Prevented</span>
          <h2 className="text-3xl font-medium tracking-tight mb-2">
            12
          </h2>
          <span className="text-micro uppercase tracking-widest text-adu-positive">This month</span>
        </div>
        <div className="flex flex-col p-8 md:p-12 border-b md:border-b-0 md:border-r border-adu-border">
          <span className="text-micro uppercase tracking-widest font-medium text-adu-text-muted mb-4">Dead Stock Risk</span>
          <h2 className="text-3xl font-medium tracking-tight mb-2 text-adu-warning">
            <CurrencyDisplay amount={850} />
          </h2>
          <span className="text-micro uppercase tracking-widest text-adu-warning">Action recommended</span>
        </div>
        <div className="flex flex-col p-8 md:p-12">
          <span className="text-micro uppercase tracking-widest font-medium text-adu-text-muted mb-4">Retail Revenue</span>
          <h2 className="text-3xl font-medium tracking-tight mb-2">
            <CurrencyDisplay amount={5200} />
          </h2>
          <span className="text-micro uppercase tracking-widest text-adu-positive">Last 30 days</span>
        </div>
      </section>

      {/* Low Stock Alerts */}
      <section className="p-8 md:p-16 border-b border-adu-border">
        <div className="flex items-center gap-3 mb-8">
          <AlertCircle className="w-5 h-5 text-adu-warning" />
          <h3 className="text-subtitle1 font-medium text-adu-text tracking-tight">Critical Depletion Warnings</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {alerts.map((alert) => (
            <div key={alert.id} className="bg-adu-surface border border-adu-border p-6 hover:bg-adu-surface-hover transition-colors rounded-[20px] flex flex-col">
              <span className="text-micro uppercase tracking-widest text-adu-warning font-semibold mb-3">
                Runs out in {alert.runOutDays} days
              </span>
              <h4 className="text-body1 font-medium text-adu-text mb-1">{alert.item}</h4>
              <p className="text-caption text-adu-text-secondary mb-6">Current stock: {alert.stock} units</p>
              
              <div className="mt-auto pt-4 border-t border-adu-border">
                <Button className="w-full bg-transparent border border-adu-border text-micro uppercase tracking-widest font-semibold hover:bg-white transition-colors"> {alert.action} </Button> </div> </div> ))} </div> </section> {/* Reorder Cart AI */} <section className="p-8 md:p-16 border-b border-adu-border flex flex-col md:flex-row gap-8"> <div className="w-full md:w-1/3"> <h3 className="text-micro uppercase tracking-widest font-medium /40 mb-4">Smart Reorder</h3> <p className="text-body leading-relaxed text-adu-text-secondary"> AdoreU has analyzed your upcoming schedule and past usage rates to build an optimized PO for your distributors. </p> </div> <div className="w-full md:w-2/3 flex flex-col gap-4"> <div className="border border-adu-periwinkle/30 bg-adu-periwinkle/5 p-6 relative overflow-hidden group"> <div className="absolute top-0 left-0 w-1 h-full bg-adu-periwinkle" />
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="text-body1 font-medium text-adu-text mb-1">Recommended Purchase Order</h4>
                <p className="text-caption text-adu-text-secondary">14 items across 3 distributors</p>
              </div>
              <span className="text-subtitle1 font-medium text-adu-text"><CurrencyDisplay amount={1140.50} /></span>
            </div>
            
            <Button className="bg-transparent border border-adu-border text-micro uppercase tracking-widest font-semibold hover:bg-white transition-colors w-full mt-4 flex items-center justify-center gap-2"> <ShoppingCart className="w-4 h-4" /> Review & Submit PO
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
