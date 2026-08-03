"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createConsultationAction, completeConsultationAction } from "../actions/consultation.actions"
import { listServicesAction } from "@/domains/catalog/actions/service.actions"

interface ConsultationSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customerId: string
  customerName: string
  onComplete?: () => void
}

export function ConsultationSheet({ open, onOpenChange, customerId, customerName, onComplete }: ConsultationSheetProps) {
  const [step, setStep] = useState<"discovery" | "recommendation">("discovery")
  const [saving, setSaving] = useState(false)
  const [consultationId, setConsultationId] = useState<string | null>(null)
  
  // Discovery State
  const [domain, setDomain] = useState("hair")
  const [outcomeType, setOutcomeType] = useState("transformation")
  const [description, setDescription] = useState("")
  const [budgetMin, setBudgetMin] = useState("")
  const [budgetMax, setBudgetMax] = useState("")
  const [timeAvailable, setTimeAvailable] = useState("")

  // Recommendation State
  const [services, setServices] = useState<any[]>([])
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [expectedCost, setExpectedCost] = useState("")
  const [expectedDuration, setExpectedDuration] = useState("")

  useEffect(() => {
    if (open) {
      setStep("discovery")
      setConsultationId(null)
      setDomain("hair")
      setOutcomeType("transformation")
      setDescription("")
      setBudgetMin("")
      setBudgetMax("")
      setTimeAvailable("")
      setSelectedServices([])
      setExpectedCost("")
      setExpectedDuration("")
      
      listServicesAction().then(res => {
        if (res.success && res.data) setServices(res.data.services || [])
      })
    }
  }, [open])

  async function handleCreateDraft() {
    setSaving(true)
    const res = await createConsultationAction({
      customerId,
      budgetRangeMin: budgetMin ? Number(budgetMin) : undefined,
      budgetRangeMax: budgetMax ? Number(budgetMax) : undefined,
      timeAvailableMinutes: timeAvailable ? Number(timeAvailable) : undefined,
      desiredOutcomeDomain: domain,
      desiredOutcomeType: outcomeType,
      desiredOutcomeDescription: description,
    })
    setSaving(false)
    setSaving(false)
    if (res.success && res.data) {
      setConsultationId(res.data.id)
      setStep("recommendation")
    }
  }

  async function handleComplete() {
    if (!consultationId) return
    setSaving(true)
    const res = await completeConsultationAction(consultationId, {
      recommendedServiceIds: selectedServices,
      expectedCost: expectedCost ? Number(expectedCost) : undefined,
      expectedDuration: expectedDuration ? Number(expectedDuration) : undefined,
    })
    setSaving(false)
    if (res.success) {
      onOpenChange(false)
      if (onComplete) onComplete()
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false} className="fixed inset-0 flex flex-row gap-0 h-full outline-none bg-transparent p-0 justify-end !w-full">
        <div className="w-full sm:max-w-xl rounded-[20px] h-full flex flex-col p-0 bg-adu-background border-l border-transparent bg-clip-padding  will-change-transform relative">
        <SheetHeader className="px-8 py-6 border-b border-adu-border bg-adu-surface">
          <SheetTitle className="text-xl font-light text-adu-text tracking-tight">
            Consultation for {customerName}
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
          {step === "discovery" && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <div className="space-y-2">
                <h3 className="text-caption2 uppercase tracking-widest font-semibold text-adu-text-muted">Discovery</h3>
                <p className="text-body text-adu-text-secondary">Capture the guest's desires, constraints, and current reality.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-micro uppercase tracking-widest font-semibold text-adu-text-muted">Domain</Label>
                  <Select value={domain} onValueChange={v => setDomain(v || "")}>
                    <SelectTrigger className="bg-transparent border border-adu-border h-11 text-adu-text rounded-[20px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-adu-background border-adu-border rounded-[20px]">
                      <SelectItem value="hair" className="rounded-[20px]">Hair</SelectItem>
                      <SelectItem value="skin" className="rounded-[20px]">Skin</SelectItem>
                      <SelectItem value="body" className="rounded-[20px]">Body</SelectItem>
                      <SelectItem value="wellness" className="rounded-[20px]">Wellness</SelectItem>
                      <SelectItem value="nails" className="rounded-[20px]">Nails</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-micro uppercase tracking-widest font-semibold text-adu-text-muted">Outcome Type</Label>
                  <Select value={outcomeType} onValueChange={v => setOutcomeType(v || "")}>
                    <SelectTrigger className="bg-transparent border border-adu-border h-11 text-adu-text rounded-[20px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-adu-background border-adu-border rounded-[20px]">
                      <SelectItem value="transformation" className="rounded-[20px]">Transformation</SelectItem>
                      <SelectItem value="maintenance" className="rounded-[20px]">Maintenance</SelectItem>
                      <SelectItem value="correction" className="rounded-[20px]">Correction</SelectItem>
                      <SelectItem value="repair" className="rounded-[20px]">Repair</SelectItem>
                      <SelectItem value="enhancement" className="rounded-[20px]">Enhancement</SelectItem>
                      <SelectItem value="relaxation" className="rounded-[20px]">Relaxation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-micro uppercase tracking-widest font-semibold text-adu-text-muted">Desired Outcome</Label>
                <Textarea 
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="bg-transparent border border-adu-border text-adu-text rounded-[20px] min-h-[100px] text-body"
                  placeholder="e.g. Wants to go blonde but concerned about damage..."
                />
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-adu-border pt-8">
                <div className="space-y-2">
                  <Label className="text-micro uppercase tracking-widest font-semibold text-adu-text-muted">Min Budget</Label>
                  <Input 
                    type="number"
                    value={budgetMin}
                    onChange={e => setBudgetMin(e.target.value)}
                    className="bg-transparent border border-adu-border h-11 text-adu-text rounded-[20px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-micro uppercase tracking-widest font-semibold text-adu-text-muted">Max Budget</Label>
                  <Input 
                    type="number"
                    value={budgetMax}
                    onChange={e => setBudgetMax(e.target.value)}
                    className="bg-transparent border border-adu-border h-11 text-adu-text rounded-[20px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-micro uppercase tracking-widest font-semibold text-adu-text-muted">Time (Mins)</Label>
                  <Input 
                    type="number"
                    value={timeAvailable}
                    onChange={e => setTimeAvailable(e.target.value)}
                    className="bg-transparent border border-adu-border h-11 text-adu-text rounded-[20px]"
                  />
                </div>
              </div>
            </div>
          )}

          {step === "recommendation" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="space-y-2">
                <h3 className="text-caption2 uppercase tracking-widest font-semibold text-adu-text-muted">Service Path</h3>
                <p className="text-body text-adu-text-secondary">Recommend services to achieve the desired outcome.</p>
              </div>

              <div className="space-y-4">
                <Label className="text-micro uppercase tracking-widest font-semibold text-adu-text-muted">Select Services</Label>
                <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto pr-2">
                  {services.map(s => (
                    <label key={s.id} className={`flex items-center gap-4 p-4 border border-adu-border cursor-pointer transition-colors ${selectedServices.includes(s.id) ? 'bg-adu-surface-hover border-adu-border' : 'hover:bg-adu-surface-hover'}`}>
                      <input 
                        type="checkbox" 
                        checked={selectedServices.includes(s.id)}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedServices([...selectedServices, s.id])
                          else setSelectedServices(selectedServices.filter(id => id !== s.id))
                        }}
                        className="w-4 h-4 rounded-[16px] border-adu-border bg-transparent text-adu-text focus:ring-offset-0"
                      />
                      <div className="flex-1">
                        <p className="text-body font-medium text-adu-text">{s.name}</p>
                        <p className="text-caption2 text-adu-text-muted">{s.durationMinutes} mins</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-adu-border pt-8">
                <div className="space-y-2">
                  <Label className="text-micro uppercase tracking-widest font-semibold text-adu-text-muted">Expected Cost</Label>
                  <Input 
                    type="number"
                    value={expectedCost}
                    onChange={e => setExpectedCost(e.target.value)}
                    className="bg-transparent border border-adu-border h-11 text-adu-text rounded-[20px]"
                    placeholder="e.g. 5000"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-micro uppercase tracking-widest font-semibold text-adu-text-muted">Expected Duration (Mins)</Label>
                  <Input 
                    type="number"
                    value={expectedDuration}
                    onChange={e => setExpectedDuration(e.target.value)}
                    className="bg-transparent border border-adu-border h-11 text-adu-text rounded-[20px]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-adu-border bg-adu-surface">
          {step === "discovery" ? (
            <ActionButton 
              onClick={handleCreateDraft}
              disabled={saving}
              className="w-full hover:opacity-90 text-caption2 uppercase tracking-wider font-semibold transition-colors !"
            >
              Continue to Recommendations
            </ActionButton>
          ) : (
            <ActionButton 
              onClick={handleComplete}
              disabled={saving}
              className="w-full hover:opacity-90 text-caption2 uppercase tracking-wider font-semibold transition-colors !"
            >
              Complete Consultation
            </ActionButton>
          )}
        </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
