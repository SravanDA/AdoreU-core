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
  const [bookingColor, setBookingColor] = useState("var(--adu-periwinkle)") // Default indigo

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
      setBookingColor("var(--adu-periwinkle)")
    } else {
      setTempId(crypto.randomUUID())
    }
  }, [open])

  const handleSave = async () => {
    if (!fullName.trim()) return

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
      <SheetContent side="right" className="bg-adu-background text-adu-text sm:max-w-md w-[400px] flex flex-col p-0">
        <div className="p-6 pb-4 border-b border-adu-border">
          <SheetTitle className="text-lg font-medium text-adu-text">Add Team Member</SheetTitle>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <Tabs defaultValue="basic" className="w-full h-full flex flex-col">
            <div className="px-6 pt-4">
              <TabsList className="grid w-full grid-cols-2 bg-adu-surface">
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
                    className="w-5 h-5 rounded-[12px] border-adu-border bg-adu-surface"
                  />
                  <p className="text-xs text-adu-text-muted">Upload a clear photo to help clients recognize you.</p>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Full Name *</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Jane Smith" className="bg-adu-surface border-adu-border" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Mobile Number</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 234 567 8900" className="bg-adu-surface border-adu-border" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Email</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@example.com" className="bg-adu-surface border-adu-border" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">System Role</Label>
                <Select value={role} onValueChange={(val: any) => setRole(val)}>
                  <SelectTrigger className="bg-adu-surface border-adu-border">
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
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Senior Stylist" className="bg-adu-surface border-adu-border" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Start Date</Label>
                <Input type="date" value={employmentStartDate} onChange={(e) => setEmploymentStartDate(e.target.value)} className="bg-adu-surface border-adu-border [color-scheme:dark]" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">End Date</Label>
                <Input type="date" value={employmentEndDate} onChange={(e) => setEmploymentEndDate(e.target.value)} className="bg-adu-surface border-adu-border [color-scheme:dark]" />
              </div>
              <div className="space-y-1 pt-2">
                <Label className="text-xs text-adu-text-muted">Calendar Color</Label>
                <div className="flex items-center gap-3 mt-1">
                  <Input type="color" value={bookingColor} onChange={(e) => setBookingColor(e.target.value)} className="w-8 h-10 p-1 bg-adu-surface border-adu-border rounded-[12px] cursor-pointer" />
                  <span className="text-sm text-adu-text-secondary">Displayed on the appointment calendar</span>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        <div className="p-6 border-t border-adu-border flex justify-end gap-3 bg-adu-background">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="border-adu-border text-adu-text hover:bg-adu-surface-hover">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || !fullName.trim()} className="hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"> {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {saving ? "Saving..." : "Save Team Member"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
