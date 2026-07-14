"use client"

import { useState } from "react"
import { CatalogCreateWizard, type WizardStep } from "../shared/catalog-create-wizard"
import { createMembershipAction } from "../../actions/membership.actions"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Plus, Trash2 } from "lucide-react"

interface MembershipCreateWizardProps {
  onComplete: () => void
  onCancel: () => void
}

export function MembershipCreateWizard({ onComplete, onCancel }: MembershipCreateWizardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: 0,
    billingCycle: "monthly",
    benefits: [] as Array<{ 
      benefitType: "service_allowance" | "discount" | "wallet_credit", 
      value: number,
      targetScope?: "all" | "service" | "category",
      serviceId?: string,
      categoryId?: string
    }>
  })

  const handleComplete = async () => {
    setIsSubmitting(true)
    await createMembershipAction(formData)
    setIsSubmitting(false)
    onComplete()
  }

  const addBenefit = () => {
    setFormData({
      ...formData,
      benefits: [...formData.benefits, { benefitType: "discount", value: 10, targetScope: "all" }]
    })
  }

  const removeBenefit = (index: number) => {
    setFormData({
      ...formData,
      benefits: formData.benefits.filter((_, i) => i !== index)
    })
  }

  const updateBenefit = (index: number, field: string, val: any) => {
    const newBenefits = [...formData.benefits]
    newBenefits[index] = { ...newBenefits[index], [field]: val }
    setFormData({ ...formData, benefits: newBenefits })
  }

  const steps: WizardStep[] = [
    {
      id: "basic",
      title: "Basic Details",
      description: "Name your membership and describe its value.",
      isValid: formData.name.length > 0,
      content: (
        <div className="space-y-6">
          <div className="space-y-2">
            <Label className="text-adu-text">Membership Name *</Label>
            <Input 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. VIP Wellness Club"
              className="bg-adu-surface border-adu-border text-adu-text"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-adu-text">Description</Label>
            <Textarea 
              value={formData.description || ""}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the perks..."
              className="bg-adu-surface border-adu-border text-adu-text min-h-[100px]"
            />
          </div>
        </div>
      )
    },
    {
      id: "pricing",
      title: "Pricing & Billing",
      description: "Set how much and how often members are billed.",
      isValid: formData.price >= 0,
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-adu-text">Billing Cycle</Label>
              <Select 
                value={formData.billingCycle} 
                onValueChange={(val) => setFormData({ ...formData, billingCycle: val as string })}
              >
                <SelectTrigger className="bg-adu-surface border-adu-border text-adu-text">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-adu-surface border-adu-border">
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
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
        </div>
      )
    },
    {
      id: "benefits",
      title: "Benefits",
      description: "Define what members get with this subscription.",
      isValid: true,
      content: (
        <div className="space-y-6">
          {formData.benefits.map((benefit, index) => (
            <div key={index} className="bg-adu-surface border border-adu-border p-4 rounded-xl space-y-4">
              <div className="flex gap-4 items-end">
                <div className="flex-1 space-y-2">
                  <Label className="text-adu-text">Benefit Type</Label>
                  <Select 
                    value={benefit.benefitType} 
                    onValueChange={(val) => updateBenefit(index, "benefitType", val)}
                  >
                    <SelectTrigger className="bg-adu-surface border-adu-border text-adu-text">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-adu-surface border-adu-border">
                      <SelectItem value="discount">Discount %</SelectItem>
                      <SelectItem value="service_allowance">Service Allowance (Count)</SelectItem>
                      <SelectItem value="wallet_credit">Wallet Credit ($)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-32 space-y-2">
                  <Label className="text-adu-text">Value</Label>
                  <Input 
                    type="number"
                    value={benefit.value}
                    onChange={(e) => updateBenefit(index, "value", Number(e.target.value))}
                    className="bg-adu-surface border-adu-border text-adu-text"
                    min={1}
                  />
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeBenefit(index)} className="text-adu-text-muted hover:text-red-400 mb-[2px]">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              {benefit.benefitType !== "wallet_credit" && (
                <div className="flex gap-4 items-end pt-4 border-t border-adu-border">
                  <div className="w-1/3 space-y-2">
                    <Label className="text-adu-text">Applies To</Label>
                    <Select 
                      value={benefit.targetScope || "all"} 
                      onValueChange={(val) => {
                        const newBenefits = [...formData.benefits]
                        newBenefits[index] = { ...newBenefits[index], targetScope: val as any, serviceId: undefined, categoryId: undefined }
                        setFormData({ ...formData, benefits: newBenefits })
                      }}
                    >
                      <SelectTrigger className="bg-adu-surface border-adu-border text-adu-text">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-adu-surface border-adu-border">
                        <SelectItem value="all">All Services</SelectItem>
                        <SelectItem value="category">Specific Category</SelectItem>
                        <SelectItem value="service">Specific Service</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {benefit.targetScope === "category" && (
                    <div className="flex-1 space-y-2">
                       <Label className="text-adu-text">Select Category</Label>
                       <Select 
                         value={benefit.categoryId || ""}
                         onValueChange={(val) => updateBenefit(index, "categoryId", val)}
                       >
                         <SelectTrigger className="bg-adu-surface border-adu-border text-adu-text">
                           <SelectValue placeholder="Choose a category" />
                         </SelectTrigger>
                         <SelectContent className="bg-adu-surface border-adu-border">
                           <SelectItem value="cat_hair">Hair Styling</SelectItem>
                           <SelectItem value="cat_massage">Massage Therapy</SelectItem>
                         </SelectContent>
                       </Select>
                    </div>
                  )}

                  {benefit.targetScope === "service" && (
                    <div className="flex-1 space-y-2">
                       <Label className="text-adu-text">Select Service</Label>
                       <Select 
                         value={benefit.serviceId || ""}
                         onValueChange={(val) => updateBenefit(index, "serviceId", val)}
                       >
                         <SelectTrigger className="bg-adu-surface border-adu-border text-adu-text">
                           <SelectValue placeholder="Choose a service" />
                         </SelectTrigger>
                         <SelectContent className="bg-adu-surface border-adu-border">
                           <SelectItem value="svc_cut">Women's Haircut</SelectItem>
                           <SelectItem value="svc_color">Full Color</SelectItem>
                         </SelectContent>
                       </Select>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          <Button variant="outline" onClick={addBenefit} className="w-full border-dashed border-adu-border hover:bg-adu-surface-hover"> <Plus className="w-4 h-4 mr-2" />
            Add Benefit
          </Button>
        </div>
      )
    },
    {
      id: "review",
      title: "Review",
      description: "Review your membership before saving.",
      isValid: true,
      content: (
        <div className="space-y-6 bg-adu-surface border border-adu-border rounded-xl p-6">
          <div className="flex justify-between border-b border-adu-border pb-4">
            <span className="text-adu-text-secondary">Name</span>
            <span className="text-adu-text font-medium">{formData.name}</span>
          </div>
          <div className="flex justify-between border-b border-adu-border pb-4">
            <span className="text-adu-text-secondary">Billing</span>
            <span className="text-adu-text font-medium capitalize">{formData.billingCycle}</span>
          </div>
          <div className="flex justify-between border-b border-adu-border pb-4">
            <span className="text-adu-text-secondary">Price</span>
            <span className="text-adu-text font-medium">${formData.price.toFixed(2)}</span>
          </div>
          <div className="flex justify-between pb-2">
            <span className="text-adu-text-secondary">Benefits</span>
            <span className="text-adu-text font-medium">{formData.benefits.length} included</span>
          </div>
        </div>
      )
    }
  ]

  return (
    <CatalogCreateWizard
      title="Create New Membership"
      steps={steps}
      onComplete={handleComplete}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    />
  )
}
