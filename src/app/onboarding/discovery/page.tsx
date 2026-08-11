"use client"

import { useState, useEffect } from "react"
import { submitWorkspaceSetupProfileAction } from "@/platform/workspace/actions/onboarding.actions"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { gsap } from "gsap"
import { useRef } from "react"

const businessTypes = [
  { id: "Salon", name: "Salon", desc: "For hair, nails & beauty", icon: "✂️" },
  { id: "Spa", name: "Spa", desc: "For massage & relaxation", icon: "🌿" },
  { id: "Beauty Clinic", name: "Beauty Clinic", desc: "For advanced treatments", icon: "✨" },
  { id: "Wellness Studio", name: "Wellness Studio", desc: "For holistic health", icon: "🧘‍♀️" },
  { id: "Med Spa", name: "Med Spa", desc: "For clinical aesthetics", icon: "🩺" },
  { id: "Barbershop", name: "Barbershop", desc: "For men's grooming", icon: "💈" },
]

export default function DiscoveryWizard() {
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [localeData, setLocaleData] = useState({ country: "US", currency: "USD", timezone: "America/New_York" })
  
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Auto-detect timezone
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
      if (tz) {
        setLocaleData(prev => ({ ...prev, timezone: tz }))
        // Basic mapping for major regions
        if (tz.includes("Kolkata") || tz.includes("India")) {
          setLocaleData({ country: "IN", currency: "INR", timezone: tz })
        } else if (tz.includes("London") || tz.includes("Europe/Belfast")) {
          setLocaleData({ country: "GB", currency: "GBP", timezone: tz })
        } else if (tz.includes("Dubai")) {
          setLocaleData({ country: "AE", currency: "AED", timezone: tz })
        } else if (tz.includes("Singapore")) {
          setLocaleData({ country: "SG", currency: "SGD", timezone: tz })
        }
      }
    } catch (e) {
      console.log("Timezone detection failed", e)
    }

    if (containerRef.current) {
      gsap.fromTo(containerRef.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" })
    }
  }, [])

  const handleSubmit = async () => {
    if (!selectedType) return
    setLoading(true)
    const formData = new FormData()
    formData.append("country", localeData.country)
    formData.append("currency", localeData.currency)
    formData.append("timezone", localeData.timezone)
    formData.append("businessType", selectedType)
    
    await submitWorkspaceSetupProfileAction(formData)
  }

  return (
    <div className="min-h-screen bg-adu-background flex justify-center selection:bg-adu-neon/20 text-adu-text">
      <div 
        ref={containerRef}
        className="w-full max-w-[640px] min-h-screen flex flex-col justify-center px-6 sm:px-12 py-16 relative"
      >
        <div className="flex justify-center mb-12">
          <Image 
            src="/logo-aU.png" 
            alt="AdoreU Logo" 
            width={48} 
            height={48} 
            priority
            className="opacity-90 mix-blend-screen"
          />
        </div>

        <div className="text-center mb-12">
          <h1 className="text-[32px] font-medium tracking-tight mb-3">
            What kind of business do you run?
          </h1>
          <p className="text-[15px] font-normal text-adu-text-secondary">
            We&apos;ll tailor your dashboard for your workflow
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {businessTypes.map((type) => {
            const isSelected = selectedType === type.id
            return (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                className={`relative flex flex-col items-center text-center p-6 rounded-[16px] border transition-all duration-200 shadow-sm
                  ${isSelected 
                    ? 'border-adu-neon bg-adu-neon/10 transform -translate-y-0.5 shadow-md' 
                    : 'border-adu-border bg-adu-surface hover:border-adu-border-subtle hover:shadow-md hover:-translate-y-0.5'
                  }`}
              >
                <span className="text-[40px] mb-4">{type.icon}</span>
                <span className={`text-[15px] font-medium mb-1 ${isSelected ? 'text-adu-neon' : 'text-adu-text'}`}>
                  {type.name}
                </span>
                <span className="text-[12px] text-adu-text-muted font-normal leading-tight">
                  {type.desc}
                </span>
                
                {/* Selected Indicator */}
                {isSelected && (
                  <div className="absolute top-3 right-3 w-5 h-5 bg-adu-neon rounded-full flex items-center justify-center">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M10 3L4.5 8.5L2 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}
              </button>
            )
          })}
        </div>

        {/* Auto-Locale row */}
        <div className="flex items-center justify-center gap-2 mb-12 px-4 py-3 bg-adu-surface border border-adu-border rounded-xl text-[13px] text-adu-text-muted shadow-sm max-w-[400px] mx-auto w-full">
          <span>🌍</span>
          <span>Detected region: <strong className="font-medium text-adu-text">{localeData.timezone}</strong></span>
        </div>

        {/* Dynamic CTA */}
        <div 
          className={`transition-all duration-300 ease-out flex justify-center ${selectedType ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
        >
          <Button
            onClick={handleSubmit}
            disabled={loading || !selectedType}
            size="lg"
            className="w-full max-w-[320px] text-[15px] font-medium bg-adu-neon text-white hover:bg-adu-neon/90 rounded-[12px] h-[56px] shadow-sm transition-all"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2" />
                Personalizing...
              </>
            ) : (
              `Set up my ${selectedType || 'Business'} →`
            )}
          </Button>
        </div>

      </div>
    </div>
  )
}
