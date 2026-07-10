"use client"

import { useState } from "react"
import { CatalogCreateWizard, type WizardStep } from "../shared/catalog-create-wizard"
import { createServiceAction } from "../../actions/service.actions"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface ServiceCreateWizardProps {
  onComplete: () => void
  onCancel: () => void
}

export function ServiceCreateWizard({ onComplete, onCancel }: ServiceCreateWizardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    categoryId: "",
    description: "",
    durationMinutes: 60,
    price: 0,
    priceType: "fixed"
  })

  const handleComplete = async () => {
    setIsSubmitting(true)
    await createServiceAction(formData)
    setIsSubmitting(false)
    onComplete()
  }

  const steps: WizardStep[] = [
    {
      id: "basic",
      title: "Basic Details",
      description: "Give your service a name and description.",
      isValid: formData.name.length > 0,
      content: (
        <div className="space-y-6">
          <div className="space-y-2">
            <Label className="text-white/80">Service Name *</Label>
            <Input 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Signature Facial"
              className="bg-white/[0.03] border-white/10 text-white"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-white/80">Description</Label>
            <Textarea 
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the service..."
              className="bg-white/[0.03] border-white/10 text-white min-h-[100px]"
            />
          </div>
        </div>
      )
    },
    {
      id: "pricing",
      title: "Pricing & Duration",
      description: "Set the cost and time required for this service.",
      isValid: formData.price >= 0 && formData.durationMinutes >= 5,
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-white/80">Duration (Minutes)</Label>
              <Input 
                type="number"
                value={formData.durationMinutes}
                onChange={(e) => setFormData({ ...formData, durationMinutes: Number(e.target.value) })}
                className="bg-white/[0.03] border-white/10 text-white"
                min={5}
                step={5}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-white/80">Price Type</Label>
              <Select 
                value={formData.priceType} 
                onValueChange={(val) => setFormData({ ...formData, priceType: val as string })}
              >
                <SelectTrigger className="bg-white/[0.03] border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1A1A1A] border-white/10">
                  <SelectItem value="fixed">Fixed</SelectItem>
                  <SelectItem value="starting_from">Starting From</SelectItem>
                  <SelectItem value="variable">Variable</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-white/80">Price</Label>
              <Input 
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="bg-white/[0.03] border-white/10 text-white"
                min={0}
                step={0.01}
              />
            </div>
          </div>
        </div>
      )
    },
    {
      id: "review",
      title: "Review",
      description: "Review your service before saving.",
      isValid: true,
      content: (
        <div className="space-y-6 bg-white/[0.02] border border-white/5 rounded-xl p-6">
          <div className="flex justify-between border-b border-white/5 pb-4">
            <span className="text-white/60">Service Name</span>
            <span className="text-white font-medium">{formData.name}</span>
          </div>
          <div className="flex justify-between border-b border-white/5 pb-4">
            <span className="text-white/60">Duration</span>
            <span className="text-white font-medium">{formData.durationMinutes} min</span>
          </div>
          <div className="flex justify-between pb-2">
            <span className="text-white/60">Price</span>
            <span className="text-white font-medium">${formData.price.toFixed(2)}</span>
          </div>
        </div>
      )
    }
  ]

  return (
    <CatalogCreateWizard
      title="Create New Service"
      steps={steps}
      onComplete={handleComplete}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    />
  )
}
