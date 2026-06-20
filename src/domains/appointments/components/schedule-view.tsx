"use client"

// AdoreU — Schedule View (Schedule Excellence v1)
// Flagship screen. Absolute-positioned appointments.
// Click-to-create popup. Detail drawer. Clean header.

import { useState, useEffect, useCallback, useRef } from "react"
import { Calendar as CalendarIcon, MapPin, ChevronLeft, ChevronRight, CheckCircle2, Clock, Check, CalendarDays, Plus, User, FileText, Inbox } from "lucide-react"
import { format, addDays, subDays, startOfDay } from "date-fns"
import { listAppointmentsAction, rescheduleAppointmentAction, updateAppointmentAction } from "../actions/appointment.actions"
import { listTeamMembersAction, getStaffIntelligenceAction } from "@/domains/team/actions/team.actions"
import { AppointmentCard } from "./appointment-card"
import { AppointmentDetailDrawer } from "./appointment-detail-drawer"
import { EmptyState } from "@/components/ui/empty-state"
import { ScheduleGridSkeleton } from "./schedule-grid-skeleton"
import { BookAppointmentSheet } from "./book-appointment-sheet"
import { BlockTimeDialog } from "./block-time-dialog"
import { OperationsPanelSheet } from "./operations-panel-sheet"
import { CustomerQuickPeekSheet } from "@/domains/customers/components/customer-quick-peek-sheet"
import { TransactionWorkspaceSheet } from "@/domains/checkout/components/transaction-workspace-sheet"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { AppointmentDetail } from "../types/appointment.types"
import { DndContext, useDraggable, DragEndEvent, useSensor, useSensors, PointerSensor } from "@dnd-kit/core"
import { restrictToWindowEdges } from "@dnd-kit/modifiers"
import { toast } from "sonner"

const HOURS = Array.from({ length: 13 }, (_, i) => i + 8) // 8 AM – 8 PM
const HOUR_HEIGHT = 80
const TIME_COL_WIDTH = 56

function DraggableWrapper({ id, appointment, children }: { id: string, appointment: AppointmentDetail, children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: id,
    data: { appointment },
  })

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.8 : undefined,
  } : undefined

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes} className="w-full h-full relative outline-none touch-none">
      {children}
    </div>
  )
}

export function ScheduleView({ initialData }: { initialData?: { appointments: AppointmentDetail[], staff: any[], staffIntelMap: any } }) {
  const [date, setDate] = useState(startOfDay(new Date()))
  const [appointments, setAppointments] = useState<AppointmentDetail[]>(initialData?.appointments || [])
  const [staff, setStaff] = useState<{ id: string; fullName: string; avatarUrl: string | null; role: string }[]>(initialData?.staff || [])
  const [staffIntelMap, setStaffIntelMap] = useState<Record<string, any>>(initialData?.staffIntelMap || {})
  const [loading, setLoading] = useState(!initialData)
  const [isInitialMount, setIsInitialMount] = useState(true)

  // Sheets / drawers
  const [bookingOpen, setBookingOpen] = useState(false)
  const [blockTimeOpen, setBlockTimeOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [checkoutAppt, setCheckoutAppt] = useState<AppointmentDetail | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailAppt, setDetailAppt] = useState<AppointmentDetail | null>(null)
  const [opsPanelOpen, setOpsPanelOpen] = useState(false)
  const [quickPeekCustomerId, setQuickPeekCustomerId] = useState<string | null>(null)
  const [quickPeekOpen, setQuickPeekOpen] = useState(false)

  // Click-to-create popup
  const [createPopup, setCreatePopup] = useState<{ x: number; y: number; staffId: string; hour: number; minute: number } | null>(null)
  const [prefillStaffId, setPrefillStaffId] = useState<string | undefined>()
  const [prefillTime, setPrefillTime] = useState<Date | undefined>()

  // Resizing state
  const [resizing, setResizing] = useState<{ id: string; initialY: number; currentY: number; initialDuration: number } | null>(null)

  // View Mode
  const [viewMode, setViewMode] = useState<"day" | "week">("day")
  const [weekStaffId, setWeekStaffId] = useState<string>("all")

  // Current time
  const [now, setNow] = useState(new Date())
  const gridRef = useRef<HTMLDivElement>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  )

  const getWeekRange = (currentDate: Date) => {
    const d = new Date(currentDate)
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1) // Start on Monday
    const monday = new Date(d.setDate(diff))
    monday.setHours(0, 0, 0, 0)
    
    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)
    sunday.setHours(23, 59, 59, 999)
    
    return { monday, sunday }
  }

  const fetchData = useCallback(async () => {
    if (isInitialMount && initialData) {
      setIsInitialMount(false)
      return
    }

    setLoading(true)
    
    let from = new Date(date)
    let to = new Date(date)
    
    if (viewMode === "week") {
      const { monday, sunday } = getWeekRange(date)
      from = monday
      to = sunday
    } else {
      from.setHours(0, 0, 0, 0)
      to.setHours(23, 59, 59, 999)
    }

    const [apptResult, staffResult] = await Promise.all([
      listAppointmentsAction({ from, to }),
      listTeamMembersAction({ status: "active" }),
    ])
    if (apptResult.success) setAppointments(apptResult.data as unknown as AppointmentDetail[])
    if (staffResult.success) {
      const activeStaff = (staffResult.data as typeof staff).filter((s) => s.role === "professional" || s.role === "owner")
      setStaff(activeStaff)
      
      // Fetch intelligence for subtle signals
      const intelPromises = activeStaff.map(s => getStaffIntelligenceAction(s.id))
      const intelResults = await Promise.all(intelPromises)
      const newIntelMap: Record<string, any> = {}
      intelResults.forEach((res, index) => {
        if (res.success) {
          newIntelMap[activeStaff[index].id] = res.data
        }
      })
      setStaffIntelMap(newIntelMap)
    }
    setLoading(false)
  }, [date, isInitialMount, initialData])

  useEffect(() => { fetchData() }, [fetchData])
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(interval)
  }, [])

  // Dismiss popup on click outside
  useEffect(() => {
    if (!createPopup) return
    const dismiss = () => setCreatePopup(null)
    window.addEventListener("click", dismiss, { once: true })
    return () => window.removeEventListener("click", dismiss)
  }, [createPopup])

  const isToday = format(date, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd")
  
  // For week view
  const { monday, sunday } = getWeekRange(date)
  const daysOfWeek = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })

  // Filter appointments for Week View based on staff
  const displayAppointments = viewMode === "week" && weekStaffId !== "all" 
    ? appointments.filter(a => a.primaryStaff.id === weekStaffId || a.appointmentServices.some(s => s.staff.some(st => st.staffId === weekStaffId)))
    : appointments

  const activeCount = displayAppointments.filter(a => !["cancelled", "no_show"].includes(a.status)).length
  const inServiceCount = displayAppointments.filter(a => a.status === "in_service").length

  // Current time line position
  const currentHour = now.getHours()
  const currentMinute = now.getMinutes()
  
  // Only show time line if viewing today in Day mode, or if viewing the current week in Week mode
  const showTimeLine = viewMode === "day" 
    ? isToday 
    : now >= monday && now <= sunday

  const timeLineTop = showTimeLine && currentHour >= 8 && currentHour <= 20
    ? (currentHour - 8) * HOUR_HEIGHT + (currentMinute / 60) * HOUR_HEIGHT
    : -1

  const gridHeight = HOURS.length * HOUR_HEIGHT
  
  const columns = viewMode === "day" ? staff : daysOfWeek;
  const minColWidth = 180;
  const totalMinWidth = TIME_COL_WIDTH + columns.length * minColWidth;
  const colWidth = columns.length > 0 ? `calc((100% - ${TIME_COL_WIDTH}px) / ${columns.length})` : "0px"

  function getApptPosition(appt: AppointmentDetail) {
    const start = new Date(appt.startsAt)
    const top = (start.getHours() - 8) * HOUR_HEIGHT + (start.getMinutes() / 60) * HOUR_HEIGHT
    const duration = appt.estimatedDurationMinutes || 30
    const height = Math.max(28, (duration / 60) * HOUR_HEIGHT - 2)
    return { top, height }
  }

  function handleCellClick(e: React.MouseEvent, columnId: string, hour: number) {
    e.stopPropagation()
    // Calculate minute from Y position within cell
    const cell = e.currentTarget as HTMLElement
    const rect = cell.getBoundingClientRect()
    const yInCell = e.clientY - rect.top
    const minute = Math.round((yInCell / HOUR_HEIGHT) * 60 / 15) * 15 // snap to 15 min
    setCreatePopup({
      x: e.clientX,
      y: e.clientY,
      staffId: columnId,
      hour,
      minute: minute >= 60 ? 45 : minute,
    })
  }

  function handleQuickBook() {
    if (!createPopup) return
    const bookDate = new Date(date)
    bookDate.setHours(createPopup.hour, createPopup.minute, 0, 0)
    setPrefillStaffId(createPopup.staffId)
    setPrefillTime(bookDate)
    setCreatePopup(null)
    setBookingOpen(true)
  }

  function handleQuickBlockTime() {
    if (!createPopup) return
    const bookDate = new Date(date)
    bookDate.setHours(createPopup.hour, createPopup.minute, 0, 0)
    setPrefillStaffId(createPopup.staffId)
    setPrefillTime(bookDate)
    setCreatePopup(null)
    setBlockTimeOpen(true)
  }

  function handleSelectAppointment(appt: AppointmentDetail) {
    setDetailAppt(appt)
    setDetailOpen(true)
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, delta } = event
    if (!delta.x && !delta.y) return

    const appt = active.data.current?.appointment as AppointmentDetail
    if (!appt) return

    let colIndex = -1;
    if (viewMode === "day") {
      colIndex = staff.findIndex(s => s.id === appt.primaryStaff.id)
    } else {
      const apptDate = new Date(appt.startsAt).toISOString().split("T")[0]
      colIndex = daysOfWeek.findIndex(d => d.toISOString().split("T")[0] === apptDate)
    }
    
    if (colIndex < 0) return

    // Calculate new column
    const colWidthPx = gridRef.current ? (gridRef.current.offsetWidth - TIME_COL_WIDTH) / columns.length : 0
    let newColIndex = colIndex
    if (colWidthPx > 0) {
      const colShift = Math.round(delta.x / colWidthPx)
      newColIndex = Math.max(0, Math.min(columns.length - 1, colIndex + colShift))
    }

    // Calculate new time
    const timeShiftMinutes = Math.round(delta.y / HOUR_HEIGHT * 60 / 15) * 15
    const newStartsAt = new Date(appt.startsAt)
    newStartsAt.setMinutes(newStartsAt.getMinutes() + timeShiftMinutes)

    let newStaffId = appt.primaryStaff.id
    if (viewMode === "day") {
      newStaffId = (columns[newColIndex] as any).id
    } else {
      // In week view, we move the date
      const newDate = columns[newColIndex] as Date
      newStartsAt.setFullYear(newDate.getFullYear(), newDate.getMonth(), newDate.getDate())
    }

    // Optimistic update locally
    setAppointments(prev => prev.map(a => 
      a.id === appt.id 
        ? { ...a, startsAt: newStartsAt as any, primaryStaff: { ...a.primaryStaff, id: newStaffId } } 
        : a
    ))

    // Server update
    const res = await rescheduleAppointmentAction(appt.id, {
      startsAt: newStartsAt,
      primaryStaffId: newStaffId
    })
    
    if (!res.success) {
      // Revert if failed
      fetchData()
    }
  }

  // Handle Resize
  useEffect(() => {
    if (!resizing) return
    
    function handlePointerMove(e: PointerEvent) {
      if (!resizing) return
      const deltaY = e.clientY - resizing.initialY
      const deltaMinutes = Math.round((deltaY / HOUR_HEIGHT) * 60 / 15) * 15
      const newDuration = Math.max(15, resizing.initialDuration + deltaMinutes)
      
      setResizing(prev => prev ? { ...prev, currentY: e.clientY } : null)

      setAppointments(prev => prev.map(a => 
        a.id === resizing.id ? { ...a, estimatedDurationMinutes: newDuration } : a
      ))
    }
    
    async function handlePointerUp() {
      if (!resizing) return
      const finalDuration = Math.max(15, resizing.initialDuration + Math.round(((resizing.currentY - resizing.initialY) / HOUR_HEIGHT) * 60 / 15) * 15)
      
      const currentResizing = resizing;
      setResizing(null)
      
      if (finalDuration !== currentResizing.initialDuration) {
        const res = await updateAppointmentAction(currentResizing.id, { estimatedDurationMinutes: finalDuration })
        if (!res.success) {
          toast.error("Failed to update duration")
          // Revert optimistically
          setAppointments(prev => prev.map(a => 
            a.id === currentResizing.id ? { ...a, estimatedDurationMinutes: currentResizing.initialDuration } : a
          ))
        } else {
          toast.success("Duration updated")
        }
      }
    }

    window.addEventListener("pointermove", handlePointerMove)
    window.addEventListener("pointerup", handlePointerUp)
    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
    }
  }, [resizing])

  return (
    <div className="flex flex-col h-full w-full">
      {/* ─── Header ─────────────────────────────────────── */}
      <div className="flex flex-col px-8 md:px-12 py-6 border-b border-white/[0.08] adu-reveal adu-delay-0 bg-white/[0.01]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
          <h1 className="text-[28px] font-light tracking-tight text-white flex items-center gap-4">
            {viewMode === "day" ? (
              <>
                <span>{isToday ? "Today" : format(date, "EEEE")},</span>
                <span className="text-adu-text-secondary font-normal">{format(date, "MMMM d")}</span>
              </>
            ) : (
              <>
                {format(monday, "MMM d")} - {format(sunday, "MMM d, yyyy")}
              </>
            )}
            {activeCount > 0 && (
              <span className="bg-white/[0.04] text-white border border-white/[0.08] text-[12px] font-semibold px-2 py-0.5 rounded-none ml-2">
                {activeCount}
              </span>
            )}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex items-center border border-white/[0.08] rounded-none">
            <button 
              onClick={() => { setViewMode("day"); setDate(startOfDay(new Date())); }} 
              className={`h-8 px-4 flex items-center justify-center text-[12px] font-bold uppercase tracking-wider rounded-none transition-colors border-r border-white/[0.08] ${viewMode === "day" ? "bg-white/[0.06] text-white" : "text-adu-text-secondary hover:text-white hover:bg-white/[0.02]"}`}
            >
              Day
            </button>
            <button 
              onClick={() => setViewMode("week")} 
              className={`h-8 px-4 flex items-center justify-center text-[12px] font-bold uppercase tracking-wider rounded-none transition-colors ${viewMode === "week" ? "bg-white/[0.06] text-white" : "text-adu-text-secondary hover:text-white hover:bg-white/[0.02]"}`}
            >
              Week
            </button>
          </div>

          {/* Date navigation */}
          <div className="flex items-center border border-white/[0.08] rounded-none">
            <button onClick={() => setDate(viewMode === "day" ? subDays(date, 1) : subDays(date, 7))} className="w-8 h-8 flex items-center justify-center rounded-none border-r border-white/[0.08] text-adu-text-secondary hover:text-white hover:bg-white/[0.04] transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => setDate(startOfDay(new Date()))} className={`h-8 px-4 flex items-center justify-center text-[12px] font-bold uppercase tracking-wider rounded-none transition-colors border-r border-white/[0.08] ${isToday && viewMode === "day" ? "text-white bg-white/[0.02]" : "text-adu-text-secondary hover:text-white hover:bg-white/[0.04]"}`}>
              Today
            </button>
            <button onClick={() => setDate(viewMode === "day" ? addDays(date, 1) : addDays(date, 7))} className="w-8 h-8 flex items-center justify-center rounded-none text-adu-text-secondary hover:text-white hover:bg-white/[0.04] transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="w-px h-4 bg-white/[0.08] mx-1" />

          <button 
            onClick={() => setOpsPanelOpen(true)} 
            className="relative w-8 h-8 flex items-center justify-center rounded-none border border-white/[0.08] text-adu-text-secondary hover:text-white hover:bg-white/[0.04] transition-colors"
          >
            <Inbox className="w-4 h-4" />
            {(appointments.filter(a => a.status === "checked_in" || a.status === "in_service" || a.status === "completed").length) > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center min-w-[16px] h-[16px] px-1 bg-white border border-[#0D0F10] text-[#0D0F10] text-[9px] font-bold rounded-none">
                {appointments.filter(a => a.status === "checked_in" || a.status === "in_service" || a.status === "completed").length}
              </span>
            )}
          </button>
        </div>
        </div>

        {/* Stats subtitle */}
        <div className="flex items-center justify-between adu-reveal adu-delay-1">
          <p className="text-[12px] text-adu-text-muted uppercase tracking-widest font-bold">
            {staff.length} staff
            {activeCount > 0 && <> · {activeCount} appointments</>}
            {inServiceCount > 0 && <span className="text-adu-lavender"> · {inServiceCount} in service</span>}
          </p>

          {viewMode === "week" && (
            <Select value={weekStaffId} onValueChange={(v) => v && setWeekStaffId(v)}>
              <SelectTrigger className="bg-transparent border border-white/[0.08] h-10 text-white rounded-none text-[12px] uppercase tracking-wider font-bold w-48 focus:ring-0">
                <SelectValue placeholder="All Staff" />
              </SelectTrigger>
              <SelectContent className="bg-adu-background border-white/[0.08] rounded-none shadow-2xl">
                <SelectItem value="all" className="rounded-none hover:bg-white/[0.04]">All Staff</SelectItem>
                {staff.map(s => (
                  <SelectItem key={s.id} value={s.fullName} className="rounded-none hover:bg-white/[0.04]">{s.fullName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {/* ─── Calendar ───────────────────────────────────── */}
      <DndContext onDragEnd={handleDragEnd} modifiers={[restrictToWindowEdges]} sensors={sensors}>
        <div className="flex-1 overflow-auto hide-scrollbar rounded-none adu-reveal adu-delay-2 relative">
        {loading ? (
          <ScheduleGridSkeleton columnCount={columns.length || 4} colWidth={colWidth} />
        ) : staff.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              heading="No staff active"
              body="Add team members to see their schedule for the day."
            />
          </div>
        ) : (
          <div className="relative mt-2" style={{ minWidth: `${totalMinWidth}px` }}>
            {/* Column headers */}
            <div className="flex items-center sticky top-0 z-30 bg-adu-background py-5 border-b border-white/[0.08]">
              {/* Top-left corner spacer to cover time labels when scrolling down */}
              <div className="shrink-0 bg-adu-background z-40 self-stretch" style={{ width: `${TIME_COL_WIDTH}px` }} />
              {viewMode === "day" ? (
                // Day View: Staff Columns
                (columns as typeof staff).map((s) => {
                  const count = displayAppointments.filter(a => a.primaryStaff.id === s.id && !["cancelled", "no_show"].includes(a.status)).length
                  
                  // Staff Availability Signal
                  const currentAppt = displayAppointments.find(a => 
                    a.primaryStaff.id === s.id && 
                    !["cancelled", "no_show", "completed"].includes(a.status) &&
                    new Date(a.startsAt) <= now && 
                    (a.endsAt ? new Date(a.endsAt) >= now : true)
                  )
                  
                  let statusColor = "bg-adu-positive" // Available
                  let statusText = "Available"

                  if (currentAppt) {
                     if (currentAppt.notes?.startsWith("BLOCKED:")) {
                       statusColor = "bg-adu-warning"
                       statusText = "Break"
                     } else {
                       statusColor = "bg-adu-critical"
                       statusText = "Busy"
                     }
                  } else if (count === 0) {
                     statusColor = "bg-adu-text-muted"
                     statusText = "Off Duty"
                  }

                  const intel = staffIntelMap[s.id]
                  const isHighlyRequested = intel && intel.metrics.rebookingInfluence > 60
                  const isFullyBooked = count >= 6

                  return (
                    <div key={s.id} style={{ width: colWidth }} className="flex flex-col items-center justify-center gap-2.5 shrink-0">
                      <div className="w-10 h-10 border border-white/[0.08] bg-white/[0.02] flex items-center justify-center text-[13px] font-medium text-adu-text-secondary relative rounded-full overflow-hidden">
                        {(s as any).avatarUrl ? (
                          <img src={(s as any).avatarUrl} alt={s.fullName} className="w-full h-full object-cover" />
                        ) : (
                          s.fullName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <div className="flex items-center justify-center gap-1.5">
                        <span className={`w-1.5 h-1.5 ${statusColor} rounded-none`} />
                        <p className="text-[11px] font-bold uppercase tracking-wider text-white truncate">{s.fullName.split(" ")[0]}</p>
                      </div>
                    </div>
                  )
                })
              ) : (
                // Week View: Day Columns
                (columns as Date[]).map((d, i) => {
                  const isTodayCol = format(d, "yyyy-MM-dd") === format(now, "yyyy-MM-dd")
                  return (
                    <div key={i} style={{ width: colWidth }} className="flex flex-col items-center justify-center gap-2.5 shrink-0">
                      <p className={`text-[10px] uppercase tracking-widest ${isTodayCol ? "text-white font-bold" : "text-adu-text-secondary font-bold"}`}>
                        {format(d, "EEE")}
                      </p>
                      <div className={`w-10 h-10 border flex items-center justify-center text-[13px] font-medium rounded-full ${isTodayCol ? "border-white/[0.2] bg-white/[0.08] text-white" : "border-white/[0.08] bg-transparent text-adu-text-secondary"}`}>
                        {format(d, "d")}
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <div ref={gridRef} className="relative" style={{ height: `${gridHeight}px` }}>
              {/* Hour lines + labels */}
              {HOURS.map((hour, i) => (
                <div key={hour} className="absolute left-0 right-0 pointer-events-none" style={{ top: `${i * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}>
                  <div className="flex h-full w-full">
                    <div className="flex items-start justify-end pr-3 pt-0.5 sticky left-0 bg-adu-background z-20 pointer-events-auto" style={{ width: `${TIME_COL_WIDTH}px` }}>
                      <span className="text-[10px] text-adu-text-muted font-medium">
                        {hour > 12 ? `${hour - 12} PM` : hour === 12 ? "12 PM" : `${hour} AM`}
                      </span>
                    </div>
                    <div className="flex-1 border-t border-white/[0.04]" />
                  </div>
                </div>
              ))}

              {/* Clickable columns — for click-to-create */}
              {columns.map((col, colIdx) => (
                HOURS.map((hour, hourIdx) => {
                  const columnId = viewMode === "day" ? (col as any).id : (col as Date).toISOString()
                  return (
                    <div
                      key={`cell-${columnId}-${hour}`}
                      className="absolute cursor-pointer hover:bg-white/[0.015] transition-colors"
                      style={{
                        top: `${hourIdx * HOUR_HEIGHT}px`,
                        height: `${HOUR_HEIGHT}px`,
                        left: `calc(${TIME_COL_WIDTH}px + ${colWidth} * ${colIdx})`,
                        width: colWidth,
                      }}
                      onClick={(e) => {
                        let staffIdToUse = staff[0]?.id
                        if (viewMode === "day") {
                          staffIdToUse = columnId
                        } else {
                          if (weekStaffId !== "all") {
                            staffIdToUse = weekStaffId
                          }
                          // Also need to set the specific date
                          const d = new Date(col as Date)
                          setDate(startOfDay(d)) // Switch local date for book-appointment prefill
                        }
                        handleCellClick(e, staffIdToUse, hour)
                      }}
                    />
                  )
                })
              ))}

              {/* Column separators */}
              {columns.map((_, i) => i > 0 && (
                <div
                  key={`sep-${i}`}
                  className="absolute top-0 bottom-0 w-px bg-white/[0.03]"
                  style={{ left: `calc(${TIME_COL_WIDTH}px + ${colWidth} * ${i})` }}
                />
              ))}

              {/* Appointment cards — active + blocked */}
              {displayAppointments.map((appt) => {
                let colIdx = -1;
                let overlapCount = 1;
                let overlapIndex = 0;

                if (viewMode === "day") {
                  colIdx = staff.findIndex(s => s.id === appt.primaryStaff.id)
                } else {
                  const apptDate = new Date(appt.startsAt).toISOString().split("T")[0]
                  colIdx = daysOfWeek.findIndex(d => d.toISOString().split("T")[0] === apptDate)
                  
                  // In Week View + "All Staff", calculate overlaps so they don't cover each other
                  if (weekStaffId === "all") {
                    const overlaps = displayAppointments.filter(a => {
                      const aDate = new Date(a.startsAt).toISOString().split("T")[0]
                      return aDate === apptDate && 
                             new Date(a.startsAt) < new Date(appt.endsAt || appt.startsAt) &&
                             new Date(a.endsAt || a.startsAt) > new Date(appt.startsAt)
                    })
                    overlapCount = Math.max(1, overlaps.length)
                    overlapIndex = overlaps.findIndex(a => a.id === appt.id)
                  }
                }

                if (colIdx < 0) return null

                const { top, height } = getApptPosition(appt)

                // Calculate horizontal position
                const overlapWidth = `calc(${colWidth} / ${overlapCount})`
                const leftPos = `calc(${TIME_COL_WIDTH}px + ${colWidth} * ${colIdx} + (${colWidth} / ${overlapCount} * ${overlapIndex}))`

                return (
                  <div
                    key={appt.id}
                    className="absolute z-[5] px-0.5"
                    style={{
                      top: `${top}px`,
                      left: leftPos,
                      width: overlapWidth,
                      height: `${height}px`,
                    }}
                  >
                    {appt.type === "blocked" ? (
                      // Blocked time — non-draggable, distinctive style matching reference
                      <div
                        className="w-full h-full rounded-none overflow-hidden cursor-default"
                        onClick={() => handleSelectAppointment(appt)}
                        role="button"
                        tabIndex={0}
                      >
                        <AppointmentCard
                          appointment={appt}
                          onUpdate={fetchData}
                          onSelect={handleSelectAppointment}
                          cardHeight={height}
                        />
                      </div>
                    ) : (
                      <DraggableWrapper id={appt.id} appointment={appt}>
                        <AppointmentCard
                          appointment={appt}
                          onUpdate={fetchData}
                          onCheckout={(a) => { setCheckoutAppt(a); setCheckoutOpen(true) }}
                          onSelect={handleSelectAppointment}
                          onCustomerClick={(id) => { setQuickPeekCustomerId(id); setQuickPeekOpen(true); }}
                          onResizeStart={(e, a) => setResizing({ id: a.id, initialY: e.clientY, currentY: e.clientY, initialDuration: a.estimatedDurationMinutes || 60 })}
                          cardHeight={height}
                        />
                      </DraggableWrapper>
                    )}
                  </div>
                )
              })}

              {/* Cancelled/no-show — faded */}
              {displayAppointments
                .filter(a => ["cancelled", "no_show"].includes(a.status))
                .map((appt) => {
                  let colIdx = -1;

                  if (viewMode === "day") {
                    colIdx = staff.findIndex(s => s.id === appt.primaryStaff?.id)
                  } else {
                    const apptDate = new Date(appt.startsAt).toISOString().split("T")[0]
                    colIdx = daysOfWeek.findIndex(d => d.toISOString().split("T")[0] === apptDate)
                  }
                  
                  if (colIdx < 0) return null
                  const { top, height } = getApptPosition(appt)
                  if (top < 0) return null

                  return (
                    <div
                      key={appt.id}
                      className="absolute z-[3] px-0.5 opacity-30"
                      style={{
                        top: `${top}px`,
                        height: `${height}px`,
                        left: `calc(${TIME_COL_WIDTH}px + ${colWidth} * ${colIdx})`,
                        width: colWidth,
                      }}
                    >
                      <AppointmentCard
                        appointment={appt}
                        onUpdate={fetchData}
                        onSelect={handleSelectAppointment}
                        cardHeight={height}
                      />
                    </div>
                  )
                })}

              {/* Current time indicator */}
              {timeLineTop > 0 && (
                <div className="absolute left-0 right-0 z-20 pointer-events-none flex items-center" style={{ top: `${timeLineTop}px` }}>
                  <div className="flex justify-end pr-1.5 sticky left-0 bg-adu-background z-30" style={{ width: `${TIME_COL_WIDTH}px` }}>
                    <span className="text-[9px] font-semibold text-adu-critical bg-adu-critical/12 px-1.5 py-0.5 rounded-none">
                      {format(now, "h:mm")}
                    </span>
                  </div>
                  <div className="flex-1 relative">
                    <div className="absolute left-0 right-0 h-px bg-adu-critical/40" />
                    <div className="absolute left-0 w-2 h-2 rounded-full bg-adu-critical -mt-[3px]" />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        </div>
      </DndContext>

      {/* ─── Click-to-create popup ──────────────────────── */}
      {createPopup && (
        <div
          className="fixed z-50 bg-adu-surface border border-adu-border rounded-none shadow-2xl py-1 w-44 animate-in fade-in zoom-in-95 duration-100"
          style={{ left: createPopup.x, top: createPopup.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={handleQuickBook}
            className="w-full px-4 py-2.5 text-left text-[13px] text-white hover:bg-white/[0.04] transition-colors flex items-center gap-2.5"
          >
            <span className="text-[15px]">+</span>
            Add appointment
          </button>
          <button
            onClick={handleQuickBlockTime}
            className="w-full px-4 py-2.5 text-left text-[13px] text-adu-text-secondary hover:bg-white/[0.04] transition-colors flex items-center gap-2.5"
          >
            <span className="text-[15px]">⊘</span>
            Block time
          </button>
        </div>
      )}

      {/* ─── Sheets / Drawers ───────────────────────────── */}
      <BookAppointmentSheet
        open={bookingOpen}
        onOpenChange={setBookingOpen}
        onBooked={() => { setBookingOpen(false); fetchData() }}
        prefilledStaffId={prefillStaffId}
        prefilledTime={prefillTime}
      />
      <BlockTimeDialog
        open={blockTimeOpen}
        onOpenChange={setBlockTimeOpen}
        prefilledStaffId={prefillStaffId}
        prefilledDate={prefillTime ? prefillTime.toISOString().split("T")[0] : undefined}
        prefilledTime={prefillTime ? `${prefillTime.getHours().toString().padStart(2, "0")}:${prefillTime.getMinutes().toString().padStart(2, "0")}` : undefined}
        onBlocked={() => { setBlockTimeOpen(false); fetchData() }}
      />
      <AppointmentDetailDrawer
        open={detailOpen}
        onOpenChange={setDetailOpen}
        appointment={detailAppt}
        onUpdate={() => { fetchData(); setDetailOpen(false) }}
        onCheckout={(a) => { setDetailOpen(false); setCheckoutAppt(a); setCheckoutOpen(true) }}
      />
      <OperationsPanelSheet
        open={opsPanelOpen}
        onOpenChange={setOpsPanelOpen}
        appointments={appointments}
        onSelect={(a) => { setDetailAppt(a); setDetailOpen(true) }}
        onCheckout={(a) => { setCheckoutAppt(a); setCheckoutOpen(true) }}
        onCustomerClick={(customerId) => { setQuickPeekCustomerId(customerId); setQuickPeekOpen(true) }}
      />
      <CustomerQuickPeekSheet
        open={quickPeekOpen}
        onOpenChange={setQuickPeekOpen}
        customerId={quickPeekCustomerId}
      />
      <TransactionWorkspaceSheet open={checkoutOpen} onOpenChange={setCheckoutOpen} appointment={checkoutAppt} onComplete={fetchData} />
    </div>
  )
}

