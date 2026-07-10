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
            <Label className="text-white/80">Product Name *</Label>
            <Input 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Daily Moisture Shampoo 500ml"
              className="bg-white/[0.03] border-white/10 text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-white/80">Brand</Label>
              <Input 
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                placeholder="e.g. L'Oreal"
                className="bg-white/[0.03] border-white/10 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white/80">Supplier</Label>
              <Input 
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                placeholder="e.g. Beauty Dist. Co."
                className="bg-white/[0.03] border-white/10 text-white"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-white/80">Description</Label>
            <Textarea 
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the product..."
              className="bg-white/[0.03] border-white/10 text-white min-h-[100px]"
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
              <Label className="text-white/80">SKU (Stock Keeping Unit)</Label>
              <Input 
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="e.g. SHAMP-500-DMS"
                className="bg-white/[0.03] border-white/10 text-white uppercase"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white/80">Barcode (UPC/EAN)</Label>
              <Input 
                value={formData.barcode}
                onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                placeholder="Scan or enter barcode"
                className="bg-white/[0.03] border-white/10 text-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-xl mt-6">
            <div>
              <Label className="text-white">Track Inventory</Label>
              <p className="text-body2 text-white/50">Keep track of stock levels for this product.</p>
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
              <Label className="text-white/80">Cost Price</Label>
              <Input 
                type="number"
                value={formData.costPrice}
                onChange={(e) => setFormData({ ...formData, costPrice: Number(e.target.value) })}
                className="bg-white/[0.03] border-white/10 text-white"
                min={0}
                step={0.01}
              />
              <p className="text-caption1 text-white/40">Your cost to purchase</p>
            </div>
            <div className="space-y-2">
              <Label className="text-white/80">Retail Price *</Label>
              <Input 
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="bg-white/[0.03] border-white/10 text-white"
                min={0}
                step={0.01}
              />
              <p className="text-caption1 text-white/40">Selling price to customers</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-xl">
            <div>
              <Label className="text-white">Charge Tax on this Product</Label>
              <p className="text-body2 text-white/50">Apply standard sales tax to this item.</p>
            </div>
            <Switch 
              checked={formData.isTaxable}
              onCheckedChange={(checked) => setFormData({ ...formData, isTaxable: checked })}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-xl mt-4">
            <div>
              <Label className="text-white">Enable Staff Commissions</Label>
              <p className="text-body2 text-white/50">Staff can earn commission on selling this product.</p>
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
        <div className="space-y-6 bg-white/[0.02] border border-white/5 rounded-xl p-6">
          <div className="flex justify-between border-b border-white/5 pb-4">
            <span className="text-white/60">Name</span>
            <span className="text-white font-medium">{formData.name}</span>
          </div>
          <div className="flex justify-between border-b border-white/5 pb-4">
            <span className="text-white/60">SKU</span>
            <span className="text-white font-medium">{formData.sku || "—"}</span>
          </div>
          <div className="flex justify-between border-b border-white/5 pb-4">
            <span className="text-white/60">Inventory</span>
            <span className="text-white font-medium">{formData.trackInventory ? "Tracked" : "Not Tracked"}</span>
          </div>
          <div className="flex justify-between border-b border-white/5 pb-4">
            <span className="text-white/60">Retail Price</span>
            <span className="text-white font-medium">${formData.price.toFixed(2)}</span>
          </div>
          <div className="flex justify-between pb-2">
            <span className="text-white/60">Margin</span>
            <span className="text-emerald-400 font-medium">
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
      title="Create Retail Product"
      steps={steps}
      onComplete={handleComplete}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    />
  )
}
