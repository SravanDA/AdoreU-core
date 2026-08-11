"use client"

import { useState, useEffect } from "react"
import { CatalogCreateWizard, type WizardStep } from "../shared/catalog-create-wizard"
import { createServiceAction, listCategoriesAction } from "../../actions/service.actions"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"

interface ServiceCreateWizardProps {
  onComplete: () => void
  onCancel: () => void
}

export function ServiceCreateWizard({ onComplete, onCancel }: ServiceCreateWizardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([])
  const [formData, setFormData] = useState({
    name: "",
    categoryId: "",
    description: "",
    durationMinutes: 60,
    price: 0,
    priceType: "fixed",
    depositRequired: false,
    depositAmount: 0
  })

  useEffect(() => {
    async function loadCategories() {
      const result = await listCategoriesAction()
      if (result.success && result.data) {
        setCategories(result.data)
      }
    }
    loadCategories()
  }, [])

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
            <Label className="text-adu-text">Service Name *</Label>
            <Input 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Signature Facial"
              className="bg-adu-surface border-adu-border text-adu-text"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-adu-text">Category</Label>
            <Select 
              value={formData.categoryId} 
              onValueChange={(val) => setFormData({ ...formData, categoryId: val || "" })}
            >
              <SelectTrigger className="bg-adu-surface border-adu-border text-adu-text">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent className="bg-adu-surface border-adu-border">
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-adu-text">Description</Label>
            <Textarea 
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the service..."
              className="bg-adu-surface border-adu-border text-adu-text min-h-[100px]"
            />
          </div>
        </div>
      )
    },
    {
      id: "pricing",
      title: "Pricing & Duration",
      description: "Set the cost, time required, and deposit for this service.",
      isValid: formData.price >= 0 && formData.durationMinutes >= 5 && (!formData.depositRequired || (formData.depositAmount > 0 && formData.depositAmount <= formData.price)),
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-adu-text">Duration (Minutes)</Label>
              <Input 
                type="number"
                value={formData.durationMinutes}
                onChange={(e) => setFormData({ ...formData, durationMinutes: Number(e.target.value) })}
                className="bg-adu-surface border-adu-border text-adu-text"
                min={5}
                step={5}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-adu-text">Price Type</Label>
              <Select 
                value={formData.priceType} 
                onValueChange={(val) => setFormData({ ...formData, priceType: val as string })}
              >
                <SelectTrigger className="bg-adu-surface border-adu-border text-adu-text">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-adu-surface border-adu-border">
                  <SelectItem value="fixed">Fixed</SelectItem>
                  <SelectItem value="starting_from">Starting From</SelectItem>
                  <SelectItem value="variable">Variable</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-adu-text">Price</Label>
              <Input 
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="bg-adu-surface border-adu-border text-adu-text"
                min={0}
                step={0.01}
              />
            </div>
          </div>
          
          <div className="border border-adu-border rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-adu-text text-base">Booking Deposit</Label>
                <p className="text-adu-text-secondary text-sm">Require guests to pay a deposit to confirm their booking.</p>
              </div>
              <Switch 
                checked={formData.depositRequired} 
                onCheckedChange={(val) => setFormData({ ...formData, depositRequired: val })} 
              />
            </div>
            
            {formData.depositRequired && (
              <div className="space-y-2 pt-4 border-t border-adu-border">
                <Label className="text-adu-text">Deposit Amount</Label>
                <Input 
                  type="number"
                  value={formData.depositAmount}
                  onChange={(e) => setFormData({ ...formData, depositAmount: Number(e.target.value) })}
                  className="bg-adu-surface border-adu-border text-adu-text max-w-[200px]"
                  min={0}
                  max={formData.price}
                  step={0.01}
                />
                <p className="text-adu-text-muted text-sm italic">Guests must pay this amount to confirm their booking.</p>
                {formData.depositAmount > formData.price && (
                  <p className="text-adu-critical text-sm mt-1">Deposit cannot exceed service price.</p>
                )}
              </div>
            )}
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
        <div className="space-y-6 bg-adu-surface border border-adu-border rounded-xl p-6">
          <div className="flex justify-between border-b border-adu-border pb-4">
            <span className="text-adu-text-secondary">Service Name</span>
            <span className="text-adu-text font-medium">{formData.name}</span>
          </div>
          <div className="flex justify-between border-b border-adu-border pb-4">
            <span className="text-adu-text-secondary">Category</span>
            <span className="text-adu-text font-medium">
              {categories.find(c => c.id === formData.categoryId)?.name || "Uncategorized"}
            </span>
          </div>
          <div className="flex justify-between border-b border-adu-border pb-4">
            <span className="text-adu-text-secondary">Duration</span>
            <span className="text-adu-text font-medium">{formData.durationMinutes} min</span>
          </div>
          <div className="flex justify-between pb-2">
            <span className="text-adu-text-secondary">Price</span>
            <span className="text-adu-text font-medium">${formData.price.toFixed(2)}</span>
          </div>
        </div>
      )
    }
  ]

  return (
    <CatalogCreateWizard
      title="Setup Service Template"
      steps={steps}
      onComplete={handleComplete}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    />
  )
}
