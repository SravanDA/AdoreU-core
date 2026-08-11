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
        <p className="text-adu-text/60 max-w-sm">{error}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-adu-surface pb-24">
      {/* Header */}
      <div className="bg-white text-white pt-12 pb-24 px-6 rounded-b-[40px] shadow-subtle-2">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium tracking-tight text-white/40 uppercase mb-2">
              {data.workspace?.name || "AdoreU"}
            </h2>
            <h1 className="text-xl tracking-tight font-medium tracking-tight">
              Hi, {data.fullName.split(" ")[0]}!
            </h1>
          </div>
          <Avatar className="w-5 h-5 border border-adu-tint/20">
            <AvatarFallback className="bg-adu-tint/[0.08] text-white text-base">
              {data.fullName?.[0]}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 -mt-16 space-y-6">
        
        {/* Upcoming Appointments */}
        <section>
          <div className="flex items-center gap-2 mb-4 px-2">
            <Calendar className="w-5 h-5 text-adu-text/60" />
            <h2 className="text-lg font-medium text-adu-text">Upcoming Appointments</h2>
          </div>
          
          {data.upcomingAppointments.length === 0 ? (
            <div className="bg-adu-surface rounded-[12px] p-8 text-center shadow-subtle border border-adu-border">
              <p className="text-adu-text/60 mb-6">You don't have any upcoming appointments.</p>
              <Button className="bg-white text-white rounded-full px-8">Book Now</Button>
            </div>
          ) : (
            <div className="space-y-4">
              {data.upcomingAppointments.map((appt: any) => (
                <div key={appt.id} className="bg-adu-surface border border-adu-border rounded-[12px] overflow-hidden shadow-subtle">
                  <div className="p-6 bg-adu-surface">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-base font-medium text-adu-text">
                          {format(new Date(appt.startsAt), "EEEE, MMMM do")}
                        </p>
                        <p className="text-adu-text/60 flex items-center gap-2 mt-1">
                          <Clock className="w-4 h-4" /> {format(new Date(appt.startsAt), "h:mma")}
                        </p>
                      </div>
                      <div className="px-3 py-1 bg-adu-success/10 text-adu-success text-xs font-medium rounded-full uppercase tracking-tight">
                        {appt.status}
                      </div>
                    </div>
                    
                    <div className="space-y-3 pt-4 border-t border-adu-border/50">
                      {appt.services.map((s: any, i: number) => (
                        <div key={i} className="flex justify-between">
                          <div>
                            <p className="font-medium text-adu-text">{s.name}</p>
                            <p className="text-sm text-adu-text/60">with {appt.staff?.fullName}</p>
                          </div>
                          <p className="font-medium text-adu-text"><CurrencyDisplay amount={s.price} /></p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-2 bg-adu-surface-hover flex gap-2">
                    <Button 
                      variant="outline" 
                      className="flex-1 rounded-[16px] h-8 text-destructive border-transparent hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => handleCancel(appt.id)}
                      disabled={cancellingId === appt.id}
                    >
                      {cancellingId === appt.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Cancel"}
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 rounded-[16px] h-8 border-adu-border text-adu-text hover:bg-adu-surface-hover"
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
              <Ticket className="w-5 h-5 text-adu-text/60" />
              <h2 className="text-lg font-medium text-adu-text">Your Packages</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {data.entitlements.map((e: any) => (
                <div key={e.id} className="bg-white text-white p-5 rounded-[12px] shadow-subtle">
                  <p className="text-xs text-white/60 uppercase tracking-tight font-medium mb-1">Package</p>
                  <p className="font-medium text-lg leading-tight mb-4">{e.name}</p>
                  {e.balance !== null && (
                     <div className="text-lg tracking-tight font-medium mb-1">{e.balance} left</div>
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
              <History className="w-5 h-5 text-adu-text/60" />
              <h2 className="text-lg font-medium text-adu-text">Past Visits</h2>
            </div>
            <div className="bg-adu-surface border border-adu-border rounded-[12px] overflow-hidden shadow-subtle">
              {data.pastVisits.map((v: any, i: number) => (
                <div key={v.id} className={`p-5 flex items-center justify-between ${i !== data.pastVisits.length - 1 ? 'border-b border-adu-border' : ''}`}>
                  <div>
                    <p className="font-medium text-adu-text">{format(new Date(v.startsAt), "MMMM do, yyyy")}</p>
                    <p className="text-sm text-adu-text/60">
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
