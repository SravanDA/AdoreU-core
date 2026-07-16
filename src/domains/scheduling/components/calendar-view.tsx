"use client"

// AdoreU — Schedule View (Schedule Excellence v1)
// Flagship screen. Absolute-positioned appointments.
// Click-to-create popup. Detail drawer. Clean header.

import { useState, useEffect, useCallback, useRef, useMemo } from "react"
import { Calendar as CalendarIcon, MapPin, ChevronLeft, ChevronRight, CheckCircle2, Clock, Check, CalendarDays, Plus, User, FileText, Inbox, AlertTriangle, Zap, Settings, RefreshCw, SlidersHorizontal, ChevronDown, Bell, UserPlus, ShoppingBag } from "lucide-react"
import { format, addDays, subDays, startOfDay } from "date-fns"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { listAppointmentsAction, rescheduleAppointmentAction, updateAppointmentAction, seedSaturdayRushAction, clearAllAppointmentsAction, getScheduleConflictsAction } from "../actions/appointment.actions"
import { listTeamMembersAction, getStaffIntelligenceAction } from "@/domains/team/actions/team.actions"
import { createCustomerAction } from "@/domains/guest/actions/customer.actions"
import { AppointmentCard } from "./appointment-card"
import { AppointmentDetailDrawer } from "./appointment-detail-drawer"
import { EmptyState } from "@/components/ui/empty-state"
import { ScheduleGridSkeleton } from "./calendar-grid-skeleton"
import { BookAppointmentSheet } from "./book-appointment-sheet"
import { BlockTimeDialog } from "./block-time-dialog"
import { OperationsPanelSheet } from "./operations-panel-sheet"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import { CustomerQuickPeekSheet } from "@/domains/guest/components/customer-quick-peek-sheet"
import { TransactionWorkspaceSheet } from "@/domains/revenue/components/transaction-workspace-sheet"
import { ScheduleConflictLayer } from "./calendar-conflict-layer"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@/components/ui/dropdown-menu"
import type { AppointmentDetail } from "../types/appointment.types"
import { gsap } from "gsap"
import { Draggable } from "gsap/Draggable"
gsap.registerPlugin(Draggable)

export interface PanInfo {
  offset: { x: number; y: number }
  velocity: { x: number; y: number }
}
const HOURS = Array.from({ length: 17 }, (_, i) => i + 8) // 8 AM – 12 AM
const TIME_COL_WIDTH = 56
type DensityMode = "focus" | "standard" | "rush"

function DraggableWrapper({ id, appointment, onDragStart, onDragEnd, onClick, children }: { id: string, appointment: AppointmentDetail, onDragStart: () => void, onDragEnd: (e: any, info: PanInfo) => void, onClick: (e: any) => void, children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  
  const callbacksRef = useRef({ onDragStart, onDragEnd })
  useEffect(() => {
    callbacksRef.current = { onDragStart, onDragEnd }
  }, [onDragStart, onDragEnd])

  useEffect(() => {
    if (!ref.current) return
    const draggable = Draggable.create(ref.current, {
      type: "x,y",
      onDragStart: function(e) {
        callbacksRef.current.onDragStart()
        gsap.to(this.target, { scale: 1.02, zIndex: 100, opacity: 0.9, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)", duration: 0.2 })
      },
      onDragEnd: function(e) {
        const info: PanInfo = { offset: { x: this.x, y: this.y }, velocity: { x: this.deltaX, y: this.deltaY } }
        callbacksRef.current.onDragEnd(e, info)
        gsap.set(this.target, { x: 0, y: 0 })
        gsap.to(this.target, { scale: 1, zIndex: "auto", opacity: 1, boxShadow: "none", duration: 0.2 })
      },
      dragClickables: false,
      zIndexBoost: false,
    })
    
    return () => {
      draggable[0].kill()
    }
  }, [])

  return (
    <div
      ref={ref}
      onClick={(e) => {
        e.stopPropagation()
        onClick(e)
      }}
      className="w-full h-full relative outline-none touch-none"
    >
      {children}
    </div>
  )
}

export function ScheduleView({ initialData }: { initialData?: { appointments: AppointmentDetail[], staff: any[], staffIntelMap: any } }) {
  const [date, setDate] = useState(startOfDay(new Date()))
  const [appointments, setAppointments] = useState<AppointmentDetail[]>(initialData?.appointments || [])
  const [conflicts, setConflicts] = useState<any[]>([])
  const [staff, setStaff] = useState<{ id: string; fullName: string; avatarUrl: string | null; role: string }[]>(initialData?.staff || [])
  const [staffIntelMap, setStaffIntelMap] = useState<Record<string, any>>(initialData?.staffIntelMap || {})
  const [loading, setLoading] = useState(!initialData)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const initialDataRef = useRef(initialData)
  const initialMountRef = useRef(true)

  useEffect(() => {
    if (initialData) {
      initialDataRef.current = initialData
      if (initialData.appointments) setAppointments(initialData.appointments)
      if (initialData.staff) setStaff(initialData.staff)
      if (initialData.staffIntelMap) setStaffIntelMap(initialData.staffIntelMap)
    }
  }, [initialData])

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
  
  const [clearScheduleOpen, setClearScheduleOpen] = useState(false)
  const [isClearing, setIsClearing] = useState(false)

  // Click-to-create popup
  const [createPopup, setCreatePopup] = useState<{ x: number; y: number; staffId: string; hour: number; minute: number; targetDate: Date } | null>(null)
  const [prefillStaffId, setPrefillStaffId] = useState<string | undefined>()
  const [prefillTime, setPrefillTime] = useState<Date | undefined>()
  const [prefillCustomerId, setPrefillCustomerId] = useState<string | undefined>()
  const [prefillCustomerName, setPrefillCustomerName] = useState<string | undefined>()

  // Resizing state
  const [resizing, setResizing] = useState<{ id: string; initialY: number; currentY: number; initialDuration: number } | null>(null)

  // Drag state
  const [activeDragAppointment, setActiveDragAppointment] = useState<AppointmentDetail | null>(null)
  
  // Track last interaction time to prevent click after drag/resize
  const lastInteractionTimeRef = useRef<number>(0)

  // View & Density Mode
  const [viewMode, setViewMode] = useState<"day" | "week">("day")
  const [dayStaffId, setDayStaffId] = useState<string>("all")
  const [weekStaffId, setWeekStaffId] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [density, setDensity] = useState<DensityMode>("standard")
  const [snapInterval, setSnapInterval] = useState<15 | 30 | 60>(15)



  const HOUR_HEIGHT = density === "focus" ? 120 : density === "standard" ? 80 : 50

  // Current time
  const [now, setNow] = useState(new Date())
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const gridRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  function scrollToNow() {
    if (!scrollContainerRef.current) return
    const currentHour = now.getHours()
    const currentMinute = now.getMinutes()
    const top = (currentHour - 8) * HOUR_HEIGHT + (currentMinute / 60) * HOUR_HEIGHT
    scrollContainerRef.current.scrollTo({
      top: Math.max(0, top - 200), // scroll so now is roughly centered/visible
      behavior: 'smooth'
    })
  }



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
    if (initialMountRef.current && initialDataRef.current) {
      initialMountRef.current = false
      return
    }

    if (appointments.length === 0 && staff.length === 0) {
      setLoading(true)
    } else {
      setIsRefreshing(true)
    }
    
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

    const [apptResult, staffResult, conflictsResult] = await Promise.all([
      listAppointmentsAction({ 
        from, 
        to, 
        pageSize: 500,
      }),
      listTeamMembersAction({ status: "active" }),
      getScheduleConflictsAction(date)
    ])
    if (apptResult.success) {
      const appts = Array.isArray(apptResult.data) ? apptResult.data : (apptResult.data as any).appointments || [];
      setAppointments(appts)
    }
    if (conflictsResult.success) {
      setConflicts(conflictsResult.data)
    }
    if (staffResult.success) {
      const activeStaff = (staffResult.data as typeof staff).filter((s) => s.role === "professional" || s.role === "owner")
      setStaff(activeStaff)
      setLoading(false)
      setIsRefreshing(false)
      // Fetch intelligence in background — does not block initial paint
      Promise.all(activeStaff.map(s => getStaffIntelligenceAction(s.id))).then(intelResults => {
        const newIntelMap: Record<string, any> = {}
        intelResults.forEach((res, index) => {
          if (res.success) newIntelMap[activeStaff[index].id] = res.data
        })
        setStaffIntelMap(newIntelMap)
      })
    } else {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [date, viewMode]);

  useEffect(() => { fetchData(); }, [date, viewMode, weekStaffId]);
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

  // Keyboard Shortcuts (Phase 3.5)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Don't trigger if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault()
          setBookingOpen(true)
          break
        case 'w':
          e.preventDefault()
          handleQuickWalkIn()
          break
        case 't':
          e.preventDefault()
          setDate(startOfDay(new Date())); setViewMode('day');
          break
        case 'arrowleft':
          e.preventDefault()
          setDate(prev => viewMode === "day" ? subDays(prev, 1) : subDays(prev, 7))
          break
        case 'arrowright':
          e.preventDefault()
          setDate(prev => viewMode === "day" ? addDays(prev, 1) : addDays(prev, 7))
          break
      }
    }
    
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [viewMode])

  const isToday = format(date, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd")
  
  // For week view
  const { monday, sunday } = getWeekRange(date)
  const daysOfWeek = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })

  // Memoized filtered appointments — avoids recomputing on every render
  const displayAppointments = useMemo(() => {
    let result = appointments
    if (viewMode === "week" && weekStaffId !== "all") {
      result = result.filter(a => a.primaryStaff.id === weekStaffId || a.appointmentServices.some(s => s.staff.some(st => st.staffId === weekStaffId)))
    }
    if (viewMode === "day" && dayStaffId !== "all") {
      result = result.filter(a => a.primaryStaff.id === dayStaffId || a.appointmentServices.some(s => s.staff.some(st => st.staffId === dayStaffId)))
    }
    
    if (statusFilter !== "all") {
      result = result.filter(a => a.status === statusFilter)
    }
    
    return result
  }, [appointments, viewMode, weekStaffId, dayStaffId, statusFilter])

  const activeCount = useMemo(() => displayAppointments.filter(a => !["cancelled", "no_show"].includes(a.status)).length, [displayAppointments])
  const inServiceCount = useMemo(() => displayAppointments.filter(a => a.status === "in_service").length, [displayAppointments])

  // Current time line position
  const currentHour = now.getHours()
  const currentMinute = now.getMinutes()
  
  const showTimeLine = viewMode === "day" 
    ? isToday 
    : now >= monday && now <= sunday

  const timeLineTop = showTimeLine && currentHour >= 8 && currentHour <= 20
    ? (currentHour - 8) * HOUR_HEIGHT + (currentMinute / 60) * HOUR_HEIGHT
    : -1

  useEffect(() => {
    if (isMounted && showTimeLine) {
      setTimeout(scrollToNow, 300)
    }
  }, [isMounted, showTimeLine])

  const gridHeight = HOURS.length * HOUR_HEIGHT
  
  // Memoized column geometry
  const { columns, totalMinWidth, colWidth } = useMemo(() => {
    const cols = viewMode === "day" 
      ? (dayStaffId === "all" ? staff : staff.filter(s => s.id === dayStaffId))
      : daysOfWeek
    const minColWidth = 180
    const total = TIME_COL_WIDTH + cols.length * minColWidth
    const width = cols.length > 0 ? `calc((100% - ${TIME_COL_WIDTH}px) / ${cols.length})` : "0px"
    return { columns: cols, totalMinWidth: total, colWidth: width }
  }, [viewMode, dayStaffId, staff, daysOfWeek])

  const getApptPosition = useCallback((appt: AppointmentDetail) => {
    const start = new Date(appt.startsAt)
    const top = (start.getHours() - 8) * HOUR_HEIGHT + (start.getMinutes() / 60) * HOUR_HEIGHT
    const duration = appt.estimatedDurationMinutes || 30
    const height = Math.max(28, (duration / 60) * HOUR_HEIGHT - 2)
    return { top, height }
  }, [HOUR_HEIGHT])

  function handleCellClick(e: React.MouseEvent, columnId: string, hour: number, targetDate: Date, minute: number) {
    e.stopPropagation()
    const bookDate = new Date(targetDate)
    bookDate.setHours(hour, minute, 0, 0)
    setPrefillStaffId(columnId)
    setPrefillTime(bookDate)
    setPrefillCustomerId(undefined)
    setPrefillCustomerName(undefined)
    setCreatePopup(null)
    setBookingOpen(true)
  }

  function handleQuickBook(e: React.MouseEvent) {
    e.stopPropagation()
    e.preventDefault()
    if (!createPopup) return
    const bookDate = new Date(createPopup.targetDate)
    bookDate.setHours(createPopup.hour, createPopup.minute, 0, 0)
    setPrefillStaffId(createPopup.staffId)
    setPrefillTime(bookDate)
    setPrefillCustomerId(undefined)
    setPrefillCustomerName(undefined)
    setCreatePopup(null)
    setBookingOpen(true)
  }

  function handleQuickBlockTime(e: React.MouseEvent) {
    e.stopPropagation()
    e.preventDefault()
    if (!createPopup) return
    const bookDate = new Date(createPopup.targetDate)
    bookDate.setHours(createPopup.hour, createPopup.minute, 0, 0)
    setPrefillStaffId(createPopup.staffId)
    setPrefillTime(bookDate)
    setCreatePopup(null)
    setBlockTimeOpen(true)
  }

  async function handleQuickWalkIn() {
    const randomId = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    const res = await createCustomerAction({
      fullName: `Walk-In Guest #${randomId}`,
      phone: `000000${randomId}`,
      source: "walk_in"
    })
    
    if (res.success && res.data) {
      // Find next available staff
      const availableStaff = staff.find(s => {
        const count = displayAppointments.filter(a => a.primaryStaff.id === s.id && !["cancelled", "no_show"].includes(a.status)).length
        const currentAppt = displayAppointments.find(a => 
          a.primaryStaff.id === s.id && 
          !["cancelled", "no_show", "checked_out", "closed"].includes(a.status) &&
          new Date(a.startsAt) <= now && 
          (a.endsAt ? new Date(a.endsAt) >= now : true)
        )
        return !currentAppt && count < 6
      })
      
      setPrefillStaffId(availableStaff?.id || staff[0]?.id)
      setPrefillTime(new Date()) // Now
      setPrefillCustomerId((res.data as any).id)
      setPrefillCustomerName((res.data as any).fullName)
      setCreatePopup(null)
      setBookingOpen(true)
    }
  }

  function handleSelectAppointment(appt: AppointmentDetail) {
    if (Date.now() - lastInteractionTimeRef.current < 200) return
    setDetailAppt(appt)
    setDetailOpen(true)
  }

  function handleDragStart(appt: AppointmentDetail) {
    setActiveDragAppointment(appt)
    setCreatePopup(null)
  }

  async function handleDragEnd(info: PanInfo, appt: AppointmentDetail) {
    setActiveDragAppointment(null)
    lastInteractionTimeRef.current = Date.now()
    const delta = info.offset
    // Ignore tiny movements (less than 5px) — likely a click, not a drag
    if (Math.abs(delta.x) < 5 && Math.abs(delta.y) < 5) return

    let colIndex = -1;
    if (viewMode === "day") {
      colIndex = (columns as typeof staff).findIndex(s => s.id === appt.primaryStaff.id)
    } else {
      const apptDate = format(new Date(appt.startsAt), "yyyy-MM-dd")
      colIndex = daysOfWeek.findIndex(d => format(d, "yyyy-MM-dd") === apptDate)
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
    const timeShiftMinutes = Math.round(delta.y / HOUR_HEIGHT * 60 / snapInterval) * snapInterval
    const newStartsAt = new Date(appt.startsAt)
    newStartsAt.setMinutes(newStartsAt.getMinutes() + timeShiftMinutes)
    let newStaffId = appt.primaryStaff.id;
    let newStaffObj: { id: string; fullName: string; avatarUrl: string | null } = appt.primaryStaff;
    if (viewMode === "day" && columns[newColIndex]) {
      // columns array contains staff objects in day view
      const staffObj = (columns[newColIndex] as any);
      newStaffId = staffObj.id;
      // Find full staff details from the staff list
      const found = staff.find(s => s.id === newStaffId);
      newStaffObj = found
        ? { id: found.id, fullName: found.fullName, avatarUrl: found.avatarUrl }
        : appt.primaryStaff;
    } else if (viewMode === "day") {
      // fallback: keep original staff if column missing
      newStaffId = appt.primaryStaff.id;
      newStaffObj = appt.primaryStaff;
    } else {
      // In week view, we move the date
      const newDate = columns[newColIndex] as Date;
      newStartsAt.setFullYear(newDate.getFullYear(), newDate.getMonth(), newDate.getDate());
    }

    // Bail out if nothing actually changed
    if (
      new Date(appt.startsAt).getTime() === newStartsAt.getTime() &&
      appt.primaryStaff.id === newStaffId
    ) return

    // Compute new end time based on duration (default 30 mins)
    const duration = appt.estimatedDurationMinutes || 30;
    const newEndsAt = new Date(newStartsAt.getTime() + duration * 60000);

    // Optimistically update UI instantly
    setAppointments(prev => prev.map(a =>
      a.id === appt.id
        ? { ...a, startsAt: newStartsAt as any, endsAt: newEndsAt as any, primaryStaff: newStaffObj }
        : a
    ));

    const res = await updateAppointmentAction(appt.id, {
      startsAt: newStartsAt,
      endsAt: newEndsAt,
      primaryStaffId: newStaffId,
      overrideConflict: true
    })
    
    if (res.success) {
      toast.success("Appointment rescheduled")
    } else {
      // Revert state if failed
      setAppointments(prev => prev.map(a => a.id === appt.id ? appt : a));
      toast.error("Failed to reschedule", { description: (res as any).error?.message || "Conflict detected" })
    }
  }

  // Handle Resize
  useEffect(() => {
    if (!resizing) return
    
    let rafId: number | null = null;
    let latestY = 0;

    function handlePointerMove(e: PointerEvent) {
      if (!resizing) return
      latestY = e.clientY;

      if (rafId === null) {
        rafId = requestAnimationFrame(() => {
          setResizing(prev => prev ? { ...prev, currentY: latestY } : null)
          rafId = null;
        });
      }
    }
    
    async function handlePointerUp() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      
      if (!resizing) return
      const finalDuration = Math.max(15, resizing.initialDuration + Math.round(((resizing.currentY - resizing.initialY) / HOUR_HEIGHT) * 60 / snapInterval) * snapInterval)
      
      const currentResizing = resizing;
      lastInteractionTimeRef.current = Date.now()
      setResizing(null)
      
      if (finalDuration !== currentResizing.initialDuration) {
        const appt = appointments.find(a => a.id === currentResizing.id)
        if (!appt) return
        
        const newEndsAt = new Date(new Date(appt.startsAt).getTime() + finalDuration * 60000)
        
        const loadingToastId = toast.loading("Updating duration...")
        const res = await updateAppointmentAction(currentResizing.id, { estimatedDurationMinutes: finalDuration, endsAt: newEndsAt })
        if (res.success) {
          toast.success("Duration updated", { id: loadingToastId })
          setAppointments(prev => prev.map(a => 
            a.id === currentResizing.id ? { ...a, estimatedDurationMinutes: finalDuration, endsAt: newEndsAt as any } : a
          ))
        } else {
          toast.error("Failed to update duration", { description: (res as any).error?.message || "Unknown error", id: loadingToastId })
        }
      }
    }

    window.addEventListener("pointermove", handlePointerMove)
    window.addEventListener("pointerup", handlePointerUp)
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
    }
  }, [resizing])

  if (!isMounted) return <div className="w-full h-full bg-adu-background animate-pulse" />

  return (
    <div className="flex flex-col h-full w-full min-h-0">
      {/* ─── Header ─────────────────────────────────────── */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-adu-border bg-adu-background shrink-0">
        {/* Left Side Controls */}
        <div className="flex items-center gap-3">
          <Button
            onClick={() => { setDate(startOfDay(new Date())); setViewMode('day'); }}
            className="h-10 px-5 text-body font-medium rounded-full text-adu-text bg-adu-surface hover:bg-adu-surface-hover transition-colors"
          >
            Today
          </Button>

          <div className="flex items-center gap-1 bg-adu-surface rounded-full p-1 border border-adu-border">
            <button
             
             
              onClick={() => setDate(viewMode === "day" ? subDays(date, 1) : subDays(date, 7))}
              className="w-8 h-8 flex items-center justify-center rounded-full text-adu-text-secondary hover:text-adu-text transition-colors outline-none cursor-pointer"
            >
              <ChevronLeft className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
            <div className="px-4 text-body font-medium text-adu-text min-w-[120px] text-center select-none">
              {viewMode === "day" ? format(date, "EEE, MMM d") : `${format(monday, "MMM d")} - ${format(sunday, "MMM d")}`}
            </div>
            <button
             
             
              onClick={() => setDate(viewMode === "day" ? addDays(date, 1) : addDays(date, 7))}
              className="w-8 h-8 flex items-center justify-center rounded-full text-adu-text-secondary hover:text-adu-text transition-colors outline-none cursor-pointer"
            >
              <ChevronRight className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
          </div>

          <Select value={viewMode === "day" ? dayStaffId : weekStaffId} onValueChange={(v) => v && (viewMode === "day" ? setDayStaffId(v) : setWeekStaffId(v))}>
            <SelectTrigger className="h-10 px-5 bg-adu-surface border-none text-adu-text rounded-full text-body font-medium hover:bg-adu-surface-hover transition-colors focus:ring-0 gap-2 cursor-pointer">
              <SelectValue placeholder="All team">
                {(viewMode === "day" ? dayStaffId : weekStaffId) === "all" ? "All team" : staff.find(s => s.id === (viewMode === "day" ? dayStaffId : weekStaffId))?.fullName || "All team"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-adu-background border border-adu-border rounded-[20px]">
              <SelectItem value="all" className="rounded-[16px] hover:bg-adu-surface-hover cursor-pointer">All team</SelectItem>
              {staff.map(s => (
                <SelectItem key={s.id} value={s.id} className="rounded-[16px] hover:bg-adu-surface-hover cursor-pointer">{s.fullName}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <DropdownMenu>
            <DropdownMenuTrigger render={
              <Button variant="secondary" className="w-10 flex items-center justify-center outline-none cursor-pointer"> 
                <SlidersHorizontal className="w-[18px] h-[18px]" />
              </Button>
            } />
            <DropdownMenuContent align="start" className="w-56 bg-adu-background border border-adu-border rounded-[20px] p-1.5 shadow-2xl">
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup value={statusFilter} onValueChange={setStatusFilter}>
                <DropdownMenuRadioItem value="all" className="cursor-pointer">All Appointments</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="booked" className="cursor-pointer">Booked</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="checked_in" className="cursor-pointer">Checked In</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="in_service" className="cursor-pointer">In Service</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="processing" className="cursor-pointer">Processing</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="service_complete" className="cursor-pointer">Service Complete</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="checkout_pending" className="cursor-pointer">Checkout Pending</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Right Side Controls */}
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger render={
              <Button variant="secondary" className="w-10 flex items-center justify-center outline-none cursor-pointer"> 
                <Settings className="w-[18px] h-[18px]" />
              </Button>
            } />
            <DropdownMenuContent align="end" className="w-48 bg-adu-background border border-adu-border rounded-[20px] p-1.5 shadow-2xl">
              <DropdownMenuLabel>Row Height</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup value={density} onValueChange={(v) => setDensity(v as DensityMode)}>
                <DropdownMenuRadioItem value="focus">Focus</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="standard">Standard</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="rush">Rush</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>

              <DropdownMenuSeparator />
              <DropdownMenuLabel>Snap Interval</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={snapInterval.toString()} onValueChange={(v) => setSnapInterval(parseInt(v) as 15 | 30 | 60)}>
                <DropdownMenuRadioItem value="15">15 Minutes</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="30">30 Minutes</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="60">1 Hour</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          
          {conflicts.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger render={
                <Button className="relative overflow-visible w-10 h-10 flex items-center justify-center rounded-full bg-adu-surface hover:bg-adu-surface-hover text-adu-text-secondary hover:text-adu-text transition-colors cursor-pointer outline-none">
                  <Bell className="w-[18px] h-[18px]" strokeWidth={1.5} />
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-adu-critical text-white text-micro font-semibold flex items-center justify-center">
                    {conflicts.length}
                  </span>
                </Button>
              } />
              <DropdownMenuContent align="end" className="w-80 bg-adu-background border border-adu-border rounded-[20px] p-2 shadow-2xl">
                <DropdownMenuLabel className="text-adu-text-secondary uppercase tracking-wider text-micro font-semibold mb-1 mt-1 px-2">Action Required</DropdownMenuLabel>
                <div className="flex flex-col gap-1 mt-2">
                  {conflicts.map((c, i) => (
                    <div key={i} className="p-3 rounded-[16px] bg-adu-surface border border-adu-border hover:bg-adu-surface-hover transition-colors cursor-pointer group" onClick={() => { setDetailAppt(c.ref); setDetailOpen(true); }}>
                      <div className="flex items-start gap-2.5 mb-2.5">
                        <div className="w-2 h-2 rounded-full bg-adu-critical mt-1 shrink-0 animate-pulse" />
                        <p className="text-caption2 font-medium text-adu-text leading-snug">{c.impact}</p>
                      </div>
                      <div className="flex justify-end">
                        <Button size="sm" className="h-7 text-micro font-semibold uppercase tracking-wider bg-adu-critical/10 text-adu-critical group-hover:bg-adu-critical/20 border border-adu-critical/20 rounded-full px-4 shadow-none">
                          {c.suggestedAction}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <Button
            onClick={() => setOpsPanelOpen(true)}
            className="relative overflow-visible w-10 h-10 flex items-center justify-center rounded-full bg-adu-surface hover:bg-adu-surface-hover text-adu-text-secondary hover:text-adu-text transition-colors"
          >
            <CalendarDays className="w-[18px] h-[18px]" strokeWidth={1.5} />
            {appointments.filter(a => a.status === "checked_in" || a.status === "in_service" || a.status === "processing" || a.status === "service_complete" || a.status === "checkout_pending").length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-white text-adu-text-inverse text-micro font-semibold flex items-center justify-center">
                {appointments.filter(a => a.status === "checked_in" || a.status === "in_service" || a.status === "processing" || a.status === "service_complete" || a.status === "checkout_pending").length}
              </span>
            )}
          </Button>

          <Button 
            onClick={() => fetchData()}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-adu-surface hover:bg-adu-surface-hover text-adu-text-secondary hover:text-adu-text transition-colors cursor-pointer"
          >
            <RefreshCw className={cn("w-[18px] h-[18px]", isRefreshing && "animate-spin text-adu-text")} strokeWidth={1.5} />
          </Button>

          <Select value={viewMode} onValueChange={(v) => { if (v === "day" || v === "week") setViewMode(v) }}>
            <SelectTrigger className="h-10 px-5 bg-adu-surface border-none text-adu-text rounded-full text-body font-medium hover:bg-adu-surface-hover transition-colors focus:ring-0 gap-2 w-auto cursor-pointer">
              <SelectValue placeholder="Day">
                {viewMode === "day" ? "Day" : "Week"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-adu-background border border-adu-border rounded-[20px] min-w-[120px]">
              <SelectItem value="day" className="rounded-[16px] hover:bg-adu-surface-hover cursor-pointer">Day</SelectItem>
              <SelectItem value="week" className="rounded-[16px] hover:bg-adu-surface-hover cursor-pointer">Week</SelectItem>
            </SelectContent>
          </Select>

          <DropdownMenu>
            <DropdownMenuTrigger render={
              <Button 
                className="hover:bg-adu-surface-hover text-adu-text-inverse text-body font-semibold transition-colors flex items-center gap-2 cursor-pointer"
              >
                Add <ChevronDown className="w-4 h-4 opacity-50" />
              </Button>
            } />
            <DropdownMenuContent align="end" className="w-56 bg-adu-background border border-adu-border rounded-[20px] p-1.5 shadow-2xl">
              <DropdownMenuLabel>New Action</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div 
                className="relative flex cursor-pointer select-none items-center rounded-[16px] px-3 py-2 text-sm outline-none transition-colors focus:bg-adu-surface-hover focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 hover:bg-adu-surface-hover"
                onClick={() => setBookingOpen(true)}
              >
                <Plus className="h-4 w-4" />
                <span>Appointment</span>
              </div>
              <div 
                className="relative flex cursor-pointer select-none items-center rounded-[16px] px-3 py-2 text-sm outline-none transition-colors focus:bg-adu-surface-hover focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 hover:bg-adu-surface-hover"
                onClick={() => setBlockTimeOpen(true)}
              >
                <AlertTriangle className="h-4 w-4 text-orange-400" />
                <span>Block Time</span>
              </div>
              <div 
                className="relative flex cursor-pointer select-none items-center rounded-[16px] px-3 py-2 text-sm outline-none transition-colors focus:bg-adu-surface-hover focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 hover:bg-adu-surface-hover"
                onClick={() => window.dispatchEvent(new Event("open-walk-in"))}
              >
                <UserPlus className="h-4 w-4" />
                <span>Walk-in</span>
              </div>
              <div 
                className="relative flex cursor-pointer select-none items-center rounded-[16px] px-3 py-2 text-sm outline-none transition-colors focus:bg-adu-surface-hover focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 hover:bg-adu-surface-hover"
                onClick={() => window.dispatchEvent(new Event("open-quick-sale"))}
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Retail Sale</span>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ─── Main Content Area ───────────────────────────────────── */}
      <div className="flex-1 relative min-h-0 flex">
        <div ref={scrollContainerRef} data-lenis-prevent="true" className="h-full flex-1 overflow-auto rounded-[20px] adu-reveal adu-delay-2 custom-scrollbar">
        {loading && appointments.length === 0 ? (
          <ScheduleGridSkeleton columnCount={columns.length || 4} colWidth={colWidth} />
        ) : staff.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              heading="The Operating Floor is resting."
              body="Every exceptional experience relies on the professionals delivering it. Add your team members to bring the schedule to life."
            />
          </div>
        ) : (
          <div className="relative mt-2" style={{ minWidth: `${totalMinWidth}px` }}>
            {/* Column headers */}
            <div className="flex items-center sticky top-0 z-30 bg-adu-background border-b border-adu-border">
              {/* Top-left corner spacer to cover time labels when scrolling down */}
              <div className="shrink-0 bg-adu-background z-40 self-stretch" style={{ width: `${TIME_COL_WIDTH}px` }} />
              {viewMode === "day" ? (
                // Day View: Staff Columns
                (columns as typeof staff).map((s) => {
                  const count = displayAppointments.filter(a => a.primaryStaff.id === s.id && !["cancelled", "no_show"].includes(a.status)).length
                  
                  // staff Availability Signal
                  const currentAppt = displayAppointments.find(a => 
                    a.primaryStaff.id === s.id && 
                    !["cancelled", "no_show", "checked_out", "closed"].includes(a.status) &&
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
                    <div key={s.id} style={{ width: colWidth }} className="flex flex-col items-center justify-center gap-3 shrink-0 py-2">
                      <div className="w-16 h-16 border border-adu-border rounded-full flex items-center justify-center bg-transparent">
                        <div className="relative w-full h-full bg-adu-surface-hover flex items-center justify-center text-body1 font-medium text-adu-text rounded-full overflow-hidden">
                          {(s as any).avatarUrl ? (
                            <Image src={(s as any).avatarUrl} alt={s.fullName} fill className="object-cover" />
                          ) : (
                            s.fullName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
                          )}
                        </div>
                      </div>
                      <p className="text-caption font-medium text-adu-text text-center truncate w-full px-2">
                        {s.fullName}
                      </p>
                    </div>
                  )
                })
              ) : (
                // Week View: Day Columns
                (columns as Date[]).map((d, i) => {
                  const isTodayCol = format(d, "yyyy-MM-dd") === format(now, "yyyy-MM-dd")
                  return (
                    <div key={i} style={{ width: colWidth }} className="flex flex-col items-center justify-center gap-1.5 shrink-0">
                      <p className={`text-micro uppercase tracking-widest ${isTodayCol ? "text-adu-text font-semibold" : "text-adu-text-secondary font-semibold"}`}>
                        {format(d, "EEE")}
                      </p>
                      <div className={`w-8 h-8 border flex items-center justify-center text-micro font-medium rounded-full ${isTodayCol ? "border-adu-border bg-adu-surface-hover text-adu-text" : "border-adu-border bg-transparent text-adu-text-secondary"}`}>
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
                      <span className="text-caption2 text-adu-text font-semibold tracking-wider">
                        {hour === 24 ? "12 AM" : hour > 12 ? `${hour - 12} PM` : hour === 12 ? "12 PM" : `${hour} AM`}
                      </span>
                    </div>
                    <div className="flex-1 border-t border-adu-border relative">
                      {snapInterval === 15 && (
                        <>
                          <div className="absolute left-0 right-0 border-t border-adu-border border-dotted" style={{ top: "25%" }} />
                          <div className="absolute left-0 right-0 border-t border-adu-border border-dotted" style={{ top: "50%" }} />
                          <div className="absolute left-0 right-0 border-t border-adu-border border-dotted" style={{ top: "75%" }} />
                        </>
                      )}
                      {snapInterval === 30 && (
                        <div className="absolute left-0 right-0 border-t border-adu-border border-dotted" style={{ top: "50%" }} />
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Clickable columns — for click-to-create */}
              {columns.map((col, colIdx) => (
                HOURS.map((hour, hourIdx) => {
                  const columnId = viewMode === "day" ? (col as any).id : (col as Date).toISOString()
                  const offsets = snapInterval === 15 ? [0, 15, 30, 45] : snapInterval === 30 ? [0, 30] : [0]
                  const tileHeight = HOUR_HEIGHT / (60 / snapInterval)
                  return offsets.map((minuteOffset, qIdx) => (
                    <div
                      key={`cell-${columnId}-${hour}-${minuteOffset}`}
                      className={`absolute group cursor-pointer z-[1] ${activeDragAppointment || resizing ? 'pointer-events-none' : ''}`}
                      style={{
                        top: `${hourIdx * HOUR_HEIGHT + qIdx * tileHeight}px`,
                        height: `${tileHeight}px`,
                        left: `calc(${TIME_COL_WIDTH}px + ${colWidth} * ${colIdx})`,
                        width: colWidth,
                      }}
                      onClick={(e) => {
                        let targetDateToUse = date
                        let staffIdToUse = staff[0]?.id
                        if (viewMode === "day") {
                          staffIdToUse = columnId as string
                        } else {
                          if (weekStaffId !== "all") {
                            staffIdToUse = weekStaffId
                          }
                          // Also need to set the specific date
                          const d = new Date(col as Date)
                          targetDateToUse = startOfDay(d)
                          setDate(targetDateToUse) // Switch local date for book-appointment prefill
                        }
                        handleCellClick(e, staffIdToUse, hour, targetDateToUse, minuteOffset)
                      }}
                    >
                      {/* Ghost Appointment Card */}
                      <div className="absolute top-[2px] left-[4px] right-[4px] h-[76px] rounded-[12px] border-[1.5px] border-dashed border-white/20 bg-white/[0.03] opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-sm flex flex-col items-center justify-center pointer-events-none z-20 group-hover:-translate-y-[2px] shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
                        <div className="flex items-center gap-2 text-white/80">
                          <Plus className="w-4 h-4" />
                          <span className="text-[13px] font-semibold tracking-wide">New Booking</span>
                        </div>
                        <span className="text-[11px] text-white/50 font-medium tracking-wider mt-1">
                          {hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour)}:{minuteOffset === 0 ? "00" : minuteOffset.toString().padStart(2, '0')} {hour >= 12 ? "PM" : "AM"}
                        </span>
                      </div>
                    </div>
                  ))
                })
              ))}

              {/* Column separators */}
              {columns.map((_, i) => i > 0 && (
                <div
                  key={`sep-${i}`}
                  className="absolute top-0 bottom-0 w-px bg-adu-surface-hover"
                  style={{ left: `calc(${TIME_COL_WIDTH}px + ${colWidth} * ${i})` }}
                />
              ))}

              {/* Appointment cards — active + blocked */}
              <div className="relative">
              {displayAppointments.map((appt) => {
                let colIdx = -1;

                if (viewMode === "day") {
                  colIdx = (columns as typeof staff).findIndex(s => s.id === appt.primaryStaff.id)
                } else {
                  const apptDate = format(new Date(appt.startsAt), "yyyy-MM-dd")
                  colIdx = daysOfWeek.findIndex(d => format(d, "yyyy-MM-dd") === apptDate)
                }

                if (colIdx < 0) return null

                // V6 Latency Fix: Consume pre-calculated server blocks
                const overlapCount = (appt as any).overlapCount || 1
                const overlapIndex = (appt as any).overlapIndex || 0

                const { top, height: initialHeight } = getApptPosition(appt)
                let height = initialHeight

                if (resizing && resizing.id === appt.id) {
                  const deltaMinutes = Math.round((resizing.currentY - resizing.initialY) / HOUR_HEIGHT * 60 / snapInterval) * snapInterval
                  const newDuration = Math.max(15, resizing.initialDuration + deltaMinutes)
                  height = (newDuration / 60) * HOUR_HEIGHT
                }

                // Calculate horizontal position
                const overlapWidth = `calc(${colWidth} / ${overlapCount})`
                const leftPos = `calc(${TIME_COL_WIDTH}px + ${colWidth} * ${colIdx} + (${colWidth} / ${overlapCount} * ${overlapIndex}))`

                return (
                  <div
                    key={`${appt.id}-${appt.startsAt}-${appt.primaryStaff?.id}`}
                    className="absolute z-[20] px-0.5"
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
                        className="w-full h-full rounded-[20px] overflow-hidden cursor-default"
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
                      <DraggableWrapper 
                        id={appt.id} 
                        appointment={appt} 
                        onDragStart={() => handleDragStart(appt)} 
                        onDragEnd={(e, info) => handleDragEnd(info, appt)}
                        onClick={(e) => { e.stopPropagation(); handleSelectAppointment(appt); }}
                      >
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
              </div>

              {/* Cancelled/no-show — faded */}
              <div className="relative">
              {displayAppointments
                .filter(a => ["cancelled", "no_show"].includes(a.status))
                .map((appt) => {
                  let colIdx = -1;

                  if (viewMode === "day") {
                    colIdx = (columns as typeof staff).findIndex(s => s.id === appt.primaryStaff?.id)
                  } else {
                    const apptDate = format(new Date(appt.startsAt), "yyyy-MM-dd")
                    colIdx = daysOfWeek.findIndex(d => format(d, "yyyy-MM-dd") === apptDate)
                  }
                  
                  if (colIdx < 0) return null
                  const { top, height } = getApptPosition(appt)
                  if (top < 0) return null

                  return (
                    <div
                      key={`${appt.id}-${appt.startsAt}`}
                      className="absolute z-[15] px-0.5 opacity-60 grayscale"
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
              </div>

              {/* Current time indicator */}
              {isMounted && timeLineTop > 0 && (
                <div className="absolute left-0 right-0 z-20 pointer-events-none flex items-center" style={{ top: `${timeLineTop}px`, transform: 'translateY(-50%)' }}>
                  <div className="flex justify-end pr-2 sticky left-0 bg-adu-background z-30" style={{ width: `${TIME_COL_WIDTH}px` }}>
                    <span className="relative text-micro font-semibold text-adu-text bg-[#FF3B30] px-2 py-[2px] rounded-md z-40 block">
                      {format(now, "h:mm")}
                    </span>
                  </div>
                  <div className="flex-1 h-[2px] bg-[#FF3B30] relative opacity-90">
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#FF3B30]" />
                  </div>
                </div>
              )}
            </div>
            </div>
          )}
        </div>


      </div>

      {/* ─── Click-to-create popup ──────────────────────── */}
      {createPopup && (
        <div
          className="fixed z-50 bg-adu-surface border border-adu-border rounded-[20px] py-1 w-44 animate-in zoom-in-95 duration-100"
          style={{ left: createPopup.x, top: createPopup.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            onClick={handleQuickBook}
            className="w-full text-left text-caption hover:bg-adu-surface-hover transition-colors flex items-center gap-2.5" > 
            <span className="text-subheading">+</span> Add appointment 
          </Button> 
          <Button onClick={handleQuickBlockTime} className="w-full text-left text-caption text-adu-text-secondary hover:bg-adu-surface-hover transition-colors flex items-center gap-2.5" > 
            <span className="text-subheading">⊘</span> Block time 
          </Button> 
        </div> 
      )} 
      
      {/* ─── Sheets / Drawers ───────────────────────────── */} 
      <BookAppointmentSheet 
        open={bookingOpen} 
        onOpenChange={(o) => { 
          setBookingOpen(o); 
          if (!o) { 
            setPrefillCustomerId(undefined); 
            setPrefillCustomerName(undefined); 
          } 
        }} 
        onBooked={() => { 
          setBookingOpen(false); 
          fetchData(); 
        }} 
        onCheckoutRequested={(appt) => { 
          setBookingOpen(false);
          setCheckoutAppt(appt);
          setCheckoutOpen(true);
        }}
        prefilledStaffId={prefillStaffId}
        prefilledTime={prefillTime}
        prefilledCustomerId={prefillCustomerId}
        prefilledCustomerName={prefillCustomerName}
      />
      <BlockTimeDialog
        open={blockTimeOpen}
        onOpenChange={setBlockTimeOpen}
        prefilledStaffId={prefillStaffId}
        prefilledDate={prefillTime ? format(prefillTime, "yyyy-MM-dd") : undefined}
        prefilledTime={prefillTime ? `${prefillTime.getHours().toString().padStart(2, "0")}:${prefillTime.getMinutes().toString().padStart(2, "0")}` : undefined}
        onBlocked={() => { setBlockTimeOpen(false); fetchData() }}
      />
      <AppointmentDetailDrawer
        open={detailOpen}
        onOpenChange={setDetailOpen}
        appointment={detailAppt}
        onUpdate={(optimisticAppt) => {
          if (optimisticAppt) {
            setAppointments(prev => prev.map(a => a.id === optimisticAppt.id ? { ...a, ...optimisticAppt } : a))
          }
          fetchData();
          setDetailOpen(false)
        }}
        onCheckout={(a) => { setDetailOpen(false); setCheckoutAppt(a); setCheckoutOpen(true) }}
        onRebook={(a) => {
          if (a.customer) {
            setPrefillCustomerId(a.customer.id)
            setPrefillCustomerName(a.customer.fullName)
          }
          setBookingOpen(true)
        }}
        onReschedule={(a) => {
          toast.info("Drag and drop the appointment on the calendar to reschedule.")
        }}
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
      <DestructiveActionDialog
        open={clearScheduleOpen}
        onOpenChange={setClearScheduleOpen}
        title="Clear Schedule?"
        impact="All appointments for today will be permanently removed. This action cannot be reversed and will impact guest expectations."
        actionLabel="Clear Schedule"
        isProcessing={isClearing}
        onConfirm={async () => {
          setIsClearing(true)
          const res = await clearAllAppointmentsAction()
          setIsClearing(false)
          if (!res.success) {
            toast.error("Failed to clear schedule.")
          } else {
            toast.success("Schedule Cleared")
            setClearScheduleOpen(false)
            fetchData()
          }
        }}
      />
    </div>
  )

}
