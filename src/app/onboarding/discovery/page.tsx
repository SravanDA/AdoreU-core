// AdoreU — Business Discovery Wizard
// V2: Strict Grid Architecture & Multi-Step Flow

"use client"

import { useState } from "react"
import { submitWorkspaceSetupProfileAction } from "@/platform/workspace/actions/onboarding.actions"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"

type WizardData = {
  country: string
  currency: string
  timezone: string
  businessType: string
  teamSize: string
  locations: string
  maturity: string
  primaryGoals: string[]
  bookingChannels: string[]
}

const initialData: WizardData = {
  country: "IN",
  currency: "INR",
  timezone: "Asia/Kolkata",
  businessType: "",
  teamSize: "",
  locations: "",
  maturity: "",
  primaryGoals: [],
  bookingChannels: []
}

export default function DiscoveryWizard() {
  const [step, setStep] = useState(1)
  const [data, setData] = useState<WizardData>(initialData)
  const [loading, setLoading] = useState(false)

  const handleNext = () => setStep((s) => Math.min(s + 1, 4))
  const handlePrev = () => setStep((s) => Math.max(s - 1, 1))

  const toggleArrayItem = (key: 'primaryGoals' | 'bookingChannels', value: string) => {
    setData((prev) => {
      const arr = prev[key]
      if (arr.includes(value)) return { ...prev, [key]: arr.filter(i => i !== value) }
      return { ...prev, [key]: [...arr, value] }
    })
  }

  const handleSubmit = async () => {
    setLoading(true)
    const formData = new FormData()
    formData.append("country", data.country)
    formData.append("currency", data.currency)
    formData.append("timezone", data.timezone)
    formData.append("businessType", data.businessType)
    formData.append("teamSize", data.teamSize)
    formData.append("locations", data.locations)
    formData.append("maturity", data.maturity)
    data.primaryGoals.forEach(g => formData.append("primaryGoals", g))
    data.bookingChannels.forEach(c => formData.append("bookingChannels", c))
    
    await submitWorkspaceSetupProfileAction(formData)
  }

  // Helper for selectable grid cards
  const SelectCard = ({ label, selected, onClick }: { label: string, selected: boolean, onClick: () => void }) => (
    <Button variant="ghost"
      type="button"
      onClick={onClick}
      className={`p-6 text-left border transition-colors ${ selected ? "bg-adu-neon text-white border-transparent border-foreground" : "bg-adu-surface border-adu-border hover:border-adu-border hover:opacity-90" }`} 
    > 
      <span className={`text-caption2 uppercase tracking-widest font-semibold ${selected ? "" : "/60"}`}> 
        {label} 
      </span> 
    </Button> 
  );

const isStep1Valid = data.country && data.currency && data.timezone;
const isStep2Valid = data.businessType && data.teamSize && data.locations && data.maturity;
const isStep3Valid = data.primaryGoals.length > 0;
const isStep4Valid = data.bookingChannels.length > 0;

return ( 
  <div className="min-h-screen bg-adu-background flex justify-center selection:bg-adu-surface0"> 
    <div className="w-full max-w-[800px] border-l border-r border-adu-border min-h-screen flex flex-col px-12 lg:px-24 py-16 relative"> 
      {/* Header & Progress */} 
      <div className="flex justify-between items-end mb-24 mt-8"> 
        <div> 
          <h1 className="text-micro uppercase tracking-widest font-semibold /30 mb-2"> Workspace Configuration </h1> 
          <h2 className="text-2xl font-light tracking-wide"> 
            {step === 1 && "Locale & Region"} 
            {step === 2 && "Business Profile"} 
            {step === 3 && "Primary Objectives"} 
            {step === 4 && "Current Operations"} 
          </h2> 
        </div> 
        <div className="text-caption2 font-mono"> 0{step} <span className="mx-2">/</span> 04 </div> 
      </div> 
      
      {/* Dynamic Steps */} 
      <div className="flex-1"> 
        {/* STEP 1: REGION */} 
        {step === 1 && ( 
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500"> 
            <div className="grid grid-cols-1 gap-6"> 
              <div className="group"> 
                <label className="block text-micro uppercase tracking-widest font-semibold /30 mb-3"> Country </label> 
                <select 
                  value={data.country} 
                  onChange={(e) => setData({...data, country: e.target.value})} 
                  className="w-full bg-adu-surface border border-adu-border p-4 text-caption font-light focus:outline-none focus:border-adu-border transition-colors appearance-none" 
                > 
                  <option value="IN" className="bg-adu-background">India</option> 
                  <option value="US" className="bg-adu-background">United States</option> 
                  <option value="UK" className="bg-adu-background">United Kingdom</option> 
                  <option value="AE" className="bg-adu-background">UAE</option> 
                  <option value="SG" className="bg-adu-background">Singapore</option> 
                </select> 
              </div> 
              <div className="group"> 
                <label className="block text-micro uppercase tracking-widest font-semibold /30 mb-3"> Currency </label> 
                <select 
                  value={data.currency} 
                  onChange={(e) => setData({...data, currency: e.target.value})} 
                  className="w-full bg-adu-surface border border-adu-border p-4 text-caption font-light focus:outline-none focus:border-adu-border transition-colors appearance-none" 
                > 
                  <option value="INR" className="bg-adu-background">INR (₹)</option> 
                  <option value="USD" className="bg-adu-background">USD ($)</option> 
                  <option value="GBP" className="bg-adu-background">GBP (£)</option> 
                  <option value="AED" className="bg-adu-background">AED</option> 
                  <option value="SGD" className="bg-adu-background">SGD ($)</option> 
                </select> 
              </div> 
              <div className="group"> 
                <label className="block text-micro uppercase tracking-widest font-semibold /30 mb-3"> Timezone </label> 
                <select 
                  value={data.timezone} 
                  onChange={(e) => setData({...data, timezone: e.target.value})} 
                  className="w-full bg-adu-surface border border-adu-border p-4 text-caption font-light focus:outline-none focus:border-adu-border transition-colors appearance-none" 
                > 
                  <option value="Asia/Kolkata" className="bg-adu-background">IST (+5:30)</option> 
                  <option value="America/New_York" className="bg-adu-background">EST (-5:00)</option> 
                  <option value="Europe/London" className="bg-adu-background">GMT (+0:00)</option> 
                  <option value="Asia/Dubai" className="bg-adu-background">GST (+4:00)</option> 
                  <option value="Asia/Singapore" className="bg-adu-background">SGT (+8:00)</option> 
                </select> 
              </div> 
            </div> 
          </div> 
        )} 
        {/* STEP 2: BUSINESS PROFILE */} 
        {step === 2 && ( 
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500"> 
            <div> 
              <label className="block text-micro uppercase tracking-widest font-semibold /30 mb-4"> Business Type </label> 
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-px bg-adu-surface border border-adu-border"> 
                {["Salon", "Spa", "Beauty Clinic", "Wellness Studio", "Med Spa", "Barbershop"].map((type) => ( 
                  <SelectCard 
                    key={type} 
                    label={type} 
                    selected={data.businessType === type} 
                    onClick={() => setData({...data, businessType: type})} 
 
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-micro uppercase tracking-widest font-semibold text-adu-text/30 mb-4">
                  Team Size
                </label>
                <div className="grid grid-cols-4 gap-px bg-adu-surface border border-adu-border">
                  {["Solo", "2-5", "6-15", "16+"].map((size) => (
                    <SelectCard 
                      key={size} 
                      label={size} 
                      selected={data.teamSize === size}
                      onClick={() => setData({...data, teamSize: size})} 
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div>
                  <label className="block text-micro uppercase tracking-widest font-semibold text-adu-text/30 mb-4">
                    Locations
                  </label>
                  <div className="grid grid-cols-1 gap-px bg-adu-surface border border-adu-border">
                    {["Single", "Multi-Location"].map((loc) => (
                      <SelectCard 
                        key={loc} 
                        label={loc} 
                        selected={data.locations === loc}
                        onClick={() => setData({...data, locations: loc})} 
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-micro uppercase tracking-widest font-semibold text-adu-text/30 mb-4">
                    Maturity
                  </label>
                  <div className="grid grid-cols-1 gap-px bg-adu-surface border border-adu-border">
                    {["Starting Out", "Established"].map((mat) => (
                      <SelectCard 
                        key={mat} 
                        label={mat} 
                        selected={data.maturity === mat}
                        onClick={() => setData({...data, maturity: mat})} 
                      />
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* STEP 3: OBJECTIVES */}
          {step === 3 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <label className="block text-micro uppercase tracking-widest font-semibold text-adu-text/30 mb-4">
                Primary Goals (Select Multiple)
              </label>
              <div className="grid grid-cols-2 gap-px bg-adu-surface border border-adu-border">
                {["More Bookings", "Better Retention", "More Revenue", "Better Team Performance", "Better Operations", "Expansion"].map((goal) => (
                  <SelectCard 
                    key={goal} 
                    label={goal} 
                    selected={data.primaryGoals.includes(goal)}
                    onClick={() => toggleArrayItem("primaryGoals", goal)} 
                  />
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: CHANNELS */}
          {step === 4 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <label className="block text-micro uppercase tracking-widest font-semibold text-adu-text/30 mb-4">
                Booking Channels (Select Multiple)
              </label>
              <div className="grid grid-cols-2 gap-px bg-adu-surface border border-adu-border">
                {["WhatsApp", "Phone", "Instagram", "Walk-In", "Website", "Marketplace"].map((channel) => (
                  <SelectCard 
                    key={channel} 
                    label={channel} 
                    selected={data.bookingChannels.includes(channel)}
                    onClick={() => toggleArrayItem("bookingChannels", channel)} 
                  />
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer Navigation */}
        <div className="mt-16 flex gap-4 pt-8 border-t border-adu-border">
          {step > 1 && (
            <Button variant="ghost" onClick={handlePrev}
              className="text-micro uppercase tracking-widest font-semibold /50 hover: border border-adu-border hover:bg-adu-surface-hover transition-colors !"
            >
              Back
            </Button>
          )}
          
          {step < 4 ? (
            <Button variant="ghost" onClick={handleNext}
              disabled={
                (step === 1 && !isStep1Valid) ||
                (step === 2 && !isStep2Valid) ||
                (step === 3 && !isStep3Valid)
              }
              className="flex-1 text-micro uppercase tracking-widest font-semibold text-adu-background hover:bg-adu-surface-hover disabled:opacity-30 transition-colors !"
            >
              Next Step
            </Button>
          ) : (
            <Button variant="ghost" onClick={handleSubmit}
              disabled={!isStep4Valid || loading}
              className="flex-1 text-micro uppercase tracking-widest font-semibold text-adu-background hover:bg-adu-surface-hover disabled:opacity-30 transition-colors !"
            >
              {loading ? "Personalizing..." : "Initialize Workspace"}
            </Button>
          )}
        </div>

      </div>
    </div>
  )
}
