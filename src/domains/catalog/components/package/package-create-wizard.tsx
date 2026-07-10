"use client"

import { useState } from "react"
import { CatalogCreateWizard, type WizardStep } from "../shared/catalog-create-wizard"
import { createPackageAction } from "../../actions/package.actions"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Plus, Trash2 } from "lucide-react"

interface PackageCreateWizardProps {
  onComplete: () => void
  onCancel: () => void
}

export function PackageCreateWizard({ onComplete, onCancel }: PackageCreateWizardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: 0,
    validityDays: 365,
    benefits: [{ 
      benefitType: "service_allowance" as const, 
      value: 5, 
      targetScope: "all" as "all" | "category" | "service",
      serviceId: undefined as string | undefined,
      categoryId: undefined as string | undefined
    }]
  })

  const handleComplete = async () => {
    setIsSubmitting(true)
    const submissionData = {
      ...formData,
      benefits: formData.benefits.map(b => ({
        benefitType: b.benefitType,
        value: b.value,
        serviceId: b.serviceId,
        categoryId: b.categoryId
      }))
    }
    await createPackageAction(submissionData)
    setIsSubmitting(false)
    onComplete()
  }

  const addSession = () => {
    setFormData({
      ...formData,
      benefits: [...formData.benefits, { 
        benefitType: "service_allowance" as const, 
        value: 1, 
        targetScope: "all" as "all" | "category" | "service",
        serviceId: undefined,
        categoryId: undefined
      }]
    })
  }

  const removeSession = (index: number) => {
    setFormData({
      ...formData,
      benefits: formData.benefits.filter((_, i) => i !== index)
    })
  }

  const updateSession = (index: number, val: number) => {
    const newBenefits = [...formData.benefits]
    newBenefits[index] = { ...newBenefits[index], value: val }
    setFormData({ ...formData, benefits: newBenefits })
  }

  const steps: WizardStep[] = [
    {
      id: "basic",
      title: "Package Details",
      description: "Name your package and set its price.",
      isValid: formData.name.length > 0 && formData.price >= 0,
      content: (
        <div className="space-y-6">
          <div className="space-y-2">
            <Label className="text-white/80">Package Name *</Label>
            <Input 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. 5x Signature Facial Bundle"
              className="bg-white/[0.03] border-white/10 text-white"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-white/80">Description</Label>
            <Textarea 
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the package..."
              className="bg-white/[0.03] border-white/10 text-white min-h-[100px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-6">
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
            <div className="space-y-2">
              <Label className="text-white/80">Validity (Days)</Label>
              <Input 
                type="number"
                value={formData.validityDays}
                onChange={(e) => setFormData({ ...formData, validityDays: Number(e.target.value) })}
                className="bg-white/[0.03] border-white/10 text-white"
                min={1}
              />
            </div>
          </div>
        </div>
      )
    },
    {
      id: "sessions",
      title: "Included Sessions",
      description: "Define how many sessions are included in this package.",
      isValid: formData.benefits.length > 0 && formData.benefits.every(b => b.value > 0),
      content: (
        <div className="space-y-6">
          {formData.benefits.map((benefit, index) => (
            <div key={index} className="flex flex-col gap-4 bg-white/[0.02] border border-white/5 p-4 rounded-xl">
              <div className="flex gap-4 items-end">
                <div className="flex-1 space-y-2">
                  <Label className="text-white/80">Applies To</Label>
                  <Select 
                    value={benefit.targetScope || "all"} 
                    onValueChange={(val) => {
                      const newBenefits = [...formData.benefits]
                      newBenefits[index] = { ...newBenefits[index], targetScope: val as any, serviceId: undefined, categoryId: undefined }
                      setFormData({ ...formData, benefits: newBenefits })
                    }}
                  >
                    <SelectTrigger className="bg-white/[0.03] border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1A1A1A] border-white/10">
                      <SelectItem value="all">All Services</SelectItem>
                      <SelectItem value="category">Specific Category</SelectItem>
                      <SelectItem value="service">Specific Service</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {benefit.targetScope === "category" && (
                  <div className="flex-1 space-y-2">
                     <Select 
                       value={benefit.categoryId || ""}
                       onValueChange={(val) => {
                         const newBenefits = [...formData.benefits]
                         newBenefits[index] = { ...newBenefits[index], categoryId: val || undefined }
                         setFormData({ ...formData, benefits: newBenefits })
                       }}
                     >
                       <SelectTrigger className="bg-white/[0.03] border-white/10 text-white">
                         <SelectValue placeholder="Choose a category" />
                       </SelectTrigger>
                       <SelectContent className="bg-[#1A1A1A] border-white/10">
                         <SelectItem value="cat_hair">Hair Styling</SelectItem>
                         <SelectItem value="cat_massage">Massage Therapy</SelectItem>
                       </SelectContent>
                     </Select>
                  </div>
                )}

                {benefit.targetScope === "service" && (
                  <div className="flex-1 space-y-2">
                     <Select 
                       value={benefit.serviceId || ""}
                       onValueChange={(val) => {
                         const newBenefits = [...formData.benefits]
                         newBenefits[index] = { ...newBenefits[index], serviceId: val || undefined }
                         setFormData({ ...formData, benefits: newBenefits })
                       }}
                     >
                       <SelectTrigger className="bg-white/[0.03] border-white/10 text-white">
                         <SelectValue placeholder="Choose a service" />
                       </SelectTrigger>
                       <SelectContent className="bg-[#1A1A1A] border-white/10">
                         <SelectItem value="svc_cut">Women's Haircut</SelectItem>
                         <SelectItem value="svc_color">Full Color</SelectItem>
                       </SelectContent>
                     </Select>
                  </div>
                )}

                <div className="w-32 space-y-2">
                  <Label className="text-white/80">Quantity</Label>
                  <Input 
                    type="number"
                    value={benefit.value}
                    onChange={(e) => updateSession(index, Number(e.target.value))}
                    className="bg-white/[0.03] border-white/10 text-white"
                    min={1}
                  />
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeSession(index)} className="text-white/40 hover:text-red-400 mb-[2px]">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}

          <Button variant="outline" onClick={addSession} className="w-full border-dashed border-white/20 hover:bg-white/5"> <Plus className="w-4 h-4 mr-2" />
            Add Session Type
          </Button>
        </div>
      )
    },
    {
      id: "review",
      title: "Review",
      description: "Review your package before saving.",
      isValid: true,
      content: (
        <div className="space-y-6 bg-white/[0.02] border border-white/5 rounded-xl p-6">
          <div className="flex justify-between border-b border-white/5 pb-4">
            <span className="text-white/60">Name</span>
            <span className="text-white font-medium">{formData.name}</span>
          </div>
          <div className="flex justify-between border-b border-white/5 pb-4">
            <span className="text-white/60">Total Sessions</span>
            <span className="text-white font-medium">
              {formData.benefits.reduce((sum, b) => sum + b.value, 0)}
            </span>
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
      title="Create New Package"
      steps={steps}
      onComplete={handleComplete}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    />
  )
}
