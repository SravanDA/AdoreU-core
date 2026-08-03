"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { getClientPortalDataAction, cancelPortalAppointmentAction } from "@/domains/guest/actions/client-portal.actions"
import { Button } from "@/components/ui/button"
import { Calendar, CheckCircle2, Clock, Loader2, LogOut, Settings, User, X, Ticket, History } from "lucide-react"
import { format } from "date-fns"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export default function ClientPortalPage() {
  const params = useParams()
  const token = params.token as string

  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState("")
  
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const loadData = async () => {
    if (!token) return
    const res = await getClientPortalDataAction(token)
    if (res.success) {
      setData(res.data)
    } else {
      setError(res.error || "Invalid link")
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [token])

  const handleCancel = async (id: string) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return
    
    setCancellingId(id)
    const res = await cancelPortalAppointmentAction(token, id, "Cancelled via Client Portal")
    if (res.success) {
      // Reload data to reflect cancellation
      await loadData()
    } else {
      alert(res.error || "Failed to cancel appointment")
    }
    setCancellingId(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-adu-periwinkle" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-2xl font-medium text-[#0A0A0A] mb-2">Link Expired</h1>
        <p className="text-[#0A0A0A]/60 max-w-sm">{error}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Header */}
      <div className="bg-[#0A0A0A] text-white pt-12 pb-24 px-6 rounded-b-[40px] shadow-lg">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold tracking-widest text-white/40 uppercase mb-2">
              {data.workspace?.name || "AdoreU"}
            </h2>
            <h1 className="text-3xl font-medium tracking-tight">
              Hi, {data.fullName.split(" ")[0]}!
            </h1>
          </div>
          <Avatar className="w-16 h-16 border-2 border-white/20">
            <AvatarFallback className="bg-white/10 text-white text-xl">
              {data.fullName?.[0]}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 -mt-16 space-y-6">
        
        {/* Upcoming Appointments */}
        <section>
          <div className="flex items-center gap-2 mb-4 px-2">
            <Calendar className="w-5 h-5 text-[#0A0A0A]/60" />
            <h2 className="text-lg font-medium text-[#0A0A0A]">Upcoming Appointments</h2>
          </div>
          
          {data.upcomingAppointments.length === 0 ? (
            <div className="bg-white rounded-[24px] p-8 text-center shadow-sm border border-[#E5E5E5]">
              <p className="text-[#0A0A0A]/60 mb-6">You don't have any upcoming appointments.</p>
              <Button className="bg-[#0A0A0A] text-white rounded-full px-8">Book Now</Button>
            </div>
          ) : (
            <div className="space-y-4">
              {data.upcomingAppointments.map((appt: any) => (
                <div key={appt.id} className="bg-white border border-[#E5E5E5] rounded-[24px] overflow-hidden shadow-sm">
                  <div className="p-6 bg-[#FDFDFD]">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-xl font-medium text-[#0A0A0A]">
                          {format(new Date(appt.startsAt), "EEEE, MMMM do")}
                        </p>
                        <p className="text-[#0A0A0A]/60 flex items-center gap-2 mt-1">
                          <Clock className="w-4 h-4" /> {format(new Date(appt.startsAt), "h:mma")}
                        </p>
                      </div>
                      <div className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full uppercase tracking-wider">
                        {appt.status}
                      </div>
                    </div>
                    
                    <div className="space-y-3 pt-4 border-t border-[#E5E5E5]/50">
                      {appt.services.map((s: any, i: number) => (
                        <div key={i} className="flex justify-between">
                          <div>
                            <p className="font-medium text-[#0A0A0A]">{s.name}</p>
                            <p className="text-sm text-[#0A0A0A]/60">with {appt.staff?.fullName}</p>
                          </div>
                          <p className="font-medium text-[#0A0A0A]"><CurrencyDisplay amount={s.price} /></p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-2 bg-[#F9F9F9] flex gap-2">
                    <Button 
                      variant="outline" 
                      className="flex-1 rounded-[16px] h-12 text-[#FF4B4B] border-transparent hover:bg-[#FF4B4B]/10 hover:text-[#FF4B4B]"
                      onClick={() => handleCancel(appt.id)}
                      disabled={cancellingId === appt.id}
                    >
                      {cancellingId === appt.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Cancel"}
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 rounded-[16px] h-12 border-[#E5E5E5] text-[#0A0A0A] hover:bg-[#E5E5E5]/50"
                    >
                      Reschedule
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Packages / Memberships */}
        {data.entitlements.length > 0 && (
          <section className="pt-4">
            <div className="flex items-center gap-2 mb-4 px-2">
              <Ticket className="w-5 h-5 text-[#0A0A0A]/60" />
              <h2 className="text-lg font-medium text-[#0A0A0A]">Your Packages</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {data.entitlements.map((e: any) => (
                <div key={e.id} className="bg-[#0A0A0A] text-white p-5 rounded-[20px] shadow-sm">
                  <p className="text-xs text-white/60 uppercase tracking-widest font-semibold mb-1">Package</p>
                  <p className="font-medium text-lg leading-tight mb-4">{e.name}</p>
                  {e.balance !== null && (
                     <div className="text-2xl font-semibold mb-1">{e.balance} left</div>
                  )}
                  {e.expiresAt && (
                    <p className="text-xs text-white/60">Expires {format(new Date(e.expiresAt), "MMM d, yyyy")}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Past Visits */}
        {data.pastVisits.length > 0 && (
          <section className="pt-4">
            <div className="flex items-center gap-2 mb-4 px-2">
              <History className="w-5 h-5 text-[#0A0A0A]/60" />
              <h2 className="text-lg font-medium text-[#0A0A0A]">Past Visits</h2>
            </div>
            <div className="bg-white border border-[#E5E5E5] rounded-[24px] overflow-hidden shadow-sm">
              {data.pastVisits.map((v: any, i: number) => (
                <div key={v.id} className={`p-5 flex items-center justify-between ${i !== data.pastVisits.length - 1 ? 'border-b border-[#E5E5E5]' : ''}`}>
                  <div>
                    <p className="font-medium text-[#0A0A0A]">{format(new Date(v.startsAt), "MMMM do, yyyy")}</p>
                    <p className="text-sm text-[#0A0A0A]/60">
                      {v.services.map((s:any) => s.name).join(", ")}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" className="text-adu-periwinkle font-medium hover:bg-adu-periwinkle/10 rounded-full">
                    Rebook
                  </Button>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  )
}
