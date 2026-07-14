"use client"

import { useState } from "react"
import { CatalogCreateWizard, type WizardStep } from "../shared/catalog-create-wizard"
import { createGiftCardAction } from "../../actions/gift-card.actions"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"
import { addDays, format } from "date-fns"

interface GiftCardCreateWizardProps {
  onComplete: () => void
  onCancel: () => void
}

function generateCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let code = ""
  for (let i = 0; i < 12; i++) {
    if (i > 0 && i % 4 === 0) code += "-"
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

export function GiftCardCreateWizard({ onComplete, onCancel }: GiftCardCreateWizardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Default to 1 year expiration
  const defaultExpiry = addDays(new Date(), 365).toISOString().split("T")[0]
  
  const [formData, setFormData] = useState({
    code: generateCode(),
    originalValue: 50,
    expiresAt: defaultExpiry,
    recipientName: "",
    recipientEmail: "",
    message: ""
  })

  const handleComplete = async () => {
    setIsSubmitting(true)
    const submissionData = {
      ...formData,
      expiresAt: formData.expiresAt ? new Date(formData.expiresAt).toISOString() : undefined,
    }
    await createGiftCardAction(submissionData)
    setIsSubmitting(false)
    onComplete()
  }

  const handleRegenerateCode = () => {
    setFormData({ ...formData, code: generateCode() })
  }

  const steps: WizardStep[] = [
    {
      id: "value",
      title: "Value & Code",
      description: "Set the value and generate a unique code.",
      isValid: formData.code.length > 0 && formData.originalValue > 0,
      content: (
        <div className="space-y-6">
          <div className="space-y-2">
            <Label className="text-adu-text">Gift Card Code *</Label>
            <div className="flex gap-2">
              <Input 
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="bg-adu-surface border-adu-border text-adu-text font-mono tracking-wider uppercase"
              />
              <Button variant="outline" onClick={handleRegenerateCode} className="shrink-0 border-adu-border hover:bg-adu-surface-hover"> <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-adu-text">Value *</Label>
              <Input 
                type="number"
                value={formData.originalValue}
                onChange={(e) => setFormData({ ...formData, originalValue: Number(e.target.value) })}
                className="bg-adu-surface border-adu-border text-adu-text font-medium text-lg"
                min={1}
                step={1}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-adu-text">Expiration Date</Label>
              <Input 
                type="date"
                value={formData.expiresAt}
                onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                className="bg-adu-surface border-adu-border text-adu-text [color-scheme:dark]"
              />
              <p className="text-caption1 text-adu-text-muted">Leave blank for no expiration</p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "recipient",
      title: "Recipient Details",
      description: "Who is this gift card for? (Optional)",
      isValid: true,
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-adu-text">Recipient Name</Label>
              <Input 
                value={formData.recipientName}
                onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
                placeholder="e.g. Jane Doe"
                className="bg-adu-surface border-adu-border text-adu-text"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-adu-text">Recipient Email</Label>
              <Input 
                type="email"
                value={formData.recipientEmail}
                onChange={(e) => setFormData({ ...formData, recipientEmail: e.target.value })}
                placeholder="jane@example.com"
                className="bg-adu-surface border-adu-border text-adu-text"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-adu-text">Personal Message</Label>
            <Textarea 
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Happy Birthday!..."
              className="bg-adu-surface border-adu-border text-adu-text min-h-[100px]"
            />
          </div>
        </div>
      )
    },
    {
      id: "review",
      title: "Review",
      description: "Review the details before issuing.",
      isValid: true,
      content: (
        <div className="space-y-6 bg-adu-surface border border-adu-border rounded-xl p-6">
          <div className="flex justify-between border-b border-adu-border pb-4">
            <span className="text-adu-text-secondary">Code</span>
            <span className="text-adu-text font-mono tracking-wider">{formData.code}</span>
          </div>
          <div className="flex justify-between border-b border-adu-border pb-4">
            <span className="text-adu-text-secondary">Value</span>
            <span className="text-emerald-400 font-medium text-lg">${formData.originalValue.toFixed(2)}</span>
          </div>
          <div className="flex justify-between pb-2">
            <span className="text-adu-text-secondary">To</span>
            <span className="text-adu-text font-medium">{formData.recipientName || "—"}</span>
          </div>
        </div>
      )
    }
  ]

  return (
    <CatalogCreateWizard
      title="Issue Gift Card"
      steps={steps}
      onComplete={handleComplete}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    />
  )
}
