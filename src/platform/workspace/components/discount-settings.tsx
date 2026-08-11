"use client"

import { useState, useEffect } from "react"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { Percent, Trash2 } from "lucide-react"
import { listPricingPoliciesAction, createGlobalDiscountAction, deletePricingPolicyAction } from "@/domains/revenue/actions/discount.actions"

export function DiscountSettings() {
  const [policies, setPolicies] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Form State
  const [isCreating, setIsCreating] = useState(false)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage")
  const [discountValue, setDiscountValue] = useState<number>(0)

  const loadPolicies = async () => {
    setLoading(true)
    const res = await listPricingPoliciesAction()
    if (res.success) {
      setPolicies(res.data)
    } else {
      toast.error("Unable to load discounts. Please refresh the page.")
    }
    setLoading(false)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPolicies()
  }, [])

  const handleCreate = async () => {
    if (!name) { toast.error("Please enter a name for the discount."); return; }
    if (discountValue <= 0) { toast.error("Please enter a discount value greater than 0."); return; }

    const res = await createGlobalDiscountAction({
      name,
      description,
      discountType,
      discountValue
    })

    if (res.success) {
      toast.success("Discount policy created successfully.")
      setIsCreating(false)
      setName("")
      setDescription("")
      setDiscountValue(0)
      loadPolicies()
    } else {
      toast.error(res.error || "Unable to create discount. Please try again.")
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this discount policy?")) return
    const res = await deletePricingPolicyAction(id)
    if (res.success) {
      toast.success("Discount policy deleted successfully.")
      loadPolicies()
    } else {
      toast.error(res.error || "Unable to delete discount. Please try again.")
    }
  }

  return (
    <div className="flex flex-col gap-10 max-w-4xl pb-20">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl tracking-tight font-light text-adu-text mb-2 tracking-tight">Discounts & Policies</h2>
          <p className="text-[13px] text-adu-text-secondary max-w-lg">Configure global discounts and pricing rules available during checkout.</p>
        </div>
        {!isCreating && (
          <ActionButton onClick={() => setIsCreating(true)} className="bg-adu-neon text-white border-transparent text-adu-text-inverse hover:opacity-90">
            Create Policy
          </ActionButton>
        )}
      </div>

      {isCreating && (
        <div className="bg-adu-surface border border-adu-border p-6 flex flex-col gap-6 animate-in slide-in-from-top-4 fade-in duration-300">
          <h3 className="text-lg font-medium text-adu-text tracking-tight">New Discount Policy</h3>
          
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-medium text-adu-text-muted uppercase tracking-tight">Policy Name</label>
              <Input 
                value={name} 
                onChange={e => setName(e.target.value)} 
                placeholder="e.g. Senior Citizen Discount" 
                className="bg-adu-background/40 border-adu-border"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-medium text-adu-text-muted uppercase tracking-tight">Description (Optional)</label>
              <Input 
                value={description} 
                onChange={e => setDescription(e.target.value)} 
                placeholder="Brief internal description..." 
                className="bg-adu-background/40 border-adu-border"
              />
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setDiscountType("percentage")}
                className={`flex-1 py-3 px-4 border text-[13px] font-medium transition-all ${discountType === "percentage" ? "bg-adu-surface-hover border-adu-border text-adu-text" : "border-adu-border text-adu-text-muted hover:bg-adu-surface-hover"}`}
              >
                Percentage Off (%)
              </button>
              <button 
                onClick={() => setDiscountType("fixed")}
                className={`flex-1 py-3 px-4 border text-[13px] font-medium transition-all ${discountType === "fixed" ? "bg-adu-surface-hover border-adu-border text-adu-text" : "border-adu-border text-adu-text-muted hover:bg-adu-surface-hover"}`}
              >
                Fixed Amount Off (₹)
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-medium text-adu-text-muted uppercase tracking-tight">Discount Value</label>
              <div className="relative max-w-[200px]">
                {discountType === "fixed" && (
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-adu-text-muted font-medium">₹</span>
                )}
                <Input 
                  type="number"
                  value={discountValue || ""}
                  onChange={e => setDiscountValue(Number(e.target.value))} 
                  placeholder="0" 
                  className={`bg-adu-background/40 border-adu-border ${discountType === "fixed" ? "pl-8" : "pr-8 text-right"}`}
                />
                {discountType === "percentage" && (
                  <Percent className="w-3.5 h-3.5 text-adu-text-muted absolute right-3 top-1/2 -translate-y-1/2" />
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-adu-border">
            <ActionButton onClick={() => setIsCreating(false)} className="bg-transparent border border-adu-border text-adu-text hover:bg-adu-surface-hover">Cancel</ActionButton>
            <ActionButton onClick={handleCreate} className="bg-adu-periwinkle hover:opacity-90">Save Policy</ActionButton> </div> </div> )} {!loading && policies.length === 0 && !isCreating && ( <div className="py-12 flex flex-col items-center justify-center border border-dashed border-adu-border /40 text-[13px]"> No global discounts configured. </div> )} <div className="flex flex-col gap-3"> {policies.map(policy => ( <div key={policy.id} className="p-5 border border-adu-border bg-adu-surface flex justify-between items-center group hover:border-adu-border transition-colors"> <div className="flex flex-col gap-1"> <span className="font-medium text-[15px] ">{policy.name}</span> {policy.description && <span className="text-[13px]">{policy.description}</span>} <div className="flex items-center gap-2 mt-2"> <span className="px-2 py-0.5 bg-adu-surface0 text-[10px] uppercase tracking-tight font-medium"> {policy.mode === "percentage" ? `${policy.value}% OFF` : `₹${policy.value} OFF`} </span> <span className="px-2 py-0.5 border border-adu-border text-[10px] uppercase tracking-tight font-medium"> Global Rule </span> </div> </div> <button onClick={async (e) => { e.preventDefault(); await handleDelete(policy.id) }} className="p-2 /20 hover:text-adu-rose transition-colors"> <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
