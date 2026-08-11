"use client"

import { useState } from "react"
import { CatalogCreateWizard, type WizardStep } from "../shared/catalog-create-wizard"
import { createProductAction } from "../../actions/product.actions"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"

interface ProductCreateWizardProps {
  onComplete: () => void
  onCancel: () => void
}

export function ProductCreateWizard({ onComplete, onCancel }: ProductCreateWizardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: 0,
    costPrice: 0,
    sku: "",
    barcode: "",
    brand: "",
    supplier: "",
    trackInventory: true,
    commissionEnabled: true,
    isTaxable: true,
    isActive: true,
  })

  const handleComplete = async () => {
    setIsSubmitting(true)
    await createProductAction(formData)
    setIsSubmitting(false)
    onComplete()
  }

  const steps: WizardStep[] = [
    {
      id: "basic",
      title: "Basic Details",
      description: "Name your product and provide basic info.",
      isValid: formData.name.length > 0,
      content: (
        <div className="space-y-6">
          <div className="space-y-2">
            <Label className="text-adu-text">Product Name *</Label>
            <Input 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Daily Moisture Shampoo 500ml"
              className="bg-adu-surface border-adu-border text-adu-text"
            />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-adu-text">Brand</Label>
              <Input 
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                placeholder="e.g. L'Oreal"
                className="bg-adu-surface border-adu-border text-adu-text"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-adu-text">Supplier</Label>
              <Input 
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                placeholder="e.g. Beauty Dist. Co."
                className="bg-adu-surface border-adu-border text-adu-text"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-adu-text">Description</Label>
            <Textarea 
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the product..."
              className="bg-adu-surface border-adu-border text-adu-text min-h-[100px]"
            />
          </div>
        </div>
      )
    },
    {
      id: "inventory",
      title: "Inventory & Identification",
      description: "SKU and barcode details for tracking.",
      isValid: true,
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-adu-text">SKU (Stock Keeping Unit)</Label>
              <Input 
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="e.g. SHAMP-500-DMS"
                className="bg-adu-surface border-adu-border text-adu-text uppercase"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-adu-text">Barcode (UPC/EAN)</Label>
              <Input 
                value={formData.barcode}
                onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                placeholder="Scan or enter barcode"
                className="bg-adu-surface border-adu-border text-adu-text"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-adu-surface border border-adu-border rounded-xl mt-6">
            <div>
              <Label className="text-adu-text">Track Inventory</Label>
              <p className="text-body2 text-adu-text-secondary">Keep track of stock levels for this product.</p>
            </div>
            <Switch 
              checked={formData.trackInventory}
              onCheckedChange={(checked) => setFormData({ ...formData, trackInventory: checked })}
            />
          </div>
        </div>
      )
    },
    {
      id: "pricing",
      title: "Pricing",
      description: "Set retail and cost prices.",
      isValid: formData.price >= 0 && formData.costPrice >= 0,
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-adu-text">Cost Price</Label>
              <Input 
                type="number"
                value={formData.costPrice}
                onChange={(e) => setFormData({ ...formData, costPrice: Number(e.target.value) })}
                className="bg-adu-surface border-adu-border text-adu-text"
                min={0}
                step={0.01}
              />
              <p className="text-caption1 text-adu-text-muted">Your cost to purchase</p>
            </div>
            <div className="space-y-2">
              <Label className="text-adu-text">Retail Price *</Label>
              <Input 
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="bg-adu-surface border-adu-border text-adu-text"
                min={0}
                step={0.01}
              />
              <p className="text-caption1 text-adu-text-muted">Selling price to customers</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-adu-surface border border-adu-border rounded-xl">
            <div>
              <Label className="text-adu-text">Charge Tax on this Product</Label>
              <p className="text-body2 text-adu-text-secondary">Apply standard sales tax to this item.</p>
            </div>
            <Switch 
              checked={formData.isTaxable}
              onCheckedChange={(checked) => setFormData({ ...formData, isTaxable: checked })}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-adu-surface border border-adu-border rounded-xl mt-4">
            <div>
              <Label className="text-adu-text">Enable Staff Commissions</Label>
              <p className="text-body2 text-adu-text-secondary">Staff can earn commission on selling this product.</p>
            </div>
            <Switch 
              checked={formData.commissionEnabled}
              onCheckedChange={(checked) => setFormData({ ...formData, commissionEnabled: checked })}
            />
          </div>
        </div>
      )
    },
    {
      id: "review",
      title: "Review",
      description: "Review your product before saving.",
      isValid: true,
      content: (
        <div className="space-y-6 bg-adu-surface border border-adu-border rounded-xl p-6">
          <div className="flex justify-between border-b border-adu-border pb-4">
            <span className="text-adu-text-secondary">Name</span>
            <span className="text-adu-text font-medium">{formData.name}</span>
          </div>
          <div className="flex justify-between border-b border-adu-border pb-4">
            <span className="text-adu-text-secondary">SKU</span>
            <span className="text-adu-text font-medium">{formData.sku || "—"}</span>
          </div>
          <div className="flex justify-between border-b border-adu-border pb-4">
            <span className="text-adu-text-secondary">Inventory</span>
            <span className="text-adu-text font-medium">{formData.trackInventory ? "Tracked" : "Not Tracked"}</span>
          </div>
          <div className="flex justify-between border-b border-adu-border pb-4">
            <span className="text-adu-text-secondary">Retail Price</span>
            <span className="text-adu-text font-medium">${formData.price.toFixed(2)}</span>
          </div>
          <div className="flex justify-between pb-2">
            <span className="text-adu-text-secondary">Margin</span>
            <span className="text-adu-success/70 font-medium">
              {formData.costPrice > 0 
                ? `${(((formData.price - formData.costPrice) / formData.price) * 100).toFixed(1)}%`
                : "100%"}
            </span>
          </div>
        </div>
      )
    }
  ]

  return (
    <CatalogCreateWizard
      title="Setup Product Template"
      steps={steps}
      onComplete={handleComplete}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    />
  )
}
