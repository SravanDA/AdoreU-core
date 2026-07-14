"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createServiceAction } from "../actions/service.actions"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2 } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"

interface Category {
  id: string
  name: string
}

interface CreateServiceSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: Category[]
  onSuccess?: () => void
}

export function CreateServiceSheet({ open, onOpenChange, categories, onSuccess }: CreateServiceSheetProps) {
  const [saving, setSaving] = useState(false)
  
  // Basic Info
  const [name, setName] = useState("")
  const [categoryId, setCategoryId] = useState("none")
  const [description, setDescription] = useState("")
  const [availableFor, setAvailableFor] = useState<"everyone"|"females"|"males">("everyone")
  
  // Pricing & Duration
  const [priceType, setPriceType] = useState<"fixed"|"starting_from"|"variable">("fixed")
  const [price, setPrice] = useState("")
  const [durationMinutes, setDurationMinutes] = useState("60")
  
  // Extra Time
  const [extraTimeType, setExtraTimeType] = useState<"none"|"processing"|"blocked">("none")
  const [extraTimeMinutes, setExtraTimeMinutes] = useState("")
  
  // Settings
  const [onlineBookingEnabled, setOnlineBookingEnabled] = useState(true)
  const [commissionEnabled, setCommissionEnabled] = useState(true)

  useEffect(() => {
    if (!open) {
      setName("")
      setCategoryId("none")
      setDescription("")
      setAvailableFor("everyone")
      setPriceType("fixed")
      setPrice("")
      setDurationMinutes("60")
      setExtraTimeType("none")
      setExtraTimeMinutes("")
      setOnlineBookingEnabled(true)
      setCommissionEnabled(true)
    }
  }, [open])

  const handleSave = async () => {
    if (!name.trim()) return
    if (!price || isNaN(Number(price))) return
    if (!durationMinutes || isNaN(Number(durationMinutes))) return

    setSaving(true)
    const res = await createServiceAction({
      name,
      categoryId: categoryId === "none" ? undefined : categoryId,
      description: description || undefined,
      availableFor,
      priceType,
      price: Number(price),
      durationMinutes: Number(durationMinutes),
      extraTimeType,
      extraTimeMinutes: extraTimeMinutes ? Number(extraTimeMinutes) : undefined,
      onlineBookingEnabled,
      commissionEnabled,
    })
    
    setSaving(false)
    if (res.success) {
      toast.success("Service added successfully")
      onOpenChange(false)
      if (onSuccess) onSuccess()
    } else {
      toast.error(res.error || "Failed to add service")
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="bg-adu-background text-adu-text sm:max-w-md w-[400px] flex flex-col p-0">
        <div className="p-6 pb-4 border-b border-adu-border">
          <SheetTitle className="text-lg font-semibold text-adu-text">Add New Service</SheetTitle>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <Tabs defaultValue="basic" className="w-full h-full flex flex-col">
            <div className="px-6 pt-4">
              <TabsList className="grid w-full grid-cols-3 bg-adu-surface">
                <TabsTrigger value="basic">Basic</TabsTrigger>
                <TabsTrigger value="pricing">Pricing</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="basic" className="p-6 space-y-4 outline-none">
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Service Name *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Women's Haircut" className="bg-adu-surface border-adu-border" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Category</Label>
                <Select value={categoryId} onValueChange={(val: any) => setCategoryId(val)}>
                  <SelectTrigger className="bg-adu-surface border-adu-border">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No category</SelectItem>
                    {categories.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Available For</Label>
                <Select value={availableFor} onValueChange={(val: any) => setAvailableFor(val)}>
                  <SelectTrigger className="bg-adu-surface border-adu-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="everyone">Everyone</SelectItem>
                    <SelectItem value="females">Females Only</SelectItem>
                    <SelectItem value="males">Males Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Description</Label>
                <Textarea value={description} onChange={(e) => setDescription(e.target.value)} className="bg-adu-surface border-adu-border resize-none h-24" />
              </div>
            </TabsContent>

            <TabsContent value="pricing" className="p-6 space-y-4 outline-none">
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Pricing Type</Label>
                <Select value={priceType} onValueChange={(val: any) => setPriceType(val)}>
                  <SelectTrigger className="bg-adu-surface border-adu-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixed">Fixed Price</SelectItem>
                    <SelectItem value="starting_from">Starting From</SelectItem>
                    <SelectItem value="variable">Varies</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Price *</Label>
                <Input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" className="bg-adu-surface border-adu-border" />
              </div>
              
              <div className="pt-4 border-t border-adu-border space-y-4">
                <div className="space-y-1">
                  <Label className="text-xs text-adu-text-muted">Duration (Minutes) *</Label>
                  <Input type="number" step="5" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} className="bg-adu-surface border-adu-border" />
                </div>
                
                <div className="space-y-1">
                  <Label className="text-xs text-adu-text-muted">Extra Time Type</Label>
                  <Select value={extraTimeType} onValueChange={(val: any) => setExtraTimeType(val)}>
                    <SelectTrigger className="bg-adu-surface border-adu-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="processing">Processing Time</SelectItem>
                      <SelectItem value="blocked">Blocked Time</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {extraTimeType !== "none" && (
                  <div className="space-y-1">
                    <Label className="text-xs text-adu-text-muted">Extra Time (Minutes)</Label>
                    <Input type="number" step="5" value={extraTimeMinutes} onChange={(e) => setExtraTimeMinutes(e.target.value)} className="bg-adu-surface border-adu-border" />
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="settings" className="p-6 space-y-4 outline-none">
              <div className="flex items-center justify-between p-3 border border-adu-border rounded-[20px] bg-adu-surface">
                <div className="space-y-0.5">
                  <Label className="text-sm">Online Appointment</Label>
                  <p className="text-xs text-adu-text-muted">Allow customers to schedule this online</p>                </div>
                <input type="checkbox" checked={onlineBookingEnabled} onChange={(e) => setOnlineBookingEnabled(e.target.checked)} className="h-4 w-4 rounded border-adu-border bg-adu-background/50 accent-white" />
              </div>
              <div className="flex items-center justify-between p-3 border border-adu-border rounded-[20px] bg-adu-surface">
                <div className="space-y-0.5">
                  <Label className="text-sm">Commission Enabled</Label>
                  <p className="text-xs text-adu-text-muted">Team Member earns commission on this service</p>
                </div>
                <input type="checkbox" checked={commissionEnabled} onChange={(e) => setCommissionEnabled(e.target.checked)} className="h-4 w-4 rounded border-adu-border bg-adu-background/50 accent-white" />
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        <div className="p-6 border-t border-adu-border flex justify-end gap-3 bg-adu-background">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="border-adu-border text-adu-text hover:bg-adu-surface-hover">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || !name.trim() || !price || isNaN(Number(price)) || !durationMinutes || isNaN(Number(durationMinutes))} className="hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"> {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            {saving ? "Saving..." : "Save Service"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
