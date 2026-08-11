"use client"

import { useState, useEffect, useCallback } from "react"
import { Search, Calendar, SlidersHorizontal, ArrowDownUp, ChevronDown, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { listAppointmentsAction } from "@/domains/scheduling/actions/appointment.actions"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { TransactionWorkspaceSheet } from "@/domains/revenue/components/transaction-workspace-sheet"

export function SalesAppointmentsView() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [checkoutAppt, setCheckoutAppt] = useState<any | null>(null)
  const [workspaceOpen, setWorkspaceOpen] = useState(false)

  const loadAppointments = useCallback(async () => {
    setLoading(true)
    const today = new Date()
    const res = await listAppointmentsAction({ date: today.toISOString() } as any)
    
    if (res.success) {
      // The backend returns an array of items (or an object with appointments if it's the legacy route)
      // We will normalize it here.
      const appointments = Array.isArray(res.data) ? res.data : ((res.data as any).appointments || [])
      
      const formatted = appointments.map((app: any) => {
        // Extract services
        const serviceNames = app.appointmentServices?.map((s: any) => s.service?.name).join(", ") || "Unknown Service"
        const price = app.appointmentServices?.reduce((sum: number, s: any) => sum + Number(s.price || 0), 0) || 0
        const duration = app.estimatedDurationMinutes ? `${Math.floor(app.estimatedDurationMinutes / 60)}h ${app.estimatedDurationMinutes % 60}min`.replace("0h ", "").replace(" 0min", "") : "1h"

        return {
          id: app.id,
          ref: `#${app.id.slice(-6).toUpperCase()}`,
          service: serviceNames,
          createdBy: app.createdBy || "System", // Ideally we'd join user, but we'll fallback
          createdDate: format(new Date(app.createdAt), "d MMM yyyy, h:mma").toLowerCase(),
          scheduledDate: format(new Date(app.startsAt), "d MMM yyyy, h:mma").toLowerCase(),
          duration: duration,
          teamMember: app.primaryStaff?.fullName || "Unknown Staff",
          price: `₹${price.toFixed(2)}`,
          status: app.status === "arrived" ? "Arrived" : app.status === "completed" ? "Completed" : "Booked",
          rawAppointment: app
        }
      })
      setData(formatted)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    loadAppointments()
  }, [loadAppointments])

  return (
    <div className="flex flex-col w-full min-h-full">
      <div className="px-10 py-10 max-w-[1400px] w-full mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-h4 font-medium text-adu-text tracking-tight">Appointments</h1>
            <p className="text-adu-text-secondary text-subheading">Search today's appointments and complete checkout.</p>
          </div>
          <Button variant="ghost" className="flex items-center gap-2 border border-adu-border font-button2 hover:bg-adu-surface-hover transition-colors"> Export <ChevronDown className="w-4 h-4 text-adu-text-secondary" />
          </Button>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between gap-3 mt-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-adu-text-muted" />
              <input 
                type="text" 
                placeholder="Search by Reference or Client" 
                className="h-10 pl-10 pr-4 w-[280px] rounded-full bg-transparent border border-adu-border text-adu-text text-body2 placeholder:text-adu-text-muted focus:outline-none focus:border-adu-border transition-colors"
              />
            </div>
            
            <Button variant="ghost" className="flex items-center gap-2 border border-adu-border font-button2 hover:bg-adu-surface-hover transition-colors"> Today <Calendar className="w-4 h-4 text-adu-text-secondary" />
            </Button>
          </div>
        </div>

        {/* Table Content */}
        <div className="mt-4">
          <div className="overflow-hidden border border-adu-border rounded-[12px] bg-transparent">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-adu-border bg-adu-surface">
                <th className="px-5 py-4 text-subtitle2 text-adu-text border-r border-adu-border last:border-r-0">Ref #</th>
                <th className="px-5 py-4 text-subtitle2 text-adu-text border-r border-adu-border last:border-r-0">Service</th>
                <th className="px-5 py-4 text-subtitle2 text-adu-text border-r border-adu-border last:border-r-0">Created by</th>
                <th className="px-5 py-4 text-subtitle2 text-adu-text flex items-center gap-1 border-r border-adu-border last:border-r-0">Created Date <ArrowDownUp className="w-3.5 h-3.5 text-adu-text-muted" /></th>
                <th className="px-5 py-4 text-subtitle2 text-adu-text flex items-center gap-1 border-r border-adu-border last:border-r-0">Scheduled Date <ChevronDown className="w-3.5 h-3.5 text-adu-text-muted" /></th>
                <th className="px-5 py-4 text-subtitle2 text-adu-text border-r border-adu-border last:border-r-0">Duration</th>
                <th className="px-5 py-4 text-subtitle2 text-adu-text border-r border-adu-border last:border-r-0">Team member</th>
                <th className="px-5 py-4 text-subtitle2 text-adu-text text-right border-r border-adu-border last:border-r-0">Price</th>
                <th className="px-5 py-4 text-subtitle2 text-adu-text pl-8 border-r border-adu-border last:border-r-0">Status</th>
                <th className="px-5 py-4 text-subtitle2 text-adu-text text-right border-r border-adu-border last:border-r-0">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-adu-text-muted">Loading today's appointments...</td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-adu-text-muted">No appointments found for today.</td>
                </tr>
              ) : (
                data.map((row, i) => (
                  <tr key={i} className="border-b border-adu-border last:border-b-0 hover:bg-adu-surface-hover transition-colors group">
                    <td className="px-5 py-4 text-body2 text-adu-zoom hover:underline cursor-pointer border-r border-adu-border last:border-r-0">{row.ref}</td>
                    <td className="px-5 py-4 text-body2 text-adu-text border-r border-adu-border last:border-r-0">{row.service}</td>
                    <td className="px-5 py-4 text-body2 text-adu-text border-r border-adu-border last:border-r-0">{row.createdBy}</td>
                    <td className="px-5 py-4 text-body2 text-adu-text border-r border-adu-border last:border-r-0">{row.createdDate}</td>
                    <td className="px-5 py-4 text-body2 text-adu-text border-r border-adu-border last:border-r-0">{row.scheduledDate}</td>
                    <td className="px-5 py-4 text-body2 text-adu-text border-r border-adu-border last:border-r-0">{row.duration}</td>
                    <td className="px-5 py-4 text-body2 text-adu-text border-r border-adu-border last:border-r-0">{row.teamMember}</td>
                    <td className="px-5 py-4 text-body2 text-adu-text text-right border-r border-adu-border last:border-r-0">{row.price}</td>
                    <td className="px-5 py-4 pl-8 border-r border-adu-border last:border-r-0">
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-1 rounded-full text-caption1",
                        row.status === "Booked" || row.status === "Arrived"
                          ? "bg-primary/20/60 text-signal-teal border border-adu-border" 
                          : "bg-adu-surface-hover text-adu-text-secondary border border-adu-border"
                      )}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right border-r border-adu-border last:border-r-0">
                      {row.status !== "Completed" && (
                        <Button 
                          onClick={() => {
                            setCheckoutAppt(row.rawAppointment || row)
                            setWorkspaceOpen(true)
                          }}
                          className="bg-adu-zoom hover:bg-adu-zoom/80 font-button2 transition-colors flex items-center gap-1.5 ml-auto"
                        > 
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Checkout
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
          <div className="mt-8 text-center text-body2 text-adu-text-secondary">
            Showing {data.length} results for today
          </div>
        </div>

      </div>
      
      <TransactionWorkspaceSheet 
        open={workspaceOpen} 
        onOpenChange={(open) => {
          setWorkspaceOpen(open)
          if (!open) setCheckoutAppt(null)
        }}
        appointment={checkoutAppt}
        onComplete={() => {
          setWorkspaceOpen(false)
          setCheckoutAppt(null)
          loadAppointments()
        }}
      />
    </div>
  )
}
