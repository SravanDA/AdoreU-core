"use client"

import { useState, useEffect } from "react"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { Percent, Check, Plus, Trash2 } from "lucide-react"
import { listTaxCategoriesAction, createTaxCategoryAction } from "@/domains/revenue/actions/tax.actions"

interface TaxRate {
  id?: string;
  name: string;
  percentage: number;
}
interface TaxCategory {
  id: string;
  name: string;
  isDefault: boolean;
  isTaxInclusive: boolean;
  rates: TaxRate[];
}

export function TaxSettings() {
  const [taxes, setTaxes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Form State
  const [isCreating, setIsCreating] = useState(false)
  const [name, setName] = useState("")
  const [isInclusive, setIsInclusive] = useState(true)
  const [rates, setRates] = useState<{ name: string; percentage: number }[]>([{ name: "", percentage: 0 }])

  const loadTaxes = async (showLoader = false) => {
    if (showLoader) setLoading(true)
    const res = await listTaxCategoriesAction()
    if (res.success) {
      setTaxes(res.data)
    } else {
      toast.error("Unable to load taxes. Please refresh the page.")
    }
    setLoading(false)
  }

  useEffect(() => {
    let mounted = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    listTaxCategoriesAction().then(res => {
      if (mounted) {
        if (res.success) setTaxes(res.data)
        setLoading(false)
      }
    });
    return () => { mounted = false }
  }, [])

  const handleCreate = async () => {
    if (!name) { toast.error("Please enter a name for the tax."); return; }
    const validRates = rates.filter(r => r.name && r.percentage > 0)
    if (validRates.length === 0) { toast.error("Please provide at least one valid tax rate."); return; }

    const res = await createTaxCategoryAction({
      name,
      isDefault: taxes.length === 0, // Make first one default
      isTaxInclusive: isInclusive,
      rates: validRates
    })

    if (res.success) {
      toast.success("Tax category created successfully.")
      setIsCreating(false)
      setName("")
      setRates([{ name: "", percentage: 0 }])
      loadTaxes()
    } else {
      toast.error(res.error || "Unable to create tax. Please try again.")
    }
  }

  return (
    <div className="flex flex-col gap-10 max-w-4xl pb-20">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl tracking-tight font-light text-adu-text mb-2 tracking-tight">Taxes</h2>
          <p className="text-[13px] text-adu-text-secondary max-w-lg">Configure global tax rules, service-specific overrides, and retail tax brackets.</p>
        </div>
        {!isCreating && (
          <ActionButton onClick={() => setIsCreating(true)} className="bg-adu-neon text-white border-transparent text-adu-text-inverse hover:opacity-90">
            Create Tax Rule
          </ActionButton>
        )}
      </div>

      {isCreating && (
        <div className="bg-adu-surface border border-adu-border p-6 flex flex-col gap-6 animate-in slide-in-from-top-4 fade-in duration-300">
          <h3 className="text-lg font-medium text-adu-text tracking-tight">New Tax Rule</h3>
          
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-medium text-adu-text-muted uppercase tracking-tight">Rule Name</label>
              <Input 
                value={name} 
                onChange={e => setName(e.target.value)} 
                placeholder="e.g. Standard GST (18%)" 
                className="bg-adu-background/40 border-adu-border"
              />
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setIsInclusive(true)}
                className={`flex-1 py-3 px-4 border text-[13px] font-medium transition-all flex items-center justify-center gap-2 ${isInclusive ? "bg-adu-surface-hover border-adu-border text-adu-text" : "border-adu-border text-adu-text-muted hover:bg-adu-surface-hover"}`}
              >
                {isInclusive && <Check className="w-4 h-4" />}
                Inclusive Tax (Included in price)
              </button>
              <button 
                onClick={() => setIsInclusive(false)}
                className={`flex-1 py-3 px-4 border text-[13px] font-medium transition-all flex items-center justify-center gap-2 ${!isInclusive ? "bg-adu-surface-hover border-adu-border text-adu-text" : "border-adu-border text-adu-text-muted hover:bg-adu-surface-hover"}`}
              >
                {!isInclusive && <Check className="w-4 h-4" />}
                Exclusive Tax (Added to price)
              </button>
            </div>

            <div className="flex flex-col gap-2 mt-4">
              <label className="text-[12px] font-medium text-adu-text-muted uppercase tracking-tight">Tax Components</label>
              {rates.map((rate, idx) => (
                <div key={idx} className="flex gap-3 items-center">
                  <Input 
                    value={rate.name}
                    onChange={e => {
                      const newRates = [...rates]
                      newRates[idx].name = e.target.value
                      setRates(newRates)
                    }}
                    placeholder="e.g. CGST"
                    className="bg-adu-background/40 border-adu-border flex-1"
                  />
                  <div className="relative w-32">
                    <Input 
                      type="number"
                      value={rate.percentage || ""}
                      onChange={e => {
                        const newRates = [...rates]
                        newRates[idx].percentage = Number(e.target.value)
                        setRates(newRates)
                      }}
                      placeholder="9"
                      className="bg-adu-background/40 border-adu-border pl-4 pr-8 text-right"
                    />
                    <Percent className="w-3.5 h-3.5 text-adu-text-muted absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                  {rates.length > 1 && (
                    <button onClick={(e) => { e.preventDefault(); setRates(rates.filter((_, i) => i !== idx)) }} className="p-2 text-adu-text/30 hover:text-adu-rose transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              
              <button 
                onClick={() => setRates([...rates, { name: "", percentage: 0 }])}
                className="flex items-center gap-2 text-[12px] text-adu-text-muted hover:text-adu-text transition-colors w-fit mt-2"
              >
                <Plus className="w-3 h-3" /> Add Component
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-adu-border">
            <ActionButton onClick={() => setIsCreating(false)} className="bg-transparent border border-adu-border text-adu-text hover:bg-adu-surface-hover">Cancel</ActionButton>
            <ActionButton onClick={handleCreate} className="bg-adu-periwinkle hover:opacity-90">Save Tax Rule</ActionButton>
          </div>
        </div>
      )}

      {!loading && taxes.length === 0 && !isCreating && (
        <div className="py-12 flex flex-col items-center justify-center border border-dashed border-adu-border text-adu-text-muted text-[13px]">
          No tax rules configured.
        </div>
      )}

      <div className="flex flex-col gap-3">
        {taxes.map(tax => (
          <div key={tax.id} className="p-5 border border-adu-border bg-adu-surface flex justify-between items-center group hover:border-adu-border transition-colors">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <span className="font-medium text-[15px] text-adu-text">{tax.name}</span>
                {tax.isDefault && <span className="px-2 py-0.5 bg-adu-surface0 text-[10px] uppercase tracking-tight font-medium text-adu-text-secondary">Default</span>}
                <span className="px-2 py-0.5 border border-adu-border text-[10px] uppercase tracking-tight font-medium text-adu-text-secondary">
                  {tax.isTaxInclusive ? "Inclusive" : "Exclusive"}
                </span>
              </div>
              <div className="text-[12px] text-adu-text-muted flex gap-4 mt-2">
                {tax.rates.map((r: TaxRate) => (
                  <span key={r.id || r.name}>{r.name}: {r.percentage}%</span>
                ))}
                <span className="text-adu-text-secondary font-medium">
                  Total: {tax.rates.reduce((sum: number, r: TaxRate) => sum + Number(r.percentage), 0)}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
