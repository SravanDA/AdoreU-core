"use client"

// AdoreU — Shifts Management View (Fresha 2.0)
// Design: Weekly grid showing staff shifts with color-coded blocks.
// Fresha pattern: Staff rows × day columns, click-to-add shifts.

import { useState, useEffect, useCallback } from "react"
import { listShiftsAction, createShiftAction, deleteShiftAction } from "../actions/payroll.actions"
import { listTeamMembersAction } from "../actions/team.actions"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import { Plus, ChevronLeft, ChevronRight, Clock, Trash2, Calendar } from "lucide-react"
import { format, addDays, startOfWeek, endOfWeek, isSameDay } from "date-fns"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

interface ShiftItem {
  id: string
  date: string
  startTime: string
  endTime: string
  breakMinutes: number
  shiftType: string
  status: string
  teamMember: { id: string; fullName: string; avatarUrl: string | null; roleLegacy: string | null; roleId: string | null }
}

interface StaffMember {
  id: string
  fullName: string
  avatarUrl: string | null
  roleLegacy: string
}

export function ShiftsView() {
  const [shifts, setShifts] = useState<ShiftItem[]>([])
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [loading, setLoading] = useState(true)
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [addOpen, setAddOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Form
  const [formStaff, setFormStaff] = useState("")
  const [formDate, setFormDate] = useState("")
  const [formStart, setFormStart] = useState("09:00")
  const [formEnd, setFormEnd] = useState("18:00")
  const [formBreak, setFormBreak] = useState("30")
  const [creating, setCreating] = useState(false)

  const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 })
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const fetchData = useCallback(async () => {
    setLoading(true)
    const [shiftRes, staffRes] = await Promise.all([
      listShiftsAction({ startDate: format(weekStart, "yyyy-MM-dd"), endDate: format(weekEnd, "yyyy-MM-dd") }),
      listTeamMembersAction(),
    ])
    if (shiftRes.success) setShifts(shiftRes.data as any)
    if (staffRes.success) setStaff((staffRes.data as any[]).filter((s: any) => s.status === "active"))
    setLoading(false)
  }, [weekStart])

  useEffect(() => { fetchData() }, [fetchData])

  async function handleCreate() {
    if (!formStaff || !formDate) return
    setCreating(true)
    const res = await createShiftAction({
      teamMemberId: formStaff,
      date: formDate,
      startTime: formStart,
      endTime: formEnd,
      breakMinutes: parseInt(formBreak) || 0,
    })
    setCreating(false)
    if (res.success) {
      toast.success("Shift added")
      setAddOpen(false)
      fetchData()
    } else {
      toast.error(res.error || "Failed")
    }
  }

  async function handleDelete() {
    if (!deleteId) return
    setIsDeleting(true)
    await deleteShiftAction(deleteId)
    setIsDeleting(false)
    setDeleteId(null)
    fetchData()
  }

  function getShiftsForCell(staffId: string, day: Date) {
    return shifts.filter(s => s.teamMember.id === staffId && isSameDay(new Date(s.date), day))
  }

  return (
    <div className="w-full min-h-full">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-base font-medium text-adu-text">Shifts</h1>
            <p className="text-sm text-adu-text-muted mt-1">
              {format(weekStart, "d MMM")} – {format(weekEnd, "d MMM yyyy")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-adu-surface rounded-[12px] p-0.5">
              <Button onClick={() => setWeekStart(addDays(weekStart, -7))} className="w-7 h-7 flex items-center justify-center rounded-[12px] text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))} className="h-7 px-3 text-xs font-medium rounded-[12px] text-adu-text-muted hover:text-adu-text transition-all">
                This week
              </Button>
              <Button onClick={() => setWeekStart(addDays(weekStart, 7))} className="w-7 h-7 flex items-center justify-center rounded-[12px] text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-colors">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            <Button
              onClick={() => { setAddOpen(true); setFormDate(format(new Date(), "yyyy-MM-dd")); }}
              className="flex items-center gap-2 h-10 px-4 rounded-[12px] text-sm font-medium text-adu-text-inverse bg-adu-neon text-white border-transparent hover:opacity-90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add shift
            </Button>
          </div>
        </div>

        {/* Grid */}
        <div className="border border-adu-border rounded-[16px] overflow-hidden">
          <div className="grid" style={{ gridTemplateColumns: `180px repeat(7, 1fr)` }}>
            {/* Header row */}
            <div className="px-4 py-3 border-b border-r border-adu-border bg-adu-surface text-xs font-medium text-adu-text-muted">
              staff
            </div>
            {days.map(day => (
              <div key={day.toISOString()} className={cn(
                "px-3 py-3 border-b border-r border-adu-border text-center",
                isSameDay(day, new Date()) ? "bg-adu-accent/5" : "bg-adu-surface"
              )}>
                <p className="text-micro font-medium text-adu-text-muted uppercase">{format(day, "EEE")}</p>
                <p className={cn("text-sm font-medium", isSameDay(day, new Date()) ? "text-adu-accent/70" : "text-adu-text")}>
                  {format(day, "d")}
                </p>
              </div>
            ))}

            {/* staff rows */}
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="contents">
                  <div className="px-4 py-4 border-b border-r border-adu-border">
                    <div className="h-4 w-24 adu-shimmer rounded" />
                  </div>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <div key={j} className="px-2 py-4 border-b border-r border-adu-border">
                      <div className="h-8 adu-shimmer rounded" />
                    </div>
                  ))}
                </div>
              ))
            ) : staff.map(member => (
              <div key={member.id} className="contents group">
                <div className="px-4 py-3 border-b border-r border-adu-border flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-adu-surface-hover flex items-center justify-center text-micro font-medium text-adu-text shrink-0">
                    {member.fullName.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-adu-text truncate">{member.fullName}</p>
                    <p className="text-micro text-adu-text-muted">{member.roleLegacy}</p>
                  </div>
                </div>
                {days.map(day => {
                  const cellShifts = getShiftsForCell(member.id, day)
                  return (
                    <div key={day.toISOString()} className={cn(
                      "px-1 py-1 border-b border-r border-adu-border min-h-[52px]",
                      isSameDay(day, new Date()) ? "bg-adu-accent/[0.03]" : ""
                    )}>
                      {cellShifts.map(s => (
                        <div
                          key={s.id}
                          className="bg-adu-accent/15 border border-adu-accent/20 rounded-[12px] px-2 py-1 mb-0.5 group/shift cursor-pointer hover:bg-adu-accent/25 transition-colors relative"
                        >
                          <p className="text-micro font-medium text-adu-accent/70">
                            {format(new Date(s.startTime), "HH:mm")} – {format(new Date(s.endTime), "HH:mm")}
                          </p>
                          <Button
                            onClick={() => setDeleteId(s.id)}
                            className="absolute top-0.5 right-0.5 w-4 h-4 rounded flex items-center justify-center text-adu-critical/70 hover:bg-adu-critical/10/20 opacity-0 group-hover/shift:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Shift Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="bg-adu-background border border-adu-border text-adu-text max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-medium">Add shift</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label className="text-xs text-adu-text-muted uppercase tracking-tight">staff member *</Label>
              <select value={formStaff} onChange={e => setFormStaff(e.target.value)} className="mt-1 w-full h-10 px-3 rounded-[12px] bg-adu-surface border border-adu-border text-sm text-adu-text outline-none">
                <option value="">Select staff</option>
                {staff.map(s => <option key={s.id} value={s.id}>{s.fullName}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs text-adu-text-muted uppercase tracking-tight">Date *</Label>
              <Input type="date" value={formDate} onChange={e => setFormDate(e.target.value)} className="mt-1 bg-adu-surface border-adu-border" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-adu-text-muted uppercase tracking-tight">Start</Label>
                <Input type="time" value={formStart} onChange={e => setFormStart(e.target.value)} className="mt-1 bg-adu-surface border-adu-border" />
              </div>
              <div>
                <Label className="text-xs text-adu-text-muted uppercase tracking-tight">End</Label>
                <Input type="time" value={formEnd} onChange={e => setFormEnd(e.target.value)} className="mt-1 bg-adu-surface border-adu-border" />
              </div>
            </div>
            <div>
              <Label className="text-xs text-adu-text-muted uppercase tracking-tight">Break (min)</Label>
              <Input type="number" value={formBreak} onChange={e => setFormBreak(e.target.value)} className="mt-1 bg-adu-surface border-adu-border" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => setAddOpen(false)} className="px-4 py-2 text-sm text-adu-text-secondary border border-adu-border rounded-[12px] hover:bg-adu-surface-hover transition-colors">Cancel</Button>
              <Button onClick={handleCreate} disabled={creating || !formStaff || !formDate} className="font-medium hover:opacity-90 transition-colors disabled:opacity-50"> {creating ? "Adding..." : "Add shift"} </Button> </div> </div> </DialogContent> </Dialog> <DestructiveActionDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete shift"
        impact="This shift will be permanently removed."
        actionLabel="Delete"
        isProcessing={isDeleting}
      />
    </div>
  )
}
