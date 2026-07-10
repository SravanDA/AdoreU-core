"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createTeamMemberAction } from "../actions/team.actions"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2 } from "lucide-react"
import { ImageCropUpload } from "@/components/ui/image-crop-upload"

// Manual Staff Creation Modal – adds a staff member directly (no invitation email)
export function StaffCreateModal({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}) {
  const [saving, setSaving] = useState(false)
  
  // Basic Info
  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<"owner"|"manager"|"receptionist"|"professional">("professional")
  const [avatarUrl, setAvatarUrl] = useState<string>("")
  const [tempId, setTempId] = useState("")

  // Employment
  const [title, setTitle] = useState("")
  const [employmentStartDate, setEmploymentStartDate] = useState("")
  const [employmentEndDate, setEmploymentEndDate] = useState("")
  const [bookingColor, setBookingColor] = useState("#4f46e5") // Default indigo

  useEffect(() => {
    if (!open) {
      // reset state on close
      setFullName("")
      setPhone("")
      setEmail("")
      setRole("professional")
      setAvatarUrl("")
      setTempId("")
      setTitle("")
      setEmploymentStartDate("")
      setEmploymentEndDate("")
      setBookingColor("#4f46e5")
    } else {
      setTempId(crypto.randomUUID())
    }
  }, [open])

  const handleSave = async () => {
    if (!fullName.trim()) {
      toast.error("Name is required")
      return
    }

    setSaving(true)
    try {
      const res = await createTeamMemberAction({
        fullName,
        email: email || undefined,
        phone: phone || undefined,
        role,
        avatarUrl: avatarUrl || undefined,
        title: title || undefined,
        employmentStartDate: employmentStartDate ? new Date(employmentStartDate) : undefined,
        employmentEndDate: employmentEndDate ? new Date(employmentEndDate) : undefined,
        bookingColor
      })

      if (res.success) {
        toast.success("Team member created")
        onCreated && onCreated()
        onOpenChange(false)
      } else {
        toast.error(res.error || "Failed to create team member")
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="bg-adu-background border-l border-white/15 text-white sm:max-w-md w-[400px] flex flex-col p-0">
        <div className="p-6 pb-4 border-b border-white/15">
          <SheetTitle className="text-lg font-semibold text-white">Add Team Member</SheetTitle>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <Tabs defaultValue="basic" className="w-full h-full flex flex-col">
            <div className="px-6 pt-4">
              <TabsList className="grid w-full grid-cols-2 bg-white/[0.04]">
                <TabsTrigger value="basic">Profile</TabsTrigger>
                <TabsTrigger value="employment">Employment</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="basic" className="p-6 space-y-4 outline-none">
              <div className="space-y-4 mb-4">
                <Label className="text-xs text-adu-text-muted">Profile Photo</Label>
                <div className="flex items-center gap-6">
                  <ImageCropUpload
                    currentUrl={avatarUrl}
                    onUploaded={setAvatarUrl}
                    onRemove={() => setAvatarUrl("")}
                    storagePath={`team-avatars/tmp_${tempId}`}
                    size="lg"
                    fallbackText={fullName || "?"}
                    className="w-16 h-16 rounded-[20px] border-white/15 bg-white/[0.02]"
                  />
                  <p className="text-xs text-adu-text-muted">Upload a clear photo to help clients recognize you.</p>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Full Name *</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Jane Smith" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Mobile Number</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 234 567 8900" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Email</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@example.com" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">System Role</Label>
                <Select value={role} onValueChange={(val: any) => setRole(val)}>
                  <SelectTrigger className="bg-white/[0.04] border-white/15">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="receptionist">Receptionist</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="owner">Owner</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>

            <TabsContent value="employment" className="p-6 space-y-4 outline-none">
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Job Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Senior Stylist" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Start Date</Label>
                <Input type="date" value={employmentStartDate} onChange={(e) => setEmploymentStartDate(e.target.value)} className="bg-white/[0.04] border-white/15 [color-scheme:dark]" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">End Date</Label>
                <Input type="date" value={employmentEndDate} onChange={(e) => setEmploymentEndDate(e.target.value)} className="bg-white/[0.04] border-white/15 [color-scheme:dark]" />
              </div>
              <div className="space-y-1 pt-2">
                <Label className="text-xs text-adu-text-muted">Calendar Color</Label>
                <div className="flex items-center gap-3 mt-1">
                  <Input type="color" value={bookingColor} onChange={(e) => setBookingColor(e.target.value)} className="w-12 h-10 p-1 bg-white/[0.04] border-white/15 rounded-[20px] cursor-pointer" />
                  <span className="text-sm text-white/70">Displayed on the appointment calendar</span>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        <div className="p-6 border-t border-white/15 flex justify-end gap-3 bg-adu-background">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="border-white/15 text-white hover:bg-white/[0.04]">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || !fullName.trim()} className="bg-white hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"> {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            {saving ? "Saving..." : "Save Team Member"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
