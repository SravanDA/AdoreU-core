"use client"

import { useEffect, useState } from "react"
import { listProductsAction, getLowStockAlertsAction } from "../actions/inventory.actions"

export function InventoryManagement() {
  const [products, setProducts] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [prodRes, alertRes] = await Promise.all([
        listProductsAction(),
        getLowStockAlertsAction()
      ])
      if (prodRes.success && prodRes.data) {
        setProducts(prodRes.data)
      }
      if (alertRes.success && alertRes.data) {
        setAlerts(alertRes.data)
      }
      setLoading(false)
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="space-y-12">
        {/* Alerts skeleton */}
        <section>
          <div className="h-4 w-32 bg-white/[0.05] rounded-none mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2].map(i => (
              <div key={i} className="relative border border-white/[0.06] rounded-none p-5 overflow-hidden">
                <div className="absolute inset-0 adu-shimmer" />
                <div className="h-2.5 w-20 bg-white/[0.05] rounded-none mb-2" />
                <div className="h-4 w-32 bg-white/[0.06] rounded-none mb-2" />
                <div className="h-3 w-16 bg-white/[0.04] rounded-none" />
              </div>
            ))}
          </div>
        </section>
        {/* Products skeleton */}
        <section>
          <div className="h-4 w-40 bg-white/[0.05] rounded-none mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="relative bg-adu-surface rounded-none p-5 border border-white/[0.04] overflow-hidden">
                <div className="absolute inset-0 adu-shimmer" />
                <div className="flex justify-between">
                  <div>
                    <div className="h-3.5 w-28 bg-white/[0.06] rounded-none mb-2" />
                    <div className="h-2.5 w-20 bg-white/[0.04] rounded-none" />
                  </div>
                  <div className="text-right">
                    <div className="h-5 w-8 bg-white/[0.06] rounded-none mb-1" />
                    <div className="h-2 w-10 bg-white/[0.03] rounded-none" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    )
  }

  const consumables = products.filter(p => p.type === "consumable")
  const retail = products.filter(p => p.type === "retail")

  return (
    <div className="w-full pb-32 flex flex-col">
      
      {/* ─── Low Stock Alerts ─── */}
      {alerts.length > 0 && (
        <section className="px-8 md:px-12 py-12 border-b border-white/[0.04]">
          <h2 className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-8 flex items-center gap-2">
            <span className="w-2 h-2 rounded-none bg-adu-negative adu-shimmer" />
            Needs Attention
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {alerts.map(p => {
              const stock = Number(p.inventoryItem?.currentStock)
              const isZero = stock <= 0
              
              return (
                <div key={p.id} className={`border rounded-none p-8 ${isZero ? "bg-adu-negative/10 border-adu-negative/30" : "bg-adu-warning/10 border-adu-warning/30"}`}>
                  <p className={`text-[11px] font-bold mb-2 uppercase tracking-widest ${isZero ? "text-adu-negative" : "text-adu-warning"}`}>
                    {isZero ? "Needs Attention" : "Running Low"}
                  </p>
                  <p className="text-[20px] font-light text-white">{p.name}</p>
                  <p className={`text-[14px] mt-2 ${isZero ? "text-adu-negative/80" : "text-adu-warning/80"}`}>
                    {stock} remaining
                  </p>
                  <p className="text-[12px] text-white/40 mt-4 border-t border-white/10 pt-4">
                    {isZero ? "Stock depleted. Action required." : "Recommended restock soon"}
                  </p>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* ─── Consumables ─── */}
      <section className="px-8 md:px-12 py-12 border-b border-white/[0.04]">
        <h2 className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-8">Consumables (Backbar)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {consumables.map(p => (
            <div key={p.id} className="bg-white/[0.01] rounded-none p-8 border border-white/[0.04] hover:bg-white/[0.02] transition-colors">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[18px] font-light text-white">{p.name}</p>
                  <p className="text-[11px] font-bold text-white/40 mt-2 uppercase tracking-widest">{p.category?.name || "Uncategorized"}</p>
                </div>
                <div className="text-right">
                  <p className="text-[20px] font-light text-white">{Number(p.inventoryItem?.currentStock || 0)}</p>
                  <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1 font-bold">{p.inventoryItem?.unit || "units"}</p>
                </div>
              </div>
            </div>
          ))}
          {consumables.length === 0 && (
            <div className="col-span-full py-12 text-center border border-white/[0.04] rounded-none bg-white/[0.01]">
              <p className="text-[13px] text-white/40">No consumable products configured.</p>
            </div>
          )}
        </div>
      </section>

      {/* ─── Retail ─── */}
      <section className="px-8 md:px-12 py-12">
        <h2 className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-8">Retail (For Sale)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {retail.map(p => (
            <div key={p.id} className="bg-white/[0.01] rounded-none p-8 border border-white/[0.04] hover:bg-white/[0.02] transition-colors">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[18px] font-light text-white">{p.name}</p>
                  <p className="text-[14px] font-medium text-white/60 mt-2">₹{Number(p.price).toLocaleString("en-IN")}</p>
                </div>
                <div className="text-right">
                  <p className="text-[20px] font-light text-white">{Number(p.inventoryItem?.currentStock || 0)}</p>
                  <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1 font-bold">in stock</p>
                </div>
              </div>
            </div>
          ))}
          {retail.length === 0 && (
            <div className="col-span-full py-12 text-center border border-white/[0.04] rounded-none bg-white/[0.01]">
              <p className="text-[13px] text-white/40">No retail products configured.</p>
            </div>
          )}
        </div>
      </section>

    </div>
  )
}
