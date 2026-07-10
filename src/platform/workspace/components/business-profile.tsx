"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ActionButton } from "@/components/ui/action-button"
import { Camera, Globe, Mail, Phone, Building2, CheckCircle2 } from "lucide-react"
import { getWorkspaceSettingsAction, updateBusinessProfileAction } from "../actions/workspace.actions"
import type { BusinessProfileInput } from "../validators/workspace.validators"
import { CurrencyDisplay } from "@/components/ui/currency-display"

export function BusinessProfile() {
  const [data, setData] = useState<BusinessProfileInput>({
    brandName: "",
    legalName: "",
    taxId: "",
    primaryPhone: "",
    supportEmail: "",
    website: "",
    gstNumber: "",
    panNumber: "",
    fssai: "",
    businessRegistrationNumber: "",
    invoiceSettings: {
      prefix: "INV",
      numberingStrategy: "sequential",
      receiptPreferences: {
        showLogo: true,
        showAddress: true,
        showGst: true,
        showQr: false,
        showStaffName: true,
        showNotes: false,
        showSignature: false
      }
    }
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    async function load() {
      const res = await getWorkspaceSettingsAction()
      if (res.success) {
        setData(res.data.businessProfile)
      }
      setLoading(false)
    }
    load()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    const res = await updateBusinessProfileAction(data)
    setSaving(false)
    if (res.success) {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
  }

  if (loading) {
    return <div className="py-12 px-8 flex items-center justify-center text-white/50 text-[12px] uppercase tracking-widest font-bold">Loading Identity...</div>
  }

  return (
    <div className="py-12 px-8 md:px-12 max-w-5xl">
      <div className="mb-16 max-w-2xl">
        <h2 className="text-xl font-semibold tracking-tight text-white mb-4">Business Identity.</h2>
        <p className="text-[14px] text-adu-text-secondary leading-relaxed">
          Manage your fundamental business details, brand assets, and operational geography.
        </p>
      </div>

      <div className="flex flex-col gap-16">
        
        {/* Brand Assets */}
        <div className="flex flex-col md:flex-row gap-8 md:gap-16 border-b border-white/15 pb-16">
          <div className="w-48 max-md:w-full shrink-0 pt-1">
            <h3 className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Brand Assets</h3>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-8">
              <div className="w-24 h-24 rounded-full border border-white/15 bg-white/[0.02] flex items-center justify-center cursor-pointer hover:bg-white/[0.04] transition-colors relative group">
                <Camera className="w-6 h-6 text-white/40 group-hover:text-white transition-colors" strokeWidth={1.5} />
              </div>
              <div>
                <h4 className="text-[14px] font-medium text-white mb-2">Business Logo</h4>
                <p className="text-[12px] text-adu-text-secondary mb-4 max-w-md">
                  This logo will appear on your booking page, receipts, and guest communications. High-resolution PNG or SVG recommended.
                </p>
                <button className="text-[11px] uppercase tracking-widest font-bold bg-white/5 hover:bg-white/10 px-4 py-2 border border-white/15 transition-colors rounded-[20px]"> Upload Image </button> </div> </div> </div> </div> {/* Identity Details */} <div className="flex flex-col md:flex-row gap-8 md:gap-16 border-b border-white/15 pb-16"> <div className="w-48 max-md:w-full shrink-0 pt-1"> <h3 className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Identity</h3> </div> <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-1"> <div className="space-y-2"> <Label className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Brand Name</Label> <div className="relative"> <Building2 className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                <Input 
                  value={data.brandName} 
                  onChange={e => setData({...data, brandName: e.target.value})}
                  className="pl-10 bg-adu-surface border border-white/15 rounded-[20px] h-11 focus-visible:ring-1 focus-visible:ring-white/[0.2] text-white" 
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Legal Entity Name</Label>
              <Input 
                value={data.legalName || ""} 
                onChange={e => setData({...data, legalName: e.target.value})}
                className="bg-adu-surface border border-white/15 rounded-[20px] h-11 focus-visible:ring-1 focus-visible:ring-white/[0.2] text-white" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">GST Number</Label>
              <Input 
                placeholder="GSTIN" 
                value={data.gstNumber || ""} 
                onChange={e => setData({...data, gstNumber: e.target.value})}
                className="bg-adu-surface border border-white/15 rounded-[20px] h-11 focus-visible:ring-1 focus-visible:ring-white/[0.2] text-white" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">PAN Number</Label>
              <Input 
                placeholder="Permanent Account Number" 
                value={data.panNumber || ""} 
                onChange={e => setData({...data, panNumber: e.target.value})}
                className="bg-adu-surface border border-white/15 rounded-[20px] h-11 focus-visible:ring-1 focus-visible:ring-white/[0.2] text-white" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">FSSAI (Optional)</Label>
              <Input 
                placeholder="FSSAI License" 
                value={data.fssai || ""} 
                onChange={e => setData({...data, fssai: e.target.value})}
                className="bg-adu-surface border border-white/15 rounded-[20px] h-11 focus-visible:ring-1 focus-visible:ring-white/[0.2] text-white" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Business Reg. No.</Label>
              <Input 
                placeholder="CIN / Registration No." 
                value={data.businessRegistrationNumber || ""} 
                onChange={e => setData({...data, businessRegistrationNumber: e.target.value})}
                className="bg-adu-surface border border-white/15 rounded-[20px] h-11 focus-visible:ring-1 focus-visible:ring-white/[0.2] text-white" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Currency</Label>
              <select 
                value={data.currency || "INR"}
                onChange={e => setData({...data, currency: e.target.value as "INR" | "USD" | "EUR"})}
                className="w-full bg-adu-surface border border-white/15 rounded-[20px] h-11 px-3 text-white text-[14px] focus:outline-none focus:ring-1 focus:ring-white/[0.2]"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="flex flex-col md:flex-row gap-8 md:gap-16 border-b border-white/15 pb-16">
          <div className="w-48 max-md:w-full shrink-0 pt-1">
            <h3 className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Contact Info</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-1">
            <div className="space-y-2">
              <Label className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Primary Phone</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                <Input 
                  value={data.primaryPhone || ""} 
                  onChange={e => setData({...data, primaryPhone: e.target.value})}
                  className="pl-10 bg-adu-surface border border-white/15 rounded-[20px] h-11 focus-visible:ring-1 focus-visible:ring-white/[0.2] text-white" 
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Support Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                <Input 
                  value={data.supportEmail || ""} 
                  onChange={e => setData({...data, supportEmail: e.target.value})}
                  className="pl-10 bg-adu-surface border border-white/15 rounded-[20px] h-11 focus-visible:ring-1 focus-visible:ring-white/[0.2] text-white" 
                />
              </div>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Website</Label>
              <div className="relative">
                <Globe className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                <Input 
                  value={data.website || ""} 
                  onChange={e => setData({...data, website: e.target.value})}
                  className="pl-10 bg-adu-surface border border-white/15 rounded-[20px] h-11 focus-visible:ring-1 focus-visible:ring-white/[0.2] text-white" 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Identity */}
        <div className="flex flex-col md:flex-row gap-8 md:gap-16 border-b border-white/15 pb-16">
          <div className="w-48 max-md:w-full shrink-0 pt-1">
            <h3 className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Invoice Identity</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-1">
            <div className="space-y-2">
              <Label className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Invoice Prefix</Label>
              <Input 
                placeholder="e.g. ADR, INV, SPA" 
                value={data.invoiceSettings?.prefix || ""} 
                onChange={e => setData({...data, invoiceSettings: { ...data.invoiceSettings, prefix: e.target.value }})}
                className="bg-adu-surface border border-white/15 rounded-[20px] h-11 focus-visible:ring-1 focus-visible:ring-white/[0.2] text-white" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Numbering Strategy</Label>
              <select 
                value={data.invoiceSettings?.numberingStrategy || "sequential"}
                onChange={e => setData({...data, invoiceSettings: { ...data.invoiceSettings, numberingStrategy: e.target.value }})}
                className="w-full bg-adu-surface border border-white/15 rounded-[20px] h-11 px-3 text-white text-[14px] focus:outline-none focus:ring-1 focus:ring-white/[0.2]"
              >
                <option value="sequential">Sequential (INV-00001)</option>
                <option value="daily">Daily Reset (INV-20261026-001)</option>
                <option value="location">Location Based (LOC-INV-001)</option>
              </select>
            </div>
            
            <div className="space-y-4 md:col-span-2 pt-4">
              <Label className="text-[11px] uppercase tracking-widest font-bold text-adu-text-muted">Receipt Preferences</Label>
              <div className="grid grid-cols-2 gap-4">
                {['showLogo', 'showAddress', 'showGst', 'showQr', 'showStaffName', 'showNotes', 'showSignature'].map((pref) => (
                  <label key={pref} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-4 h-4 rounded-[16px] border flex items-center justify-center transition-colors ${data.invoiceSettings?.receiptPreferences?.[pref as keyof typeof data.invoiceSettings.receiptPreferences] ? 'bg-white border-white' : 'border-white/20 group-hover:border-white/40'}`}>
                      {data.invoiceSettings?.receiptPreferences?.[pref as keyof typeof data.invoiceSettings.receiptPreferences] && <CheckCircle2 className="w-3 h-3 text-black" />}
                    </div>
                    <span className="text-[13px] text-white/80 group-hover:text-white transition-colors">{pref.replace('show', 'Show ').replace(/([A-Z])/g, ' $1').trim()}</span>
                    <input 
                      type="checkbox" 
                      className="hidden"
                      checked={data.invoiceSettings?.receiptPreferences?.[pref as keyof typeof data.invoiceSettings.receiptPreferences] || false}
                      onChange={(e) => {
                        const prefs = data.invoiceSettings?.receiptPreferences || {
                          showLogo: true, showAddress: true, showGst: true,
                          showQr: false, showStaffName: true, showNotes: false, showSignature: false
                        };
                        setData({...data, invoiceSettings: { ...data.invoiceSettings, receiptPreferences: { ...prefs, [pref]: e.target.checked } }})
                      }}
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex justify-end pt-4 items-center gap-6">
          {saved && (
            <span className="flex items-center gap-2 text-adu-positive text-[11px] uppercase tracking-widest font-bold animate-in fade-in zoom-in duration-300">
              <CheckCircle2 className="w-4 h-4" />
              Saved
            </span>
          )}
          <ActionButton 
            onClick={handleSave}
            disabled={saving || !data.brandName}
            className="bg-white hover:bg-gray-200 disabled:opacity-50 rounded-[20px] h-11 px-8 text-[12px] uppercase tracking-wider font-bold transition-colors !"
          >
            {saving ? "Saving..." : "Save Changes"}
          </ActionButton>
        </div>

      </div>
    </div>
  )
}
