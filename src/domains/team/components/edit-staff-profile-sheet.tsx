"use client"

import { useState } from "react"
import { updateTeamMemberAction } from "../actions/team.actions"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { ImageCropUpload } from "@/components/ui/image-crop-upload"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  staffId: string
  profile: any
  onSaved: () => void
}

export function EditStaffProfileSheet({ open, onOpenChange, staffId, profile, onSaved }: Props) {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState({
    employmentType: profile.employmentType || "FULL_TIME",
    joiningDate: profile.joiningDate ? new Date(profile.joiningDate).toISOString().split('T')[0] : "",
    dateOfBirth: profile.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().split('T')[0] : "",
    bio: profile.bio || "",
    communicationPreference: profile.communicationPreference || "none",
    emergencyContactName: profile.emergencyContactName || "",
    emergencyContactPhone: profile.emergencyContactPhone || "",
    internalNotes: profile.internalNotes || "",
  })

  async function handleSave() {
    setLoading(true)
    const payload = {
      ...data,
      joiningDate: data.joiningDate ? new Date(data.joiningDate) : null,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
    }
    
    const res = await updateTeamMemberAction(staffId, payload)
    setLoading(false)

    if (res.success) {
      toast.success("Profile updated successfully")
      onSaved()
      onOpenChange(false)
    } else {
      toast.error(res.error || "Failed to update profile")
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false} className="fixed inset-0 flex flex-row gap-0 h-full outline-none bg-transparent p-0 justify-end !w-full">
        <div className="sm:max-w-md w-full overflow-y-auto h-full flex flex-col p-0 bg-adu-background shadow-2xl relative">
        <div className="p-8 pb-4">
          <SheetHeader>
            <SheetTitle className="text-body font-medium text-adu-text tracking-wide">Edit Professional Profile</SheetTitle>
            <SheetDescription className="text-caption text-adu-text-secondary">
              Update core operational and HR details for {profile.fullName}.
            </SheetDescription>
          </SheetHeader>
        </div>

        <div className="p-8 space-y-8 pt-4">
          
          <div className="space-y-6">
            <h3 className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest border-b border-adu-border pb-2">Profile Photo</h3>
            <div className="flex items-center gap-6">
              <ImageCropUpload
                currentUrl={profile.avatarUrl}
                onUploaded={async (url) => {
                  const res = await updateTeamMemberAction(staffId, { avatarUrl: url })
                  if (res.success) {
                    toast.success("Profile photo updated");
                    onSaved(); // trigger refresh
                  } else {
                    toast.error("Failed to update photo");
                  }
                }}
                onRemove={async () => {
                  const res = await updateTeamMemberAction(staffId, { avatarUrl: null })
                  if (res.success) {
                    toast.success("Profile photo removed");
                    onSaved(); // trigger refresh
                  } else {
                    toast.error("Failed to remove photo");
                  }
                }}
                storagePath={`team-avatars/${profile.id}`}
                size="lg"
                fallbackText={profile.fullName}
                className="w-20 h-20 rounded-[20px] border-adu-border bg-adu-surface"
              />
              <div className="space-y-1">
                <p className="text-sm font-medium text-adu-text">Update Photo</p>
                <p className="text-xs text-adu-text-muted">Changes to the photo are saved immediately.</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest border-b border-adu-border pb-2">Employment</h3>
            <div className="space-y-2">
              <Label className="text-micro font-medium text-adu-text-secondary uppercase tracking-wider">Employment Type</Label>
              <Select value={data.employmentType} onValueChange={(v) => setData({ ...data, employmentType: v })}>
                <SelectTrigger className="bg-adu-surface border-adu-border text-adu-text rounded-[20px] h-10">
                  <SelectValue>
                    {data.employmentType === "FULL_TIME" ? "Full Time" :
                     data.employmentType === "PART_TIME" ? "Part Time" :
                     data.employmentType === "CONTRACTOR" ? "Contractor" :
                     data.employmentType === "BOOTH_RENT" ? "Booth Rent" : "Select Employment Type"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-adu-background border-adu-border rounded-[20px]">
                  <SelectItem value="FULL_TIME">Full Time</SelectItem>
                  <SelectItem value="PART_TIME">Part Time</SelectItem>
                  <SelectItem value="CONTRACTOR">Contractor</SelectItem>
                  <SelectItem value="BOOTH_RENT">Booth Rent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-micro font-medium text-adu-text-secondary uppercase tracking-wider">Joining Date</Label>
              <Input 
                type="date" 
                value={data.joiningDate}
                onChange={(e) => setData({ ...data, joiningDate: e.target.value })}
                className="bg-adu-surface border-adu-border text-adu-text rounded-[20px] h-10" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-micro font-medium text-adu-text-secondary uppercase tracking-wider">Bio / Intro</Label>
              <Textarea 
                value={data.bio}
                onChange={(e) => setData({ ...data, bio: e.target.value })}
                className="bg-adu-surface border-adu-border text-adu-text rounded-[20px] min-h-[80px]" 
                placeholder="Brief professional bio..."
              />
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest border-b border-adu-border pb-2">Personal & Contact</h3>
            <div className="space-y-2">
              <Label className="text-micro font-medium text-adu-text-secondary uppercase tracking-wider">Date of Birth</Label>
              <Input 
                type="date" 
                value={data.dateOfBirth}
                onChange={(e) => setData({ ...data, dateOfBirth: e.target.value })}
                className="bg-adu-surface border-adu-border text-adu-text rounded-[20px] h-10" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-micro font-medium text-adu-text-secondary uppercase tracking-wider">Preferred Communication</Label>
              <Select value={data.communicationPreference} onValueChange={(v) => setData({ ...data, communicationPreference: v })}>
                <SelectTrigger className="bg-adu-surface border-adu-border text-adu-text rounded-[20px] h-10">
                  <SelectValue>
                    {data.communicationPreference === "whatsapp" ? "WhatsApp" :
                     data.communicationPreference === "sms" ? "SMS" :
                     data.communicationPreference === "email" ? "Email" :
                     data.communicationPreference === "none" ? "Do Not Contact" : "Select Preference"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-adu-background border-adu-border rounded-[20px]">
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="sms">SMS</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="none">Do Not Contact</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest border-b border-adu-border pb-2">Emergency</h3>
            <div className="space-y-2">
              <Label className="text-micro font-medium text-adu-text-secondary uppercase tracking-wider">Emergency Contact Name</Label>
              <Input 
                value={data.emergencyContactName}
                onChange={(e) => setData({ ...data, emergencyContactName: e.target.value })}
                className="bg-adu-surface border-adu-border text-adu-text rounded-[20px] h-10" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-micro font-medium text-adu-text-secondary uppercase tracking-wider">Emergency Contact Phone</Label>
              <Input 
                value={data.emergencyContactPhone}
                onChange={(e) => setData({ ...data, emergencyContactPhone: e.target.value })}
                className="bg-adu-surface border-adu-border text-adu-text rounded-[20px] h-10" 
              />
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest border-b border-adu-border pb-2">Internal (Manager Only)</h3>
            <div className="space-y-2">
              <Label className="text-micro font-medium text-adu-text-secondary uppercase tracking-wider">Internal Notes</Label>
              <Textarea 
                value={data.internalNotes}
                onChange={(e) => setData({ ...data, internalNotes: e.target.value })}
                className="bg-adu-surface border-adu-border text-adu-text rounded-[20px] min-h-[100px]" 
                placeholder="Manager notes, performance flags..."
              />
            </div>
          </div>

          <div className="pt-6">
            <Button 
              onClick={handleSave} 
              disabled={loading}
              className="w-full hover:bg-adu-surface-hover text-caption font-semibold tracking-wider uppercase !"
            >
              {loading ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
