"use client"

import * as React from "react"
import { useState } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { createCustomerAction } from "../actions/customer.actions"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface CreateCustomerSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: (customer?: any) => void
}

export function CreateCustomerSheet({ open, onOpenChange, onSuccess }: CreateCustomerSheetProps) {
  const [saving, setSaving] = useState(false)
  
  // Basic Info
  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [telephone, setTelephone] = useState("")
  const [email, setEmail] = useState("")
  const [gender, setGender] = useState<any>("")
  const [dateOfBirth, setDateOfBirth] = useState("")

  // Address
  const [addressLine1, setAddressLine1] = useState("")
  const [addressLine2, setAddressLine2] = useState("")
  const [city, setCity] = useState("")
  const [state, setState] = useState("")
  const [postalCode, setPostalCode] = useState("")
  const [country, setCountry] = useState("")

  // Notifications
  const [acceptsMarketingEmail, setAcceptsMarketingEmail] = useState(false)
  const [acceptsMarketingSms, setAcceptsMarketingSms] = useState(false)

  const handleSave = async () => {
    if (!fullName.trim() || !phone.trim()) {
      toast.error("Name and Phone are required")
      return
    }

    setSaving(true)
    const res = await createCustomerAction({
      fullName,
      phone,
      telephone: telephone || null,
      email: email || null,
      gender: gender || null,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      addressLine1: addressLine1 || null,
      addressLine2: addressLine2 || null,
      city: city || null,
      state: state || null,
      postalCode: postalCode || null,
      country: country || null,
      acceptsMarketingEmail,
      acceptsMarketingSms,
      source: "walk_in",
    })
    
    setSaving(false)
    if (res.success) {
      toast.success("Client added successfully")
      onSuccess?.(res.data)
      onOpenChange(false)
      // Reset form
      setFullName("")
      setPhone("")
      setEmail("")
    } else {
      toast.error(res.error || "Failed to create client")
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="bg-adu-background border-l border-white/15 text-white sm:max-w-md w-[400px] flex flex-col p-0">
        <div className="p-6 pb-4 border-b border-white/15">
          <SheetTitle className="text-lg font-semibold text-white">Add New Client</SheetTitle>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <Tabs defaultValue="basic" className="w-full h-full flex flex-col">
            <div className="px-6 pt-4">
              <TabsList className="grid w-full grid-cols-3 bg-white/[0.04]">
                <TabsTrigger value="basic">Basic</TabsTrigger>
                <TabsTrigger value="address">Address</TabsTrigger>
                <TabsTrigger value="notifications">Settings</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="basic" className="p-6 space-y-4 outline-none">
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Full Name *</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. John Doe" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Mobile Number *</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 234 567 8900" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Telephone</Label>
                <Input value={telephone} onChange={(e) => setTelephone(e.target.value)} placeholder="Home or Work" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Email</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Date of Birth</Label>
                <Input type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} className="bg-white/[0.04] border-white/15 [color-scheme:dark]" />
              </div>
            </TabsContent>

            <TabsContent value="address" className="p-6 space-y-4 outline-none">
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Address Line 1</Label>
                <Input value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} placeholder="Street address" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Address Line 2</Label>
                <Input value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} placeholder="Apt, Suite, etc." className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-adu-text-muted">City</Label>
                  <Input value={city} onChange={(e) => setCity(e.target.value)} className="bg-white/[0.04] border-white/15" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-adu-text-muted">State</Label>
                  <Input value={state} onChange={(e) => setState(e.target.value)} className="bg-white/[0.04] border-white/15" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-adu-text-muted">Postal Code</Label>
                  <Input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="bg-white/[0.04] border-white/15" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-adu-text-muted">Country</Label>
                  <Input value={country} onChange={(e) => setCountry(e.target.value)} className="bg-white/[0.04] border-white/15" />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="notifications" className="p-6 space-y-4 outline-none">
              <div className="flex items-center justify-between p-3 border border-white/15 rounded-[20px] bg-white/[0.02]">
                <div className="space-y-0.5">
                  <Label className="text-sm">Marketing Emails</Label>
                  <p className="text-xs text-adu-text-muted">Client accepts promotional emails</p>
                </div>
                <input type="checkbox" checked={acceptsMarketingEmail} onChange={(e) => setAcceptsMarketingEmail(e.target.checked)} className="h-4 w-4 rounded border-white/[0.16] bg-black/50 accent-white" />
              </div>
              <div className="flex items-center justify-between p-3 border border-white/15 rounded-[20px] bg-white/[0.02]">
                <div className="space-y-0.5">
                  <Label className="text-sm">Marketing SMS</Label>
                  <p className="text-xs text-adu-text-muted">Client accepts promotional texts</p>
                </div>
                <input type="checkbox" checked={acceptsMarketingSms} onChange={(e) => setAcceptsMarketingSms(e.target.checked)} className="h-4 w-4 rounded border-white/[0.16] bg-black/50 accent-white" />
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        <div className="p-6 border-t border-white/15 flex justify-end gap-3 bg-adu-background">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="border-white/15 text-white hover:bg-white/[0.04]">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || !fullName.trim() || !phone.trim()} className="bg-white hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed !">
            {saving ? "Saving..." : "Save Client"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
