"use client"

import { useState } from "react"
import { CalendarDays, Sparkles, User, ChevronRight, CheckCircle2 } from "lucide-react"
import { createPublicAppointmentAction } from "@/domains/scheduling/actions/public-booking.actions"
import { toast } from "sonner"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"

export function BookingClient({ workspaceId, name, categories, staff, slug }: any) {
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<string>("")
  const [selectedTime, setSelectedTime] = useState<string>("")
  const [selectedStaffId, setSelectedStaffId] = useState<string>("")
  
  const [customerName, setCustomerName] = useState("")
  const [customerEmail, setCustomerEmail] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  
  const [step, setStep] = useState<"service" | "slot" | "details" | "success">("service")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleBook = async () => {
    if (!selectedServiceId || !selectedDate || !selectedTime || !selectedStaffId || !customerName) {
      toast.error("Please fill in all details")
      return
    }

    setIsSubmitting(true)
    const res = await createPublicAppointmentAction({
      workspaceId,
      serviceId: selectedServiceId,
      staffId: selectedStaffId,
      date: selectedDate,
      time: selectedTime,
      customerName,
      customerEmail,
      customerPhone,
      timezoneOffset: new Date().getTimezoneOffset(),
    })
    setIsSubmitting(false)

    if (res.success) {
      toast.success("Appointment Confirmed")
      setStep("success")
    } else {
      toast.error(res.error || "Failed to book")
    }
  }

  if (step === "success") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
        <CheckCircle2 className="w-16 h-16 text-emerald-400 mb-6" />
        <h2 className="text-3xl font-light text-adu-text mb-2">Appointment Confirmed</h2>
        <p className="text-adu-text-secondary">We look forward to seeing you at {name}.</p>
      </div>
    )
  }

  return (
    <>
      <header className="border-b border-adu-border p-6 flex justify-between items-center bg-adu-surface/50 backdrop-blur-md">
        <h1 className="text-xl font-light tracking-tight text-adu-text uppercase tracking-widest">
          {name}
        </h1>
      </header>

      <main className="flex-1 flex flex-col max-w-4xl mx-auto w-full p-6 md:p-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          
          {/* Left Column: Flow */}
          <div className="space-y-8">
            {step === "service" && (
              <div>
                <h3 className="text-xl font-medium tracking-tight text-adu-text mb-6">Select Service</h3>
                {Object.keys(categories).map(catName => (
                  <div key={catName} className="mb-6">
                    <h4 className="text-xs font-semibold uppercase tracking-widest text-adu-text-secondary mb-3">{catName}</h4>
                    <div className="space-y-2">
                      {categories[catName].map((s: any) => (
                        <Button 
                          key={s.id}
                          onClick={() => setSelectedServiceId(s.id)}
                          className={`w-full text-left p-4 border transition-all duration-300 flex justify-between items-center ${
                            selectedServiceId === s.id 
                              ? "border-adu-border bg-adu-surface text-adu-text" 
                              : "border-adu-border hover:border-adu-border text-adu-text-secondary hover:text-adu-text"
                          }`}
                        >
                          <div>
                            <div className="font-light">{s.name}</div>
                            <div className="text-xs opacity-50">{s.duration} min</div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-sm"><CurrencyDisplay amount={s.price} /></span>
                            {selectedServiceId === s.id && <CheckCircle2 className="w-4 h-4 text-adu-text" />}
                          </div>
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
                <Button 
                  onClick={() => setStep("slot")} 
                  disabled={!selectedServiceId}
                  className="mt-6 w-full bg-white text-adu-text-inverse p-4 text-xs uppercase tracking-widest font-semibold disabled:opacity-50"
                >
                  Continue to Schedule
                </Button>
              </div>
            )}

            {step === "slot" && (
              <div className="space-y-6">
                <h3 className="text-xl font-medium tracking-tight text-adu-text mb-6">Select Time</h3>
                
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-adu-text-secondary mb-2 block">Date</label>
                  <input type="date" className="w-full bg-adu-surface border border-adu-border p-3 text-adu-text" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
                </div>
                
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-adu-text-secondary mb-2 block">Time</label>
                  <input type="time" className="w-full bg-adu-surface border border-adu-border p-3 text-adu-text" value={selectedTime} onChange={e => setSelectedTime(e.target.value)} />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-adu-text-secondary mb-2 block">Professional</label>
                  <select className="w-full bg-adu-surface border border-adu-border p-3 text-adu-text" value={selectedStaffId} onChange={e => setSelectedStaffId(e.target.value)}>
                    <option value="">No Preference</option>
                    {staff.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>

                <div className="flex gap-4">
                  <Button onClick={() => setStep("service")} className="flex-1 border border-adu-border text-adu-text p-4 text-xs uppercase tracking-widest font-semibold">Back</Button>
                  <Button 
                    onClick={() => setStep("details")} 
                    disabled={!selectedDate || !selectedTime || !selectedStaffId}
                    className="flex-1 bg-white text-adu-text-inverse p-4 text-xs uppercase tracking-widest font-semibold disabled:opacity-50"
                  >
                    Continue
                  </Button>
                </div>
              </div>
            )}

            {step === "details" && (
              <div className="space-y-6">
                <h3 className="text-xl font-medium tracking-tight text-adu-text mb-6">Your Details</h3>
                
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-adu-text-secondary mb-2 block">Full Name</label>
                  <input type="text" className="w-full bg-adu-surface border border-adu-border p-3 text-adu-text" value={customerName} onChange={e => setCustomerName(e.target.value)} />
                </div>
                
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-adu-text-secondary mb-2 block">Email</label>
                  <input type="email" className="w-full bg-adu-surface border border-adu-border p-3 text-adu-text" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-adu-text-secondary mb-2 block">Phone</label>
                  <input type="tel" className="w-full bg-adu-surface border border-adu-border p-3 text-adu-text" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
                </div>

                <div className="flex gap-4">
                  <Button onClick={() => setStep("slot")} className="flex-1 border border-adu-border text-adu-text p-4 text-xs uppercase tracking-widest font-semibold">Back</Button>
                  <Button 
                    onClick={handleBook} 
                    disabled={!customerName || isSubmitting}
                    className="flex-1 uppercase tracking-widest font-semibold disabled:opacity-50 !"
                  >
                    {isSubmitting ? "Confirming..." : "Confirm Booking"}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Receipt summary */}
          <div className="p-8 border border-adu-border bg-adu-surface h-fit sticky top-12">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-adu-text-secondary mb-6">Summary</h3>
            {selectedServiceId ? (
               <div className="space-y-4">
                 <div className="flex justify-between">
                   <span className="text-adu-text">Service</span>
                   <span className="text-adu-text-secondary">Selected</span>
                 </div>
                 {selectedDate && selectedTime && (
                   <div className="flex justify-between">
                     <span className="text-adu-text">When</span>
                     <span className="text-adu-text-secondary">{selectedDate} @ {selectedTime}</span>
                   </div>
                 )}
               </div>
            ) : (
              <p className="text-sm text-adu-text-secondary">Please select a service first</p>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
