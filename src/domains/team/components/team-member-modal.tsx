"use client"

import { logger } from "@/lib/logger"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createTeamMemberAction, updateTeamMemberAction, getTeamMemberAction } from "../actions/team.actions"
import { toast } from "sonner"
import { User, Pen, Calendar, Store, Crown, Clock, Search } from "lucide-react"
import { ImageCropUpload } from "@/components/ui/image-crop-upload"
import { StaggerContainer, StaggerItem } from "@/components/ui/stagger-list"
import { CloseButton } from "@/components/ui/close-button"
interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  teamMemberId?: string
  onSuccess?: () => void
}

const CALENDAR_COLORS = [
  'var(--primary)', "var(--primary)", "var(--primary)", "var(--adu-lavender)", "var(--adu-lavender)", "var(--adu-rose)", "var(--adu-warning)",
  'var(--adu-warning)', "var(--adu-warning)", "var(--adu-positive)", "var(--adu-positive)", "var(--adu-positive)", "var(--adu-sky)"
]

export function TeamMemberModal({ open, onOpenChange, teamMemberId, onSuccess }: Props) {
  const [activeGroup, setActiveGroup] = useState("Personal")
  const [activeTab, setActiveTab] = useState("profile")
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(false)

  // Form State
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [phonePrefix, setPhonePrefix] = useState("+91")
  const [phone, setPhone] = useState("")
  const [additionalPhonePrefix, setAdditionalPhonePrefix] = useState("+91")
  const [additionalPhone, setAdditionalPhone] = useState("")
  const [country, setCountry] = useState("")
  const [bdayDay, setBdayDay] = useState("")
  const [bdayYear, setBdayYear] = useState("")
  const [calendarColor, setCalendarColor] = useState(CALENDAR_COLORS[0])
  const [jobTitle, setJobTitle] = useState("")
  const [startDate, setStartDate] = useState("")
  const [startYear, setStartYear] = useState("")
  const [endDate, setEndDate] = useState("")
  const [endYear, setEndYear] = useState("")
  const [employmentType, setEmploymentType] = useState("")
  const [externalId, setExternalId] = useState("")
  const [notes, setNotes] = useState("")
  
  // Settings
  const [isBookable, setIsBookable] = useState(true)
  const [role, setRole] = useState("professional") // Maps to 'Medium'
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)

  const isEdit = !!teamMemberId

  useEffect(() => {
    if (open && teamMemberId) {
      loadMember(teamMemberId)
    } else if (open) {
      // Reset form
      setFirstName("")
      setLastName("")
      setEmail("")
      setPhone("")
      setAdditionalPhone("")
      setCountry("")
      setJobTitle("")
      setExternalId("")
      setNotes("")
      setIsBookable(true)
      setRole("professional")
      setCalendarColor(CALENDAR_COLORS[0])
      setAvatarUrl(null)
    }
  }, [open, teamMemberId])

  const loadMember = async (id: string) => {
    setLoading(true)
    const res = await getTeamMemberAction(id)
    if (res.success && res.data) {
      const parts = (res.data.fullName || "").split(" ")
      setFirstName(parts[0] || "")
      setLastName(parts.slice(1).join(" ") || "")
      setEmail(res.data.email || "")
      setPhone(res.data.phone || "")
      setCountry(res.data.country || "")
      setJobTitle(res.data.title || "")
      setExternalId(res.data.externalId || "")
      setNotes(res.data.internalNotes || "")
      setIsBookable(res.data.isBookable ?? true)
      setRole(res.data.roleLegacy || "professional")
      setAvatarUrl(res.data.avatarUrl || null)
      if (res.data.bookingColor) setCalendarColor(res.data.bookingColor)
    }
    setLoading(false)
  }

  const handleSave = async () => {
    if (!firstName.trim()) return

    setSaving(true)
    const fullName = lastName ? `${firstName} ${lastName}` : firstName
    const fullPhone = phone ? `${phonePrefix} ${phone}` : undefined
    
    // Basic date parsing (in real prod, use a date picker or strict format)
    const parsedStart = startYear && startDate ? new Date(`${startYear} ${startDate}`) : undefined
    const parsedEnd = endYear && endDate ? new Date(`${endYear} ${endDate}`) : undefined
    const parsedDob = bdayYear && bdayDay ? new Date(`${bdayYear} ${bdayDay}`) : undefined

    const payload = {
      fullName,
      email: email || undefined,
      phone: fullPhone || undefined,
      additionalPhone: additionalPhone ? `${additionalPhonePrefix} ${additionalPhone}` : undefined,
      country: country || undefined,
      dateOfBirth: parsedDob || undefined,
      bookingColor: calendarColor,
      title: jobTitle || undefined,
      employmentStartDate: parsedStart || undefined,
      employmentEndDate: parsedEnd || undefined,
      employmentType: employmentType || undefined,
      externalId: externalId || undefined,
      internalNotes: notes || undefined,
      isBookable,
      roleLegacy: role as any,
      avatarUrl: avatarUrl || undefined,
    }

    const cleanPayload = Object.fromEntries(Object.entries(payload).filter(([_, v]) => v !== undefined))

    logger.info("PAYLOAD:", cleanPayload)
    try {
      const res = isEdit 
        ? await updateTeamMemberAction(teamMemberId, cleanPayload)
        : await createTeamMemberAction(cleanPayload)
      logger.info("RESPONSE FROM SERVER ACTION:", res)

      setSaving(false)
      if (res.success) {
        toast.success(`Team member ${isEdit ? "updated" : "added"} successfully`)
        onOpenChange(false)
        if (onSuccess) onSuccess()
      } else {
        console.error("SAVE FAILED:", res.error)
        const errorMessage = typeof res.error === 'string' ? res.error : (res.error as any)?.message || "Failed to save team member";
        toast.error(errorMessage)
      }
    } catch (e: any) {
      console.error("UNHANDLED ERROR:", e)
      setSaving(false)
      toast.error(e.message || "Failed to save team member")
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false} className="max-w-[1200px] sm:max-w-[1200px] w-[80vw] p-0 bg-adu-background flex flex-col m-0 rounded-none overflow-hidden duration-200">
        <SheetTitle className="sr-only">{isEdit ? "Edit team member" : "Add team member"}</SheetTitle>
        
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 sticky top-0 bg-adu-background z-20">
          <h1 className="text-xl tracking-tight font-medium text-adu-text tracking-tight">{isEdit ? "Edit team member" : "Add team member"}</h1>
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="hover:bg-adu-surface-hover font-medium disabled:opacity-50 disabled:cursor-not-allowed" onClick={handleSave} disabled={saving || loading || !firstName.trim()}> {saving ? "Saving changes..." : isEdit ? "Save Changes" : "Add Team Member"} </Button> <CloseButton onClick={() => onOpenChange(false)} />
          </div>
        </div>

        {/* Layout */}
        <div className="flex flex-1 overflow-hidden px-8 max-w-[1200px] w-full mx-auto gap-12 mt-4">
          
          {/* Left Sidebar Navigation */}
          <div className="w-[280px] shrink-0 pb-10 overflow-y-auto hide-scrollbar">
            <div className="bg-adu-surface rounded-[12px] border border-adu-border p-3 flex flex-col gap-6">
              
              {/* Personal Group */}
              <div>
                <div className="px-4 py-2 text-caption font-medium text-adu-text">Personal</div>
                <nav className="space-y-0.5">
                  {[
                    { id: "profile", label: "Profile" },
                    { id: "addresses", label: "Addresses" },
                    { id: "emergency", label: "Emergency contacts" }
                  ].map(item => (
                    <Button variant="ghost"
                      key={item.id}
                      onClick={() => { setActiveTab(item.id); setActiveGroup("Personal"); }}
                      className={`w-full text-left px-4 py-2.5 rounded-[12px] text-body transition-all duration-200 bg-transparent ${
                        activeTab === item.id ? "text-adu-zoom font-medium" : "text-adu-text-secondary font-medium hover:text-adu-text hover:bg-adu-surface-hover"
                      }`}
                    >
                      {item.label}
                    </Button>
                  ))}
                </nav>
              </div>

              {/* Workspace Group */}
              <div>
                <div className="px-4 py-2 text-caption font-medium text-adu-text">Workspace</div>
                <nav className="space-y-0.5">
                  {[
                    { id: "services", label: "Services", badge: "3" },
                    { id: "locations", label: "Locations", badge: "1" },
                    { id: "settings", label: "Settings" }
                  ].map(item => (
                    <Button variant="ghost"
                      key={item.id}
                      onClick={() => { setActiveTab(item.id); setActiveGroup("Workspace"); }}
                      className={`w-full flex items-center justify-between px-4 py-2.5 rounded-[12px] text-body transition-all duration-200 bg-transparent ${
                        activeTab === item.id ? "text-adu-zoom font-medium" : "text-adu-text-secondary font-medium hover:text-adu-text hover:bg-adu-surface-hover"
                      }`}
                    >
                      {item.label}
                      {item.badge && (
                        <span className="bg-adu-surface text-adu-text-secondary text-micro font-medium px-2 py-0.5 rounded-full border border-adu-border">
                          {item.badge}
                        </span>
                      )}
                    </Button>
                  ))}
                </nav>
              </div>

              {/* Pay Group */}
              <div>
                <div className="px-4 py-2 text-caption font-medium text-adu-text">Pay</div>
                <nav className="space-y-0.5">
                  {[
                    { id: "wages", label: "Wages and timesheets" },
                    { id: "commissions", label: "Commissions" },
                    { id: "payruns", label: "Pay runs" }
                  ].map(item => (
                    <Button variant="ghost"
                      key={item.id}
                      onClick={() => { setActiveTab(item.id); setActiveGroup("Pay"); }}
                      className={`w-full text-left px-4 py-2.5 rounded-[12px] text-body transition-all duration-200 bg-transparent ${
                        activeTab === item.id ? "text-adu-zoom font-medium" : "text-adu-text-secondary font-medium hover:text-adu-text hover:bg-adu-surface-hover"
                      }`}
                    >
                      {item.label}
                    </Button>
                  ))}
                </nav>
              </div>

            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-y-auto pb-32 hide-scrollbar">
            
            {/* PROFILE TAB */}
            {activeTab === "profile" && (
              <div className="max-w-3xl">
                <h2 className="text-base font-medium text-adu-text mb-1">Profile</h2>
                <p className="text-body text-adu-text-secondary mb-8">Manage your team member's personal profile</p>

                <div className="mb-10">
                  <ImageCropUpload
                    currentUrl={avatarUrl || undefined}
                    fallbackText={`${firstName} ${lastName}`.trim() || "User"}
                    storagePath={`team-avatars/default/${teamMemberId || Date.now()}`}
                    size="xl"
                    editable={true}
                    onUploaded={(url) => setAvatarUrl(url)}
                  />
                </div>

                <StaggerContainer className="grid grid-cols-2 gap-x-6 gap-y-6">
                  <StaggerItem className="space-y-2">
                    <Label htmlFor="firstName" className="text-caption font-medium text-adu-text">First name *</Label>
                    <Input id="firstName" value={firstName} onChange={e => setFirstName(e.target.value)} />
                  </StaggerItem>
                  <StaggerItem className="space-y-2">
                    <Label htmlFor="lastName" className="text-caption font-medium text-adu-text">Last name</Label>
                    <Input id="lastName" value={lastName} onChange={e => setLastName(e.target.value)} />
                  </StaggerItem>
                  <StaggerItem className="space-y-2">
                    <Label className="text-caption font-medium text-adu-text">Email *</Label>
                    <Input value={email} onChange={e => setEmail(e.target.value)} />
                  </StaggerItem>
                  <StaggerItem className="space-y-2">
                    <Label className="text-caption font-medium text-adu-text">Phone number</Label>
                    <div className="flex gap-3">
                      <Select value={phonePrefix} onValueChange={(val) => setPhonePrefix(val || "")}>
                        <SelectTrigger className="w-[100px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="+91">+91</SelectItem>
                          <SelectItem value="+1">+1</SelectItem>
                          <SelectItem value="+44">+44</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input value={phone} onChange={e => setPhone(e.target.value)} className="flex-1" />
                    </div>
                  </StaggerItem>
                  <StaggerItem className="space-y-2">
                    <Label className="text-caption font-medium text-adu-text">Additional phone number</Label>
                    <div className="flex gap-3">
                      <Select value={additionalPhonePrefix} onValueChange={(val) => setAdditionalPhonePrefix(val || "")}>
                        <SelectTrigger className="w-[100px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="+91">+91</SelectItem>
                          <SelectItem value="+1">+1</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input value={additionalPhone} onChange={e => setAdditionalPhone(e.target.value)} className="flex-1" />
                    </div>
                  </StaggerItem>
                  <StaggerItem className="space-y-2">
                    <Label className="text-caption font-medium text-adu-text">Country</Label>
                    <Select value={country} onValueChange={(val) => setCountry(val || "")}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a country" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="india">India</SelectItem>
                        <SelectItem value="usa">United States</SelectItem>
                        <SelectItem value="uk">United Kingdom</SelectItem>
                      </SelectContent>
                    </Select>
                  </StaggerItem>
                  <StaggerItem className="space-y-2">
                    <Label className="text-caption font-medium text-adu-text">Birthday</Label>
                    <div className="flex gap-3">
                      <div className="relative flex-1">
                        <Input value={bdayDay} onChange={e => setBdayDay(e.target.value)} placeholder="Day and month" className="w-full pr-10" />
                        <Calendar className="absolute right-3 top-3 w-5 h-5 text-adu-text-muted pointer-events-none" />
                      </div>
                      <div className="relative w-[140px]">
                        <Input value={bdayYear} onChange={e => setBdayYear(e.target.value)} placeholder="Year" className="w-full" />
                      </div>
                    </div>
                  </StaggerItem>
                </StaggerContainer>

                {/* Calendar Color */}
                <div className="mb-10 mt-10">
                  <h3 className="text-body font-medium text-adu-text mb-3">Calendar color</h3>
                  <div className="flex flex-wrap gap-3">
                    {CALENDAR_COLORS.map(color => (
                      <Button
                        key={color}
                        onClick={() => setCalendarColor(color)}
                        className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                          calendarColor === color ? "ring-2 ring-white ring-offset-2 ring-offset-background" : ""
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                {/* Job Title */}
                <div className="mb-10 space-y-2">
                  <Label className="text-caption font-medium text-adu-text">Job title</Label>
                  <Input value={jobTitle} onChange={e => setJobTitle(e.target.value)} className="w-full max-w-md" />
                  <p className="text-xs text-adu-text-muted mt-1">Visible to clients online</p>
                </div>

                <div className="w-full h-px bg-adu-surface-hover my-8" />

                {/* Work Details */}
                <div>
                  <h3 className="text-base font-medium text-adu-text mb-1">Work details</h3>
                  <p className="text-body text-adu-text-secondary mb-6">Manage your team member's start date, and employment details</p>

                  <StaggerContainer delay={0.2} className="grid grid-cols-2 gap-x-8 gap-y-6">
                    <StaggerItem className="space-y-2">
                      <Label className="text-caption font-medium text-adu-text">Start date</Label>
                      <div className="flex gap-3">
                        <div className="relative flex-1">
                          <Input value={startDate} onChange={e => setStartDate(e.target.value)} placeholder="Day and month" className="w-full pr-10" />
                          <Calendar className="absolute right-3 top-3 w-5 h-5 text-adu-text-muted pointer-events-none" />
                        </div>
                        <div className="relative w-[120px]">
                          <Input value={startYear} onChange={e => setStartYear(e.target.value)} placeholder="Year" className="w-full" />
                        </div>
                      </div>
                    </StaggerItem>
                    <StaggerItem className="space-y-2">
                      <Label className="text-caption font-medium text-adu-text">End date</Label>
                      <div className="flex gap-3">
                        <div className="relative flex-1">
                          <Input value={endDate} onChange={e => setEndDate(e.target.value)} placeholder="Day and month" className="w-full pr-10" />
                          <Calendar className="absolute right-3 top-3 w-5 h-5 text-adu-text-muted pointer-events-none" />
                        </div>
                        <div className="relative w-[120px]">
                          <Input value={endYear} onChange={e => setEndYear(e.target.value)} placeholder="Year" className="w-full" />
                        </div>
                      </div>
                    </StaggerItem>

                    <StaggerItem className="space-y-2">
                      <Label className="text-caption font-medium text-adu-text">Employment type</Label>
                      <Select value={employmentType} onValueChange={(val) => setEmploymentType(val || "")}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select employment type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="FULL_TIME">Full Time</SelectItem>
                          <SelectItem value="PART_TIME">Part Time</SelectItem>
                          <SelectItem value="CONTRACT">Contract</SelectItem>
                          <SelectItem value="FREELANCE">Freelance</SelectItem>
                        </SelectContent>
                      </Select>
                    </StaggerItem>

                    <StaggerItem className="space-y-2">
                      <Label className="text-caption font-medium text-adu-text">Team member ID</Label>
                      <Input value={externalId} onChange={e => setExternalId(e.target.value)} className="w-full" />
                      <p className="text-xs text-adu-text-muted mt-1">An identifier used for external systems like payroll</p>
                    </StaggerItem>

                    <StaggerItem className="col-span-2 space-y-2 mt-2">
                      <div className="flex justify-between">
                        <Label className="text-caption font-medium text-adu-text">Notes</Label>
                        <span className="text-micro text-adu-text-muted">{notes.length}/1000</span>
                      </div>
                      <textarea 
                        value={notes} 
                        onChange={e => setNotes(e.target.value)} 
                        maxLength={1000}
                        rows={4}
                        className="w-full bg-adu-surface border border-adu-border text-subheading rounded-[12px] text-adu-text p-3 resize-none outline-none focus:border-adu-border"
                      />
                    </StaggerItem>
                  </StaggerContainer>
                </div>
              </div>
            )}

            {/* SERVICES TAB */}
            {activeTab === "services" && (
              <div className="max-w-2xl">
                <h2 className="text-base font-medium text-adu-text mb-1">Services</h2>
                <p className="text-body text-adu-text-secondary mb-8">Choose the services this team member provides</p>
                
                <div className="relative mb-8">
                  <Input placeholder="Search services" className="h-10 w-full pl-11" />
                  <Search className="absolute left-4 top-3 w-5 h-5 text-adu-text-secondary" />
                </div>

                <div className="space-y-6">
                  {/* Mock services matching screenshot */}
                  <div className="flex items-center gap-4 py-2">
                    <div className="w-5 h-5 rounded-[4px] bg-primary flex items-center justify-center">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.5L5 9L10 3" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </div>
                    <span className="text-subheading font-medium text-adu-text">All services</span>
                    <span className="bg-adu-surface0 text-adu-text text-caption2 font-medium px-2 py-0.5 rounded-full">3</span>
                  </div>
                  
                  <div className="flex items-center gap-4 py-2">
                    <div className="w-5 h-5 rounded-[4px] bg-primary flex items-center justify-center">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.5L5 9L10 3" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </div>
                    <span className="text-subheading font-medium text-adu-text">Hair & styling</span>
                    <span className="bg-adu-surface0 text-adu-text text-caption2 font-medium px-2 py-0.5 rounded-full">3</span>
                  </div>

                  <div className="pl-9 space-y-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-5 h-5 rounded-[4px] bg-primary flex items-center justify-center shrink-0">
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.5L5 9L10 3" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </div>
                        <div>
                          <div className="text-subheading font-medium text-adu-text">Haircut</div>
                          <div className="text-caption text-adu-text-secondary">1 hr, 30 min</div>
                        </div>
                      </div>
                      <div className="text-subheading text-adu-text">₹25</div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-5 h-5 rounded-[4px] bg-primary flex items-center justify-center shrink-0">
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.5L5 9L10 3" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </div>
                        <div>
                          <div className="text-subheading font-medium text-adu-text">Golden Facial</div>
                          <div className="text-caption text-adu-text-secondary">2 hr</div>
                        </div>
                      </div>
                      <div className="text-subheading text-adu-text">₹3,899</div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-5 h-5 rounded-[4px] bg-primary flex items-center justify-center shrink-0">
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.5L5 9L10 3" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </div>
                        <div>
                          <div className="text-subheading font-medium text-adu-text">Blow Dry</div>
                          <div className="text-caption text-adu-text-secondary">1 hr, 30 min</div>
                        </div>
                      </div>
                      <div className="text-subheading text-adu-text">₹25</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* LOCATIONS TAB */}
            {activeTab === "locations" && (
              <div className="max-w-2xl">
                <h2 className="text-base font-medium text-adu-text mb-1">Works at</h2>
                <p className="text-body text-adu-text-secondary mb-8">Choose the locations where this team member works</p>
                
                <div className="flex items-center justify-between p-4 rounded-[12px] hover:bg-adu-surface-hover transition cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-5 h-5 bg-adu-surface-active rounded-[12px] flex items-center justify-center text-primary">
                      <Store className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-subheading font-medium text-adu-text">Aurion Nails</div>
                      <div className="text-caption text-adu-text-secondary">No business address added</div>
                    </div>
                  </div>
                  <div className="bg-primary/20 text-primary text-caption2 font-medium px-3 py-1 rounded-full">
                    Primary
                  </div>
                </div>
              </div>
            )}

            {/* SETTINGS TAB */}
            {activeTab === "settings" && (
              <div className="max-w-3xl">
                <div className="mb-10">
                  <h2 className="text-base font-medium text-adu-text mb-1">Appointment settings</h2>
                  <p className="text-body text-adu-text-secondary mb-6">Choose if this team member is bookable on the calendar</p>

                  <div className="flex gap-4">
                    <Button 
                      onClick={() => setIsBookable(!isBookable)}
                      className={`w-6 h-6 rounded-[4px] mt-0.5 flex items-center justify-center shrink-0 border ${isBookable ? "bg-primary border-adu-border" : "bg-transparent border-adu-border"}`}
                    >
                      {isBookable && <svg width="14" height="14" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.5L5 9L10 3" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                    </Button>
                    <div>
                      <div className="text-subheading font-medium text-adu-text mb-0.5">Allow calendar appointments</div>
                      <div className="text-body text-adu-text-secondary">Allow this team member to receive appointments on the calendar</div>
                    </div>
                  </div>
                </div>

                <div className="w-full h-px bg-adu-surface-hover mb-10" />

                <div>
                  <h2 className="text-base font-medium text-adu-text mb-1">Permission role</h2>
                  <p className="text-body text-adu-text-secondary mb-6">Choose the access level this team member has to the workspace</p>

                  <Select value={role} onValueChange={(val) => setRole(val || "")}>
                    <SelectTrigger className="w-full mb-3">
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="owner">High (Owner)</SelectItem>
                      <SelectItem value="manager">Medium (Manager)</SelectItem>
                      <SelectItem value="professional">Medium</SelectItem>
                      <SelectItem value="receptionist">Low (Receptionist)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-caption text-adu-text-secondary">Partial access to Calendar, Sales, Clients, Catalog, Online profile, Marketing, Reports, and Workspace.</p>
                </div>
              </div>
            )}
            
            {/* OTHER TABS */}
            {["addresses", "emergency", "wages", "commissions", "payruns"].includes(activeTab) && (
              <div className="max-w-2xl py-12 flex items-center justify-center text-adu-text-muted">
                This section is under construction.
              </div>
            )}

          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
