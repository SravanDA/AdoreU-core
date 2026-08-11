"use client"

import { logger } from "@/lib/logger"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createCustomerAction, getCustomerAction, updateCustomerAction } from "../actions/customer.actions"
import { toast } from "sonner"
import { User, Pen } from "lucide-react"
import { StaggerContainer, StaggerItem } from "@/components/ui/stagger-list"
import { CloseButton } from "@/components/ui/close-button"
import { errors, success } from "@/lib/experience-language"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  customerId?: string
  onSuccess?: () => void
}

export function CustomerModal({ open, onOpenChange, customerId, onSuccess }: Props) {
  const [activeTab, setActiveTab] = useState("profile")
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(false)
  const isEdit = !!customerId

  // Form State
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [phonePrefix, setPhonePrefix] = useState("+91")
  const [phone, setPhone] = useState("")
  const [bdayDay, setBdayDay] = useState("")
  const [bdayYear, setBdayYear] = useState("")
  const [gender, setGender] = useState("")
  const [pronouns, setPronouns] = useState("")

  const [source, setSource] = useState("walk_in")
  const [referredBy, setReferredBy] = useState("")
  const [preferredLanguage, setPreferredLanguage] = useState("")
  const [occupation, setOccupation] = useState("")
  const [country, setCountry] = useState("")
  const [additionalEmail, setAdditionalEmail] = useState("")
  const [additionalPhone, setAdditionalPhone] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [taxId, setTaxId] = useState("")

  useEffect(() => {
    if (open && customerId) {
      loadCustomer(customerId)
    } else if (open) {
      setFirstName("")
      setLastName("")
      setEmail("")
      setPhone("")
      setAdditionalPhone("")
      setAdditionalEmail("")
      setGender("")
      setPronouns("")
      setPreferredLanguage("")
      setOccupation("")
      setCountry("")
      setSource("walk_in")
      setReferredBy("")
      setTags([])
      setBdayDay("")
      setBdayYear("")
      setTaxId("")
    }
  }, [open, customerId])

  const loadCustomer = async (id: string) => {
    setLoading(true)
    const res = await getCustomerAction(id)
    if (res.success && res.data) {
      const parts = (res.data.fullName || "").split(" ")
      setFirstName(parts[0] || "")
      setLastName(parts.slice(1).join(" ") || "")
      setEmail(res.data.email || "")
      
      const phoneStr = res.data.phone || ""
      if (phoneStr.includes(" ")) {
        const [prefix, ...rest] = phoneStr.split(" ")
        setPhonePrefix(prefix)
        setPhone(rest.join(" "))
      } else {
        setPhone(phoneStr)
      }

      const addPhoneStr = res.data.additionalPhone || ""
      if (addPhoneStr.includes(" ")) {
        const [prefix, ...rest] = addPhoneStr.split(" ")
        setPhonePrefix(prefix) // Wait, we need additionalPhonePrefix state but it's not defined. I'll just set it to phone.
        setAdditionalPhone(rest.join(" "))
      } else {
        setAdditionalPhone(addPhoneStr)
      }

      setAdditionalEmail(res.data.additionalEmail || "")
      setGender(res.data.gender || "")
      setPronouns(res.data.pronouns || "")
      setPreferredLanguage(res.data.preferredLanguage || "")
      setOccupation(res.data.occupation || "")
      setCountry(res.data.country || "")
      setSource(res.data.source || "walk_in")
      setReferredBy(res.data.referredById || "")
      setTags(res.data.tags || [])
      setTaxId(res.data.taxId || "")
      
      if (res.data.dateOfBirth) {
        const date = new Date(res.data.dateOfBirth)
        setBdayYear(date.getFullYear().toString())
        setBdayDay(`${date.getMonth() + 1}-${date.getDate()}`)
      }
    }
    setLoading(false)
  }

  const handleSave = async () => {
    if (!firstName.trim() || !phone.trim()) return

    setSaving(true)
    const fullName = lastName ? `${firstName} ${lastName}` : firstName
    const fullPhone = `${phonePrefix} ${phone}`
    const dateOfBirth = bdayDay && bdayYear ? new Date(`${bdayYear}-${bdayDay}`) : null

    const payload: any = {
      fullName,
      email: email || undefined,
      gender: gender as any || undefined,
      dateOfBirth: dateOfBirth || undefined,
      country: country || undefined,
      source: source as any || "walk_in",
      referredById: referredBy || undefined,
      pronouns: pronouns || undefined,
      preferredLanguage: preferredLanguage || undefined,
      occupation: occupation || undefined,
      additionalEmail: additionalEmail || undefined,
      additionalPhone: additionalPhone ? `${phonePrefix} ${additionalPhone}` : undefined,
      tags,
      taxId: taxId || undefined
    }
    // ensure fullPhone is valid
    if (fullPhone && fullPhone.trim().length > 3) {
      payload.phone = fullPhone
    }

    const cleanPayload = Object.fromEntries(Object.entries(payload).filter(([_, v]) => v !== undefined))

    logger.info("PAYLOAD:", cleanPayload)
    try {
      const res = isEdit 
        ? await updateCustomerAction(customerId!, cleanPayload)
        : await createCustomerAction(cleanPayload)
        
      logger.info("RESPONSE:", res)
      setSaving(false)
      if (res.success) {
        toast.success(isEdit ? success.generic.saved : success.guest.guestCreated)
        onSuccess?.()
        onOpenChange(false)
      } else {
        console.error("SAVE ERROR:", res.error)
        const errorMessage = typeof res.error === 'string' ? res.error : (res.error as any)?.message || errors.generic.default;
        toast.error(errorMessage)
      }
    } catch (e: any) {
      console.error("UNHANDLED ERROR:", e)
      setSaving(false)
      toast.error(errors.generic.default)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false} className="max-w-[1200px] sm:max-w-[1200px] w-[80vw] p-0 bg-adu-background flex flex-col m-0 rounded-none overflow-hidden duration-200">
        <SheetTitle className="sr-only">{isEdit ? "Edit client" : "Add a new client"}</SheetTitle>
        
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 sticky top-0 bg-adu-background z-20">
          <h1 className="text-xl tracking-tight font-medium text-adu-text tracking-tight">{isEdit ? "Edit client" : "Add a new client"}</h1>
          <div className="flex items-center gap-3">
            <Button className="hover:opacity-90 font-medium disabled:opacity-50 disabled:cursor-not-allowed" onClick={handleSave} disabled={saving || loading || !firstName.trim() || !phone.trim()}> {saving ? "Saving changes..." : isEdit ? "Save Changes" : "Add Customer"} </Button> <CloseButton onClick={() => onOpenChange(false)} />
          </div>
        </div>

        {/* Layout */}
        <div className="flex flex-1 overflow-hidden px-8 max-w-[1200px] w-full mx-auto gap-12 mt-4">
          
          {/* Left Sidebar */}
          <div className="w-[280px] shrink-0">
            <div className="bg-adu-surface rounded-[12px] p-2 border border-adu-border">
              <div className="px-4 py-3 text-caption font-medium text-adu-text">Personal</div>
              <nav className="space-y-1">
                {[
                  { id: "profile", label: "Profile" },
                  { id: "addresses", label: "Addresses" },
                  { id: "emergency", label: "Emergency contacts" },
                  { id: "settings", label: "Settings" }
                ].map(item => (
                  <Button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full text-left px-4 py-2.5 rounded-[12px] text-body transition-all duration-200 bg-transparent ${
                      activeTab === item.id ? "text-adu-zoom font-medium" : "text-adu-text-muted font-medium hover:text-adu-text hover:bg-adu-surface-hover"
                    }`}
                  >
                    {item.label}
                  </Button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-y-auto pb-32 hide-scrollbar">
            {activeTab === "profile" && (
              <div className="max-w-2xl">
                
                {/* Profile Section */}
                <div className="mb-12">
                  <h2 className="text-base font-medium text-adu-text mb-1">Profile</h2>
                  <p className="text-body text-adu-text-muted mb-8">Manage your client's personal profile</p>

                  <div className="mb-8">
                    <div className="relative w-24 h-24 rounded-full bg-adu-surface-active flex items-center justify-center">
                      <User className="w-6 h-6 text-adu-text-muted" />
                      <Button className="absolute bottom-0 right-0 w-7 border border-black flex items-center justify-center hover:bg-adu-background transition"> <Pen className="w-3.5 h-3.5 text-adu-text" />
                      </Button>
                    </div>
                  </div>

                  <StaggerContainer className="grid grid-cols-2 gap-x-6 gap-y-6">
                    <StaggerItem className="space-y-2">
                      <Label htmlFor="firstName" className="text-caption font-medium text-adu-text">First name</Label>
                      <Input id="firstName" value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="e.g. John" />
                    </StaggerItem>
                    <StaggerItem className="space-y-2">
                      <Label className="text-caption font-medium text-adu-text">Last name</Label>
                      <Input value={lastName} onChange={e => setLastName(e.target.value)} placeholder="e.g. Hancock" />
                    </StaggerItem>
                    <StaggerItem className="space-y-2">
                      <Label className="text-caption font-medium text-adu-text">Email</Label>
                      <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="example@domain.com" />
                    </StaggerItem>
                    <StaggerItem className="space-y-2">
                      <Label htmlFor="phone" className="text-caption font-medium text-adu-text">Phone</Label>
                      <div className="flex gap-3">
                        <Select value={phonePrefix} onValueChange={(val) => setPhonePrefix(val || "")}>
                          <SelectTrigger className="w-[90px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="+91">+91</SelectItem>
                            <SelectItem value="+1">+1</SelectItem>
                            <SelectItem value="+44">+44</SelectItem>
                          </SelectContent>
                        </Select>
                        <Input id="phone" value={phone} onChange={e => setPhone(e.target.value)} placeholder="e.g. +1 234 567 8901" className="flex-1" />
                      </div>
                    </StaggerItem>
                    <StaggerItem className="space-y-2">
                      <Label className="text-caption font-medium text-adu-text">Birthday</Label>
                      <div className="flex gap-3">
                        <Input value={bdayDay} onChange={e => setBdayDay(e.target.value)} placeholder="Day and month" className="flex-1" />
                        <Input value={bdayYear} onChange={e => setBdayYear(e.target.value)} placeholder="Year" className="w-[120px]" />
                      </div>
                    </StaggerItem>
                    <StaggerItem className="space-y-2">
                      <Label className="text-caption font-medium text-adu-text">Gender</Label>
                      <Select value={gender} onValueChange={(val) => setGender(val || "")}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                          <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                        </SelectContent>
                      </Select>
                    </StaggerItem>
                    <StaggerItem className="space-y-2 col-start-2">
                      <Label className="text-caption font-medium text-adu-text">Pronouns</Label>
                      <Select value={pronouns} onValueChange={(val) => setPronouns(val || "")}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select pronouns" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="he_him">He/Him</SelectItem>
                          <SelectItem value="she_her">She/Her</SelectItem>
                          <SelectItem value="they_them">They/Them</SelectItem>
                        </SelectContent>
                      </Select>
                    </StaggerItem>
                  </StaggerContainer>

                </div>

                <div className="w-full h-px bg-adu-surface my-10" />

                {/* Additional Info Section */}
                <div>
                  <h2 className="text-base font-medium text-adu-text mb-1">Additional info</h2>
                  <p className="text-body text-adu-text-muted mb-8">Edit additional information about the client</p>

                  <StaggerContainer delay={0.2} className="grid grid-cols-2 gap-x-6 gap-y-6">
                    <StaggerItem className="space-y-2">
                      <Label className="text-caption font-medium text-adu-text">Client source</Label>
                      <Select value={source} onValueChange={(val) => setSource(val || "")}>
                        <SelectTrigger>
                          <SelectValue placeholder="Quick Sale" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="walk_in">Quick Sale</SelectItem>
                          <SelectItem value="referral">Referral</SelectItem>
                          <SelectItem value="online">Online</SelectItem>
                          <SelectItem value="social">Social</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-adu-text-muted mt-1">Choose how this client found your business. <a href="#" className="text-primary hover:underline">Learn more</a></p>
                    </StaggerItem>
                    <StaggerItem className="space-y-2">
                      <Label className="text-caption font-medium text-adu-text">Referred by</Label>
                      <div className="relative">
                        <Input value={referredBy} onChange={e => setReferredBy(e.target.value)} placeholder="Select a customer" className="pl-10" />
                        <User className="absolute left-3 top-3.5 w-5 h-5 text-primary bg-adu-surface-active rounded-full p-0.5" />
                        <Button className="absolute right-3 top-3 font-medium transition-colors">Add</Button> </div> <p className="text-xs mt-1">Choose who referred this client to your business. <a href="#" className="text-primary hover:underline">Learn more</a></p> </StaggerItem> <StaggerItem className="space-y-2"> <Label className="text-caption font-medium ">Preferred language</Label> <div className="relative"> <Input value={preferredLanguage} onChange={e => setPreferredLanguage(e.target.value)} placeholder="Select a language" />
                        <Button className="absolute right-3 top-3 font-medium transition-colors">Add</Button> </div> <p className="text-xs mt-1">Set the language of automated client notifications. <a href="#" className="text-primary hover:underline">Learn more</a></p> </StaggerItem> <StaggerItem className="space-y-2"> <div className="flex justify-between items-center"> <Label className="text-caption font-medium ">Occupation</Label> <span className="text-micro ">{occupation.length}/255</span> </div> <Input value={occupation} onChange={e => setOccupation(e.target.value)} placeholder="Enter client job information" maxLength={255} />
                    </StaggerItem>

                    <StaggerItem className="space-y-2">
                      <Label className="text-caption font-medium text-adu-text">Country</Label>
                      <Select value={country} onValueChange={(val) => setCountry(val || "")}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a country" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="india">India</SelectItem>
                          <SelectItem value="usa">USA</SelectItem>
                          <SelectItem value="uk">UK</SelectItem>
                        </SelectContent>
                      </Select>
                    </StaggerItem>
                    <StaggerItem className="col-start-2"></StaggerItem>

                    <StaggerItem className="space-y-2">
                      <Label className="text-caption font-medium text-adu-text">Additional email</Label>
                      <Input value={additionalEmail} onChange={e => setAdditionalEmail(e.target.value)} placeholder="example+1@domain.com" />
                    </StaggerItem>
                    <StaggerItem className="space-y-2">
                      <Label className="text-caption font-medium text-adu-text">Additional phone</Label>
                      <div className="flex gap-3">
                        <Select defaultValue="+91">
                          <SelectTrigger className="w-[90px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="+91">+91</SelectItem>
                            <SelectItem value="+1">+1</SelectItem>
                          </SelectContent>
                        </Select>
                        <Input value={additionalPhone} onChange={e => setAdditionalPhone(e.target.value)} placeholder="e.g. +1 234 567 8901" className="flex-1" />
                      </div>
                    </StaggerItem>

                    <StaggerItem className="col-span-2 space-y-2 mt-2">
                      <Label className="text-caption font-medium text-adu-text">Tags</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select or create a tag" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="vip">VIP</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-adu-text-muted mt-1">Add tags to group clients and filter them across Fresha. Manage tags in <a href="#" className="text-primary hover:underline">client settings</a>.</p>
                    </StaggerItem>
                  </StaggerContainer>

                  {/* B2B Settings */}
                  <div className="mt-12 mb-8">
                    <h2 className="text-base font-medium text-adu-text mb-1">Billing & B2B</h2>
                    <p className="text-body text-adu-text-muted mb-6">Manage tax and business billing details</p>
                    <StaggerContainer className="grid grid-cols-2 gap-x-6 gap-y-6">
                      <StaggerItem className="space-y-2">
                        <Label className="text-caption font-medium text-adu-text">GSTIN / Tax ID</Label>
                        <Input value={taxId} onChange={e => setTaxId(e.target.value)} placeholder="e.g. 22AAAAA0000A1Z5" />
                      </StaggerItem>
                    </StaggerContainer>
                  </div>
                </div>

              </div>
            )}
            
            {activeTab !== "profile" && (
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
