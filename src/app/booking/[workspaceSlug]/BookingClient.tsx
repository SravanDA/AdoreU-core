"use client"

import { useState, useTransition, useEffect } from "react"
import { CalendarDays, Sparkles, User, ChevronRight, CheckCircle2, ArrowLeft, Clock } from "lucide-react"
import { createPublicAppointmentAction, getAvailableSlotsAction } from "@/domains/scheduling/actions/public-booking.actions"
import { toast } from "sonner"
import { formatCurrencyAmount } from "@/lib/currency"
import { Button } from "@/components/ui/button"

type Step = "stylist" | "services" | "time" | "details" | "success"

export function BookingClient({ workspaceId, name, currency, categories, staff, slug }: any) {
  const [step, setStep] = useState<Step>("stylist")
  
  // Selections
  const [selectedStaffId, setSelectedStaffId] = useState<string>("")
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([])
  const [selectedDate, setSelectedDate] = useState<string>("")
  const [selectedTime, setSelectedTime] = useState<string>("")
  
  // Customer Details
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  const [notes, setNotes] = useState("")
  
  // Slots state
  const [isPending, startTransition] = useTransition()
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Derived data
  const selectedStaff = staff.find((s: any) => s.id === selectedStaffId)
  
  const allServices = Object.values(categories).flat() as any[]
  const selectedServices = allServices.filter(s => selectedServiceIds.includes(s.id))
  
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.duration, 0)
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0)

  // Handlers
  const handleToggleService = (serviceId: string) => {
    setSelectedServiceIds(prev => 
      prev.includes(serviceId) 
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    )
  }

  // Generate next 14 days
  const next14Days = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return {
      dateStr: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
      dayName: d.toLocaleDateString("en-US", { weekday: "short" }),
      dayNum: d.getDate()
    }
  })

  // Auto-select today if no date selected when reaching time step
  useEffect(() => {
    if (step === "time" && !selectedDate) {
      handleDateSelect(next14Days[0].dateStr)
    }
  }, [step])

  const handleDateSelect = (dateStr: string) => {
    setSelectedDate(dateStr)
    setSelectedTime("") // reset time when date changes
    
    startTransition(async () => {
      const res = await getAvailableSlotsAction({
        workspaceId,
        staffId: selectedStaffId,
        date: dateStr,
        totalDurationMinutes: totalDuration
      })
      if (res.success) {
        setAvailableSlots(res.data)
      } else {
        toast.error("Failed to load availability")
        setAvailableSlots([])
      }
    })
  }

  const handleBook = async () => {
    if (!customerName || !customerPhone) {
      toast.error("Please provide your name and phone number")
      return
    }

    setIsSubmitting(true)
    const res = await createPublicAppointmentAction({
      workspaceId,
      serviceIds: selectedServiceIds,
      staffId: selectedStaffId,
      date: selectedDate,
      time: selectedTime,
      customerName,
      customerPhone,
      notes,
      timezoneOffset: new Date().getTimezoneOffset(),
    })
    setIsSubmitting(false)

    if (res.success) {
      setStep("success")
    } else {
      toast.error(res.error || "Failed to book")
    }
  }

  if (step === "success") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6 md:p-12">
        <div className="w-24 h-24 bg-adu-surface rounded-full flex items-center justify-center mb-8 border border-adu-border">
          <CheckCircle2 className="w-5 h-5 text-adu-success/70" />
        </div>
        <h2 className="text-xl tracking-tight font-light text-adu-text mb-4">You're all set!</h2>
        <p className="text-adu-text-secondary max-w-md mx-auto mb-8 text-lg">
          We've booked your appointment with {selectedStaff?.name} at {name}.
        </p>
        
        <div className="bg-adu-surface border border-adu-border rounded-[12px] p-6 max-w-md w-full text-left space-y-4">
          <div className="flex justify-between items-center border-b border-adu-border/50 pb-4">
            <span className="text-adu-text-secondary">When</span>
            <span className="text-adu-text font-medium">{new Date(selectedDate + "T12:00:00").toLocaleDateString()} @ {selectedTime}</span>
          </div>
          <div>
            <span className="text-adu-text-secondary block mb-2">Services</span>
            <div className="space-y-1">
              {selectedServices.map(s => (
                <div key={s.id} className="text-adu-text">{s.name}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <header className="border-b border-adu-border p-6 flex justify-between items-center bg-adu-surface sticky top-0 z-10">
        <div className="flex items-center gap-4">
          {step !== "stylist" && (
            <button 
              onClick={() => {
                if (step === "services") setStep("stylist")
                if (step === "time") setStep("services")
                if (step === "details") setStep("time")
              }}
              className="p-2 hover:bg-adu-surface border border-transparent hover:border-adu-border rounded-full transition-colors text-adu-text-secondary hover:text-adu-text"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <h1 className="text-base font-light tracking-tight text-adu-text uppercase tracking-tight">
            {name}
          </h1>
        </div>
        <a 
          href={`/booking/${slug}/login`} 
          className="text-subtitle2 text-adu-text-secondary hover:text-adu-text transition-colors flex items-center gap-2 border border-adu-border px-3 py-1.5 rounded-full hover:bg-adu-surface"
        >
          <User className="w-4 h-4" />
          <span className="hidden sm:inline">Client Portal</span>
        </a>
      </header>

      <main className="flex-1 flex flex-col max-w-5xl mx-auto w-full p-6 md:p-12 pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Left/Main Column: Flow */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* STEP 1: STYLIST */}
            {step === "stylist" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h3 className="text-xl tracking-tight font-light tracking-tight text-adu-text mb-2">Who would you like to see?</h3>
                <p className="text-adu-text-secondary mb-8">Select a professional to view their availability.</p>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {staff.map((m: any) => (
                    <button 
                      key={m.id}
                      onClick={() => {
                        setSelectedStaffId(m.id)
                        setStep("services")
                      }}
                      className={`flex flex-col items-center p-6 rounded-[12px] border transition-all duration-300 ${
                        selectedStaffId === m.id 
                          ? "border-foreground bg-foreground/5" 
                          : "border-adu-border bg-adu-surface hover:border-foreground/50"
                      }`}
                    >
                      <div className="w-20 h-20 rounded-full bg-adu-background border border-adu-border mb-4 flex items-center justify-center overflow-hidden">
                        {m.avatarUrl ? (
                          <img src={m.avatarUrl} alt={m.name} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-5 h-5 text-adu-text-secondary" />
                        )}
                      </div>
                      <h4 className="text-adu-text font-medium text-center">{m.name}</h4>
                      {m.specialization && (
                        <p className="text-xs text-adu-text-secondary mt-1 text-center">{m.specialization}</p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: SERVICES */}
            {step === "services" && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <h3 className="text-xl tracking-tight font-light tracking-tight text-adu-text mb-2">Choose your services</h3>
                <p className="text-adu-text-secondary mb-8">Select one or more services to book with {selectedStaff?.name}.</p>

                {Object.keys(categories).map(catName => (
                  <div key={catName} className="mb-8">
                    <h4 className="text-sm font-medium uppercase tracking-tight text-adu-text-secondary mb-4 px-2">{catName}</h4>
                    <div className="space-y-2">
                      {categories[catName].map((s: any) => {
                        const isSelected = selectedServiceIds.includes(s.id)
                        return (
                          <button 
                            key={s.id}
                            onClick={() => handleToggleService(s.id)}
                            className={`w-full text-left p-4 rounded-[16px] border transition-all duration-300 flex justify-between items-center group ${
                              isSelected
                                ? "border-foreground bg-foreground/5" 
                                : "border-adu-border bg-adu-surface hover:border-foreground/30"
                            }`}
                          >
                            <div>
                              <div className={`font-medium mb-1 transition-colors ${isSelected ? "text-foreground" : "text-adu-text"}`}>{s.name}</div>
                              <div className="text-sm text-adu-text-secondary flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {s.duration} min
                              </div>
                            </div>
                            <div className="flex items-center gap-6">
                              <span className={`text-base transition-colors ${isSelected ? "text-foreground" : "text-adu-text-secondary"}`}>
                                {formatCurrencyAmount(s.price, currency)}
                              </span>
                              <div className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                                isSelected 
                                  ? "bg-adu-neon text-white border-transparent border-foreground " 
                                  : "border-adu-border group-hover:border-foreground/50"
                              }`}>
                                {isSelected && <CheckCircle2 className="w-4 h-4" />}
                              </div>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* STEP 3: TIME */}
            {step === "time" && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <h3 className="text-xl tracking-tight font-light tracking-tight text-adu-text mb-2">When works for you?</h3>
                <p className="text-adu-text-secondary mb-8">Showing availability for {totalDuration} minutes with {selectedStaff?.name}.</p>
                
                {/* Day Strip */}
                <div className="flex overflow-x-auto pb-4 mb-8 gap-3 snap-x hide-scrollbar">
                  {next14Days.map(day => (
                    <button
                      key={day.dateStr}
                      onClick={() => handleDateSelect(day.dateStr)}
                      className={`flex flex-col items-center justify-center min-w-[72px] h-[90px] rounded-xl border transition-all duration-300 snap-start ${
                        selectedDate === day.dateStr
                          ? "border-foreground bg-foreground/10 text-foreground"
                          : "border-adu-border bg-adu-surface text-adu-text-secondary hover:border-foreground/50 hover:text-adu-text"
                      }`}
                    >
                      <span className="text-xs uppercase tracking-tight mb-1">{day.dayName}</span>
                      <span className="text-lg tracking-tight font-light">{day.dayNum}</span>
                    </button>
                  ))}
                </div>
                
                {/* Time Slots */}
                <div>
                  <h4 className="text-sm font-medium uppercase tracking-tight text-adu-text-secondary mb-4 px-2">
                    Available Times
                  </h4>
                  
                  {isPending ? (
                    <div className="p-8 text-center text-adu-text-secondary border border-adu-border rounded-[12px] border-dashed">
                      <div className="animate-pulse flex flex-col items-center">
                        <div className="w-6 h-6 border border-foreground/20 border-t-white rounded-full animate-spin mb-4" />
                        Finding perfect slots...
                      </div>
                    </div>
                  ) : availableSlots.length > 0 ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                      {availableSlots.map(time => (
                        <button
                          key={time}
                          onClick={() => setSelectedTime(time)}
                          className={`py-3 px-2 rounded-full border transition-all duration-300 text-sm font-medium ${
                            selectedTime === time
                              ? "border-foreground bg-adu-neon text-white border-transparent "
                              : "border-adu-border bg-adu-surface text-adu-text hover:border-foreground/50"
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-12 text-center text-adu-text-secondary border border-adu-border rounded-[12px] bg-adu-tint/[0.06]">
                      No availability on this date for the selected duration.
                      <br />
                      Try selecting another day.
                    </div>
                  )}
                </div>

                <div className="mt-12 flex justify-end">
                  <Button 
                    onClick={() => setStep("details")} 
                    disabled={!selectedDate || !selectedTime}
                    className="bg-adu-neon text-white border-transparent text-adu-text-inverse px-8 py-6 text-sm uppercase tracking-tight font-medium disabled:opacity-50 rounded-full"
                  >
                    Continue to Details
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 4: DETAILS */}
            {step === "details" && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                <h3 className="text-xl tracking-tight font-light tracking-tight text-adu-text mb-2">Almost done!</h3>
                <p className="text-adu-text-secondary mb-8">We just need a few details to confirm your booking.</p>
                
                <div className="space-y-6 max-w-lg">
                  <div>
                    <label className="text-xs font-medium uppercase tracking-tight text-adu-text-secondary mb-2 block px-2">Full Name</label>
                    <input 
                      type="text" 
                      placeholder="Jane Doe"
                      className="w-full bg-adu-surface border border-adu-border rounded-[16px] px-4 py-4 text-adu-text focus:outline-none focus:border-foreground/50 transition-colors" 
                      value={customerName} 
                      onChange={e => setCustomerName(e.target.value)} 
                    />
                  </div>
                  
                  <div>
                    <label className="text-xs font-medium uppercase tracking-tight text-adu-text-secondary mb-2 block px-2">Phone Number</label>
                    <input 
                      type="tel" 
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-adu-surface border border-adu-border rounded-[16px] px-4 py-4 text-adu-text focus:outline-none focus:border-foreground/50 transition-colors" 
                      value={customerPhone} 
                      onChange={e => setCustomerPhone(e.target.value)} 
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium uppercase tracking-tight text-adu-text-secondary mb-2 block px-2">Special Requests (Optional)</label>
                    <textarea 
                      placeholder="Any notes for your stylist?"
                      className="w-full bg-adu-surface border border-adu-border rounded-[16px] px-4 py-4 text-adu-text focus:outline-none focus:border-foreground/50 transition-colors min-h-[120px] resize-none" 
                      value={notes} 
                      onChange={e => setNotes(e.target.value)} 
                    />
                  </div>

                  <div className="pt-6">
                    <Button 
                      onClick={handleBook} 
                      disabled={!customerName || !customerPhone || isSubmitting}
                      className="w-full bg-adu-neon text-white border-transparent text-adu-text-inverse py-7 text-sm uppercase tracking-tight font-medium disabled:opacity-50 rounded-full"
                    >
                      {isSubmitting ? "Confirming..." : "Confirm Booking"}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Receipt summary */}
          <div className="hidden lg:block">
            <div className="p-8 border border-adu-border bg-adu-surface rounded-[12px] sticky top-32">
              <h3 className="text-sm font-medium uppercase tracking-tight text-adu-text-secondary mb-6 border-b border-adu-border/50 pb-4">
                Booking Summary
              </h3>
              
              {!selectedStaffId && !selectedServiceIds.length ? (
                <p className="text-sm text-adu-text-secondary">Your booking details will appear here.</p>
              ) : (
                <div className="space-y-6">
                  {/* Stylist */}
                  {selectedStaff && (
                    <div className="flex items-center gap-4">
                      <div className="w-5 h-5 rounded-full bg-adu-background border border-adu-border flex items-center justify-center overflow-hidden shrink-0">
                        {selectedStaff.avatarUrl ? (
                          <img src={selectedStaff.avatarUrl} alt={selectedStaff.name} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-5 h-5 text-adu-text-secondary" />
                        )}
                      </div>
                      <div>
                        <div className="text-xs text-adu-text-secondary uppercase tracking-tight mb-0.5">Professional</div>
                        <div className="text-adu-text font-medium">{selectedStaff.name}</div>
                      </div>
                    </div>
                  )}

                  {/* Services */}
                  {selectedServices.length > 0 && (
                    <div>
                      <div className="text-xs text-adu-text-secondary uppercase tracking-tight mb-3">Services</div>
                      <div className="space-y-3">
                        {selectedServices.map(s => (
                          <div key={s.id} className="flex justify-between items-start text-sm">
                            <span className="text-adu-text pr-4">{s.name}</span>
                            <span className="text-adu-text-secondary shrink-0">{formatCurrencyAmount(s.price, currency)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Time */}
                  {selectedDate && selectedTime && (
                    <div>
                      <div className="text-xs text-adu-text-secondary uppercase tracking-tight mb-2">When</div>
                      <div className="text-adu-text font-medium">
                        {new Date(selectedDate + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                        <br />
                        at {selectedTime}
                      </div>
                    </div>
                  )}

                  {/* Totals */}
                  {selectedServices.length > 0 && (
                    <div className="pt-6 border-t border-adu-border/50">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-adu-text-secondary">Total Duration</span>
                        <span className="text-sm text-adu-text">{totalDuration} min</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-adu-text-secondary">Total Due Today</span>
                        <span className="text-lg text-foreground font-medium">{formatCurrencyAmount(totalPrice, currency)}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Mobile/Sticky Cart Bar (only shows on Services step when items selected) */}
      {step === "services" && selectedServices.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-adu-background border-t border-adu-border z-20 lg:hidden animate-in slide-in-from-bottom-full">
          <div className="flex items-center justify-between max-w-5xl mx-auto">
            <div>
              <div className="text-foreground font-medium mb-0.5">{formatCurrencyAmount(totalPrice, currency)}</div>
              <div className="text-xs text-adu-text-secondary">{selectedServices.length} service{selectedServices.length > 1 ? "s" : ""} • {totalDuration} min</div>
            </div>
            <Button 
              onClick={() => setStep("time")} 
              className="bg-adu-neon text-white border-transparent text-adu-text-inverse px-6 py-5 text-xs uppercase tracking-tight font-medium rounded-full"
            >
              Select Time
            </Button>
          </div>
        </div>
      )}
      
      {/* Desktop floating continue button for services step */}
      {step === "services" && selectedServices.length > 0 && (
        <div className="fixed bottom-8 right-8 z-20 hidden lg:block animate-in fade-in zoom-in-95">
          <Button 
            onClick={() => setStep("time")} 
            className="bg-adu-neon text-white border-transparent text-adu-text-inverse px-8 py-6 text-sm uppercase tracking-tight font-medium rounded-full  /50 border border-foreground/20"
          >
            Continue to Time <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}
    </>
  )
}
