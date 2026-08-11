"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { getExpressBookingDetailsAction, confirmExpressBookingAction } from "@/domains/scheduling/actions/express-booking.actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Calendar, Clock, MapPin, CheckCircle2, User, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"

export default function ExpressBookingPage() {
  const params = useParams()
  const router = useRouter()
  const token = params.token as string

  const [loading, setLoading] = useState(true)
  const [confirming, setConfirming] = useState(false)
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState("")

  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [acceptedPolicy, setAcceptedPolicy] = useState(false)

  useEffect(() => {
    if (!token) return
    getExpressBookingDetailsAction(token).then((res) => {
      if (res.success) {
        setData(res.data)
        if (res.data?.customer?.fullName) {
          setFullName(res.data.customer.fullName)
        }
        if (res.data?.customer?.email) {
          setEmail(res.data.customer.email)
        }
      } else {
        setError(res.error || "Invalid link")
      }
      setLoading(false)
    })
  }, [token])

  const handleConfirm = async () => {
    if (!acceptedPolicy) return
    setConfirming(true)
    const res = await confirmExpressBookingAction(token, { fullName, email })
    if (res.success) {
      // Reload details to show success state
      setData({ ...data, status: "confirmed" })
    } else {
      setError(res.error || "Failed to confirm")
    }
    setConfirming(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-adu-surface flex items-center justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-adu-periwinkle" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-adu-surface flex flex-col items-center justify-center p-6 text-center">
        <div className="w-5 h-5 bg-adu-critical/10 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-5 h-5 text-adu-critical" />
        </div>
        <h1 className="text-lg tracking-tight font-medium text-adu-text mb-2">Link Expired</h1>
        <p className="text-adu-text/60 max-w-sm">
          {error || "This booking link is no longer valid. Please contact the salon for assistance."}
        </p>
      </div>
    )
  }

  if (data.status === "confirmed" || data.status === "completed") {
    return (
      <div className="min-h-screen bg-adu-surface flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-adu-success/10 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-6 h-6 text-adu-success" />
        </div>
        <h1 className="text-xl tracking-tight font-medium text-adu-text mb-2 tracking-tight">You're all set!</h1>
        <p className="text-adu-text/60 max-w-md mb-8 leading-relaxed">
          Your appointment at {data.workspace?.name || "the salon"} is confirmed for {format(new Date(data.startsAt), "EEEE, MMMM do 'at' h:mma")}.
        </p>
        
        <div className="bg-adu-surface border border-adu-border rounded-[12px] p-6 shadow-subtle w-full max-w-md text-left">
           <h3 className="text-sm font-medium text-adu-text/50 uppercase tracking-tight mb-4">See you soon</h3>
           <div className="flex items-center gap-4 mb-4">
             <Avatar className="w-5 h-5">
               <AvatarImage src={data.staff?.avatarUrl} />
               <AvatarFallback>{data.staff?.fullName?.[0]}</AvatarFallback>
             </Avatar>
             <div>
               <p className="font-medium text-adu-text">{data.staff?.fullName}</p>
               <p className="text-sm text-adu-text/60">Your stylist</p>
             </div>
           </div>
        </div>
      </div>
    )
  }

  const grandTotal = data.services.reduce((acc: number, s: any) => acc + Number(s.price), 0)

  return (
    <div className="min-h-screen bg-adu-surface flex flex-col items-center py-12 px-6">
      
      <div className="w-full max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-sm font-medium tracking-tight text-adu-text/40 uppercase mb-4">
            {data.workspace?.name || "AdoreU"}
          </h2>
          <h1 className="text-xl tracking-tight font-medium text-adu-text tracking-tight mb-3">
            Confirm your booking
          </h1>
          <p className="text-adu-text/60 text-lg">
            Please review the details below.
          </p>
        </div>

        {/* Appointment Card */}
        <div className="bg-adu-surface border border-adu-border rounded-[12px] overflow-hidden shadow-subtle mb-6">
          <div className="p-6 border-b border-adu-border bg-adu-surface">
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-[22px] font-medium text-adu-text mb-1">
                  {format(new Date(data.startsAt), "EEEE, MMMM do")}
                </p>
                <p className="text-adu-text/60 text-lg flex items-center gap-2">
                  <Clock className="w-5 h-5" /> {format(new Date(data.startsAt), "h:mma")}
                </p>
              </div>
              <Avatar className="w-5 h-5 border border-white shadow-subtle">
                 <AvatarImage src={data.staff?.avatarUrl} />
                 <AvatarFallback className="bg-adu-periwinkle/20 text-adu-periwinkle text-lg">
                   {data.staff?.fullName?.[0]}
                 </AvatarFallback>
              </Avatar>
            </div>
            
            <div className="space-y-4">
              {data.services.map((s: any, idx: number) => (
                <div key={idx} className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-adu-text">{s.name}</p>
                    <p className="text-sm text-adu-text/60">{s.duration} mins with {data.staff?.fullName}</p>
                  </div>
                  <p className="font-medium text-adu-text"><CurrencyDisplay amount={s.price} /></p>
                </div>
              ))}
            </div>
          </div>
          <div className="p-5 bg-adu-surface flex justify-between items-center">
             <span className="font-medium text-adu-text/60">Total</span>
             <span className="text-base font-medium text-adu-text"><CurrencyDisplay amount={grandTotal} /></span>
          </div>
        </div>

        {/* Client Details Form */}
        <div className="bg-adu-surface border border-adu-border rounded-[12px] p-6 shadow-subtle mb-8">
          <h3 className="text-lg font-medium text-adu-text mb-5">Your details</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-adu-text/70 mb-1.5">Full Name</label>
              <Input 
                value={fullName} 
                onChange={(e) => setFullName(e.target.value)} 
                placeholder="Jane Doe"
                className="h-8 bg-adu-surface-hover border-adu-border rounded-[12px] text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-adu-text/70 mb-1.5">Email (Optional for receipt)</label>
              <Input 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder="jane@example.com"
                type="email"
                className="h-8 bg-adu-surface-hover border-adu-border rounded-[12px] text-base"
              />
            </div>
            
            <div className="pt-4 flex gap-3 items-start">
              <input 
                type="checkbox" 
                id="policy" 
                checked={acceptedPolicy}
                onChange={(e) => setAcceptedPolicy(e.target.checked)}
                className="mt-1 w-5 h-5 rounded border-adu-border text-adu-text focus:ring-primary"
              />
              <label htmlFor="policy" className="text-sm text-adu-text/60 leading-relaxed">
                I agree to the <a href="#" className="underline">Cancellation Policy</a>. I understand that appointments cancelled within 24 hours may incur a fee.
              </label>
            </div>
          </div>
        </div>

        {/* Sticky Action Button */}
        <Button 
          disabled={!acceptedPolicy || !fullName.trim() || confirming}
          onClick={handleConfirm}
          className="w-full h-8 rounded-[16px] bg-white text-white hover:bg-white/90 text-lg font-medium shadow-sm transition-all"
        >
          {confirming ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Confirm My Appointment"}
        </Button>
      </div>
      
    </div>
  )
}
