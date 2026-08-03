"use client"

// AdoreU — Schedule View (Schedule Excellence v1)
// Flagship screen. Absolute-positioned appointments.
// Click-to-create popup. Detail drawer. Clean header.

import { useState, useEffect, useCallback, useRef, useMemo } from "react"
import { Calendar as CalendarIcon, MapPin, ChevronLeft, ChevronRight, CheckCircle2, Clock, Check, CalendarDays, Plus, User, FileText, Inbox, AlertTriangle, Zap, Settings, RefreshCw, SlidersHorizontal, ChevronDown, Bell, UserPlus, ShoppingBag, Users, MoreHorizontal, Settings2, X } from "lucide-react"
import { format, addDays, subDays, startOfDay, isSameDay } from "date-fns"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { listAppointmentsAction, rescheduleAppointmentAction, updateAppointmentAction, seedSaturdayRushAction, clearAllAppointmentsAction, getScheduleConflictsAction } from "../actions/appointment.actions"
import { listTeamMembersAction, getStaffIntelligenceAction } from "@/domains/team/actions/team.actions"
import { createCustomerAction } from "@/domains/guest/actions/customer.actions"
import { useWorkspace } from "@/lib/workspace-context"
import { AppointmentCard } from "./appointment-card"
import { AppointmentDetailDrawer } from "./appointment-detail-drawer"
import { EmptyState } from "@/components/ui/empty-state"
import { ScheduleGridSkeleton } from "./calendar-grid-skeleton"
import { BookAppointmentSheet } from "./book-appointment-sheet"
import { BookGroupSheet } from "./book-group-sheet"
import { BlockTimeDialog } from "./block-time-dialog"
import { OperationsPanelSheet } from "./operations-panel-sheet"
import { WaitlistPanelSheet } from "./waitlist-panel-sheet"
import { AddToWaitlistSheet } from "./add-to-waitlist-sheet"
import { listActiveWaitlistEntriesAction, addWaitlistEntryAction, fulfillWaitlistEntryAction } from "../actions/waitlist.actions"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import { CustomerQuickPeekSheet } from "@/domains/guest/components/customer-quick-peek-sheet"
import { TransactionWorkspaceSheet } from "@/domains/revenue/components/transaction-workspace-sheet"
import { QuickCheckoutSheet } from "@/domains/revenue/components/quick-checkout-sheet"
import { getRevenuePulseAction } from "../actions/revenue-pulse.actions"
import { RevenuePulseOverlay, MoneyClock } from "./revenue-pulse/revenue-pulse-overlay"
import type { GapAnalysis } from "../services/gap-analysis.service"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@/components/ui/dropdown-menu"
import { Tabs, TabsList, TabsTrigger, TabsIndicator } from "@/components/ui/tabs"
import type { AppointmentDetail } from "../types/appointment.types"
import { gsap } from "gsap"
import { Draggable } from "gsap/Draggable"
import { CalendarDropZone } from "./calendar-drop-zone"

gsap.registerPlugin(Draggable)

export interface PanInfo {
  offset: { x: number; y: number }
  velocity: { x: number; y: number }
}

const HOURS = Array.from({ length: 17 }, (_, i) => i + 8) // 8 AM – 12 AM
const TIME_COL_WIDTH = 56
type DensityMode = "focus" | "standard" | "rush"

function DraggableWrapper({ id, appointment, onDragStart, onDragEnd, onClick, children, draggedBlock }: { id: string, appointment: AppointmentDetail, onDragStart: () => void, onDragEnd: (e: any, info: PanInfo) => void, onClick: (e: any) => void, children: React.ReactNode, draggedBlock?: any }) {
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
        // Cancel drag if initial movement is primarily horizontal (it's a swipe)
        if (Math.abs(this.deltaX) > Math.abs(this.deltaY)) {
          this.endDrag(e)
          return
        }
        callbacksRef.current.onDragStart()
        gsap.to(this.target, { scale: 1.02, zIndex: 100, opacity: 0.9, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)", duration: 0.2 })
      },
      onDragEnd: function(e) {
        // Don't trigger end logic if we canceled the drag
        if (Math.abs(this.deltaX) > Math.abs(this.deltaY) && this.x === 0 && this.y === 0) return;
        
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


export function ScheduleView({ initialData }: { initialData?: { appointments: AppointmentDetail[], staff: any[], resources?: any[], staffIntelMap: any } }) {
  const { features, workspace } = useWorkspace()
  const hasLiveFloor = features.liveFloorIntelligence
  const hasRevenuePulse = features.revenuePulse
  const [gapData, setGapData] = useState<GapAnalysis | null>(null)

  const [date, setDate] = useState(startOfDay(new Date()))
  const [appointments, setAppointments] = useState<AppointmentDetail[]>(initialData?.appointments || [])
  const [waitlistEntries, setWaitlistEntries] = useState<any[]>([])
  const [conflicts, setConflicts] = useState<any[]>([])
  const [staff, setStaff] = useState<{ id: string; fullName: string; avatarUrl: string | null; roleLegacy: string }[]>(initialData?.staff || [])
  const [resources, setResources] = useState<any[]>(initialData?.resources || [])
  const [staffIntelMap, setStaffIntelMap] = useState<Record<string, any>>(initialData?.staffIntelMap || {})
  const [loading, setLoading] = useState(!initialData)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [showRevenuePulse, setShowRevenuePulse] = useState(false)
  const initialDataRef = useRef(initialData)
  const initialMountRef = useRef(true)

  // View state
  const [viewSubject, setViewSubject] = useState<"staff" | "rooms">("staff")

  useEffect(() => {
    if (initialData) {
      initialDataRef.current = initialData
      if (initialData.appointments) setAppointments(initialData.appointments)
      if (initialData.staff) setStaff(initialData.staff)
      if (initialData.resources) setResources(initialData.resources)
      if (initialData.staffIntelMap) setStaffIntelMap(initialData.staffIntelMap)
    }
  }, [initialData])

  // Sheets / drawers
  const [bookingOpen, setBookingOpen] = useState(false)
  const [groupBookingOpen, setGroupBookingOpen] = useState(false)
  const [blockTimeOpen, setBlockTimeOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [quickCheckoutOpen, setQuickCheckoutOpen] = useState(false)
  const [checkoutAppt, setCheckoutAppt] = useState<AppointmentDetail | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailAppt, setDetailAppt] = useState<AppointmentDetail | null>(null)
  const [opsPanelOpen, setOpsPanelOpen] = useState(false)
  const [quickPeekCustomerId, setQuickPeekCustomerId] = useState<string | null>(null)
  const [quickPeekOpen, setQuickPeekOpen] = useState(false)
  const [waitlistPanelOpen, setWaitlistPanelOpen] = useState(false)
  const [addWaitlistOpen, setAddWaitlistOpen] = useState(false)
  
  const [clearScheduleOpen, setClearScheduleOpen] = useState(false)
  const [isClearing, setIsClearing] = useState(false)

  // Click-to-create popup
  const [createPopup, setCreatePopup] = useState<{ x: number; y: number; staffId: string; hour: number; minute: number; targetDate: Date } | null>(null)
  const [prefillStaffId, setPrefillStaffId] = useState<string | undefined>()
  const [prefillTime, setPrefillTime] = useState<Date | undefined>()
  const [prefillCustomerId, setPrefillCustomerId] = useState<string | undefined>()
  const [prefillCustomerName, setPrefillCustomerName] = useState<string | undefined>()
  const [prefillServiceIds, setPrefillServiceIds] = useState<string[] | undefined>()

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

  // Handle Command Palette Quick Actions via Query Params
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search)
      const action = params.get("action")
      const clientId = params.get("client_id")
      
      if (clientId) {
        if (action === "checkout" || action === "quickpeek") {
          setQuickPeekCustomerId(clientId)
          setQuickPeekOpen(true)
          
          // Clear query params without reload
          const newUrl = window.location.pathname
          window.history.replaceState({}, "", newUrl)
        } else if (action === "book") {
          setPrefillCustomerId(clientId)
          setBookingOpen(true)
          
          const newUrl = window.location.pathname
          window.history.replaceState({}, "", newUrl)
        }
      }
    }
  }, [])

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

    try {
      const [apptResult, staffResult, conflictsResult, waitlistResult] = await Promise.all([
        listAppointmentsAction({ 
          from, 
          to, 
          pageSize: 500,
          viewMode: viewMode as "day" | "week",
          weekStaffId: viewMode === "week" ? weekStaffId : undefined
        }),
        listTeamMembersAction({ status: "active" }),
        getScheduleConflictsAction(date),
        listActiveWaitlistEntriesAction(date.toISOString())
      ])
      if (apptResult.success) {
        const rd = apptResult.data as { appointments?: any[] } | any[];
        const appts = Array.isArray(rd) ? rd : rd?.appointments || [];
        setAppointments(appts)
      }
      if (conflictsResult.success) {
        setConflicts(conflictsResult.data)
      }
      if (waitlistResult.success) {
        setWaitlistEntries(waitlistResult.data)
      }
      if (staffResult.success) {
        const activeStaff = (staffResult.data as typeof staff).filter((s) => s.roleLegacy === "professional" || s.roleLegacy === "owner")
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

      if (hasRevenuePulse && viewMode === "day" && showRevenuePulse) {
        const gapRes = await getRevenuePulseAction(date)
        if (gapRes.success && gapRes.data) {
          setGapData(gapRes.data)
        }
      }
    } catch (err: any) {
      console.error("Failed to fetch schedule data", err)
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [date, viewMode, weekStaffId, hasRevenuePulse, showRevenuePulse]);

  useEffect(() => { fetchData(); }, [date, viewMode, weekStaffId, showRevenuePulse]);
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
    let cols: any[] = []
    if (viewMode === "day") {
      if (viewSubject === "rooms") {
        cols = [...resources, { id: "unassigned", name: "Unassigned", type: "room" }]
      } else {
        cols = dayStaffId === "all" ? staff : staff.filter(s => s.id === dayStaffId)
      }
    } else {
      cols = daysOfWeek
    }
    const minColWidth = 180
    const total = TIME_COL_WIDTH + cols.length * minColWidth
    const width = cols.length > 0 ? `calc((100% - ${TIME_COL_WIDTH}px) / ${cols.length})` : "0px"
    return { columns: cols, totalMinWidth: total, colWidth: width }
  }, [viewMode, viewSubject, dayStaffId, staff, resources, daysOfWeek])

  const getApptPosition = useCallback((appt: AppointmentDetail) => {
    const start = new Date(appt.startsAt)
    const top = (start.getHours() - 8) * HOUR_HEIGHT + (start.getMinutes() / 60) * HOUR_HEIGHT
    const duration = appt.estimatedDurationMinutes || 30
    const height = Math.max(28, (duration / 60) * HOUR_HEIGHT - 2)
    return { top, height }
  }, [HOUR_HEIGHT])

  const [prefillResourceId, setPrefillResourceId] = useState<string>()

  function handleCellClick(e: React.MouseEvent, columnId: string, hour: number, targetDate: Date, minute: number, isRoom: boolean = false) {
    e.stopPropagation()
    const bookDate = new Date(targetDate)
    bookDate.setHours(hour, minute, 0, 0)
    if (isRoom) {
      setPrefillStaffId(staff[0]?.id)
      setPrefillResourceId(columnId !== "unassigned" ? columnId : undefined)
    } else {
      setPrefillStaffId(columnId)
      setPrefillResourceId(undefined)
    }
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
      const rd = res.data as { id?: string; fullName?: string } | undefined;
      setPrefillCustomerId(rd?.id || "")
      setPrefillCustomerName(rd?.fullName || "")
      setCreatePopup(null)
      setBookingOpen(true)
    }
  }

  const handleSelectAppointment = useCallback((appt: AppointmentDetail) => {
    if (Date.now() - lastInteractionTimeRef.current < 200) return
    setDetailAppt(appt)
    setDetailOpen(true)
  }, [])
  
  const openCheckout = useCallback((appt: AppointmentDetail) => {
    setCheckoutAppt(appt)
    setQuickCheckoutOpen(true)
  }, [])
  
  const openFullPOS = useCallback(() => {
    setQuickCheckoutOpen(false)
    setCheckoutOpen(true)
  }, [])

  const handleCustomerClick = useCallback((id: string) => {
    setQuickPeekCustomerId(id)
    setQuickPeekOpen(true)
  }, [])

  const handleResizeStartAppt = useCallback((e: React.MouseEvent, a: AppointmentDetail) => {
    setResizing({ 
      id: a.id, 
      initialY: e.clientY, 
      currentY: e.clientY, 
      initialDuration: a.estimatedDurationMinutes || 60 
    })
  }, [])

  const handleResizeStartBlock = useCallback((e: React.MouseEvent, a: AppointmentDetail, durationMinutes: number) => {
    setResizing({ 
      id: a.id, 
      initialY: e.clientY, 
      currentY: e.clientY, 
      initialDuration: durationMinutes 
    })
  }, [])

  function handleDragStart(appt: AppointmentDetail, block?: any) {
    if (Date.now() - lastInteractionTimeRef.current < 500) return
    setActiveDragAppointment(appt)
    setCreatePopup(null)
  }

  async function handleDragEnd(info: PanInfo, appt: AppointmentDetail, block?: any) {
    setActiveDragAppointment(null)
    lastInteractionTimeRef.current = Date.now()
    const delta = info.offset
    if (Math.abs(delta.x) < 5 && Math.abs(delta.y) < 5) return

    let colIndex = -1;
    if (viewMode === "day") {
      if (viewSubject === "rooms") {
        const resId = appt.resourceId || "unassigned"
        colIndex = columns.findIndex(c => c.id === resId)
      } else {
        colIndex = (columns as typeof staff).findIndex(s => s.id === (block ? block.staffId : appt.primaryStaff.id))
      }
    } else {
      const apptDate = format(new Date(block ? block.startTime : appt.startsAt), "yyyy-MM-dd")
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
    let newResourceId = appt.resourceId;

    if (viewMode === "day") {
      if (viewSubject === "rooms") {
         const newRoom = columns[newColIndex]
         newResourceId = newRoom.id === "unassigned" ? null : newRoom.id
      } else {
         const newStaff = columns[newColIndex] as { id: string; fullName: string }
         newStaffId = newStaff.id
      }
    } else {
      const newDate = columns[newColIndex] as Date;
      newStartsAt.setFullYear(newDate.getFullYear(), newDate.getMonth(), newDate.getDate());
    }

    // Bail out if nothing changed
    if (new Date(appt.startsAt).getTime() === newStartsAt.getTime() && appt.primaryStaff.id === newStaffId && appt.resourceId === newResourceId) {
      return
    }

    const duration = appt.estimatedDurationMinutes || 30
    const newEndsAt = new Date(newStartsAt.getTime() + duration * 60000)

    const found = staff.find(s => s.id === newStaffId)
    const newStaffObj = found ? { id: found.id, fullName: found.fullName, avatarUrl: found.avatarUrl } : appt.primaryStaff

    setAppointments(prev => prev.map(a =>
      a.id === appt.id
        ? { ...a, startsAt: newStartsAt as unknown as Date, endsAt: newEndsAt as unknown as Date, primaryStaff: newStaffObj as unknown as { id: string; fullName: string; avatarUrl: string | null; }, resourceId: newResourceId }
        : a
    ))

    const res = await updateAppointmentAction(appt.id, {
      startsAt: newStartsAt,
      endsAt: newEndsAt,
      primaryStaffId: newStaffId,
      resourceId: newResourceId,
      overrideConflict: true
    })
    
    if (res.success) {
      const timeStr = format(newStartsAt, "h:mm a")
      const customerName = appt.customer?.fullName?.split(" ")[0] || "Appointment"
      const staffName = found?.fullName?.split(" ")[0] || newStaffId
      const msg = `Moved ${customerName} to ${timeStr} with ${staffName}`
      
      toast.success(msg, {
        duration: 5000,
        action: {
          label: 'Undo',
          onClick: async () => {
             // Revert locally
             setAppointments(prev => prev.map(a =>
                a.id === appt.id
                  ? { ...a, startsAt: appt.startsAt, endsAt: appt.endsAt, primaryStaff: appt.primaryStaff, resourceId: appt.resourceId }
                  : a
             ))
             // Revert remotely
             await updateAppointmentAction(appt.id, {
               startsAt: appt.startsAt,
               endsAt: appt.endsAt,
               primaryStaffId: appt.primaryStaff.id,
               resourceId: appt.resourceId,
               overrideConflict: true
             })
             toast.info("Reschedule undone")
          }
        }
      })
    } else {
      setAppointments(prev => prev.map(a => a.id === appt.id ? appt : a))
      toast.error("Failed to reschedule", { description: (res as { error?: { message?: string } }).error?.message || "Conflict detected" })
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
            a.id === currentResizing.id ? { ...a, estimatedDurationMinutes: finalDuration, endsAt: newEndsAt as unknown as Date } : a
          ))
        } else {
          toast.error("Failed to update duration", { description: (res as { error?: { message?: string } }).error?.message || "Unknown error", id: loadingToastId })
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
      <div className="flex items-center justify-between px-6 py-4 border-b border-adu-border/20 bg-adu-background shrink-0 relative z-40">
        
        {/* Left Side: Date & Navigation Cluster */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setDate(startOfDay(new Date())); setViewMode('day'); }}
            className={cn(
              "h-10 px-5 border border-adu-border rounded-full text-[14px] font-medium transition-all outline-none cursor-pointer flex items-center justify-center",
              isSameDay(date, new Date()) 
                ? "text-adu-text bg-transparent" 
                : "text-adu-text hover:bg-adu-surface-hover bg-transparent"
            )}
            disabled={isSameDay(date, new Date())}
          >
            Today
          </button>

          <div className="flex items-center h-10 border border-adu-border rounded-full overflow-hidden bg-transparent">
            <button
              onClick={() => setDate(viewMode === "day" ? subDays(date, 1) : subDays(date, 7))}
              className="h-full px-4 flex items-center justify-center border-r border-adu-border/50 text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-colors outline-none cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2} />
            </button>
            <div className="h-full px-6 flex items-center justify-center text-[14px] font-medium text-adu-text whitespace-nowrap min-w-[140px]">
              {viewMode === "day" ? format(date, "EEE, MMM d") : `${format(monday, "MMM d")} - ${format(sunday, "MMM d")}`}
            </div>
            <button
              onClick={() => setDate(viewMode === "day" ? addDays(date, 1) : addDays(date, 7))}
              className="h-full px-4 flex items-center justify-center border-l border-adu-border/50 text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-colors outline-none cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>

          <Select value={viewMode === "day" ? dayStaffId : weekStaffId} onValueChange={(v) => v && (viewMode === "day" ? setDayStaffId(v) : setWeekStaffId(v))}>
            <SelectTrigger className="h-10 px-4 bg-transparent border border-adu-border hover:bg-adu-surface-hover text-adu-text transition-all focus:ring-0 gap-2 cursor-pointer rounded-full shadow-none font-medium text-[14px]">
              <SelectValue placeholder="Scheduled team">
                {(viewMode === "day" ? dayStaffId : weekStaffId) === "all" ? "Scheduled team" : staff.find(s => s.id === (viewMode === "day" ? dayStaffId : weekStaffId))?.fullName || "Scheduled team"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-adu-background border border-adu-border rounded-[16px] shadow-xl p-1">
              <SelectItem value="all" className="rounded-[8px] hover:bg-adu-surface-hover cursor-pointer text-sm">Scheduled team</SelectItem>
              {staff.map(s => (
                <SelectItem key={s.id} value={s.id} className="rounded-[8px] hover:bg-adu-surface-hover cursor-pointer text-sm">{s.fullName}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Moved Filter to match Fresha */}
          <DropdownMenu>
            <DropdownMenuTrigger className="w-10 h-10 flex items-center justify-center rounded-full border border-adu-border bg-transparent text-adu-text hover:bg-adu-surface-hover transition-colors outline-none cursor-pointer" title="Filters">
              <SlidersHorizontal className="w-4 h-4" strokeWidth={2} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 bg-adu-background border border-adu-border rounded-[16px] p-2 shadow-xl z-50">
              <DropdownMenuLabel className="px-3 pt-2 text-[11px] text-adu-text-muted font-bold uppercase tracking-wider">Status Filter</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={statusFilter} onValueChange={setStatusFilter}>
                <DropdownMenuRadioItem value="all" className="cursor-pointer rounded-[8px] text-sm">All Appointments</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="booked" className="cursor-pointer rounded-[8px] text-sm">Booked</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="checked_in" className="cursor-pointer rounded-[8px] text-sm">Checked In</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="in_service" className="cursor-pointer rounded-[8px] text-sm">In Service</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="checkout_pending" className="cursor-pointer rounded-[8px] text-sm">Checkout Pending</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>

              <DropdownMenuSeparator className="my-1.5 bg-adu-border/50" />
              <DropdownMenuLabel className="px-3 pt-2 text-[11px] text-adu-text-muted font-bold uppercase tracking-wider">Grid Density</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={density} onValueChange={(v) => setDensity(v as DensityMode)}>
                <DropdownMenuRadioItem value="focus" className="cursor-pointer rounded-[8px] text-sm">Focus</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="standard" className="cursor-pointer rounded-[8px] text-sm">Standard</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="rush" className="cursor-pointer rounded-[8px] text-sm">Rush</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          
          {viewMode === "day" && (
            <Select value={viewSubject} onValueChange={(v) => setViewSubject(v as "staff" | "rooms")}>
              <SelectTrigger className="h-10 px-4 bg-transparent border border-adu-border hover:bg-adu-surface-hover text-adu-text transition-all focus:ring-0 gap-2 cursor-pointer rounded-full shadow-none font-medium text-[14px]">
                <SelectValue placeholder="Team" />
              </SelectTrigger>
              <SelectContent className="bg-adu-background border border-adu-border rounded-[16px] shadow-xl p-1">
                <SelectItem value="staff" className="rounded-[8px] hover:bg-adu-surface-hover cursor-pointer text-sm">Team</SelectItem>
                <SelectItem value="rooms" className="rounded-[8px] hover:bg-adu-surface-hover cursor-pointer text-sm">Rooms</SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Right Side: Primary Actions & Utilities */}
        <div className="flex items-center gap-2">
          
          <button
            onClick={() => setOpsPanelOpen(true)}
            className="w-10 h-10 flex items-center justify-center rounded-full border border-adu-border bg-transparent text-adu-text hover:bg-adu-surface-hover transition-all cursor-pointer relative"
            title="Operations Dashboard"
          >
            <CalendarDays className="w-4 h-4" strokeWidth={2} />
            {appointments.filter(a => a.status === "checked_in" || a.status === "in_service" || a.status === "processing" || a.status === "service_complete" || a.status === "checkout_pending").length > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-adu-neon" />
            )}
          </button>

          <button
            className="w-10 h-10 flex items-center justify-center rounded-full border border-adu-border bg-transparent text-adu-text hover:bg-adu-surface-hover transition-colors outline-none cursor-pointer" title="Settings"
          >
            <Settings className="w-4 h-4" strokeWidth={2} />
          </button>

          <button 
            onClick={() => fetchData()}
            className="w-10 h-10 flex items-center justify-center rounded-full border border-adu-border bg-transparent text-adu-text hover:bg-adu-surface-hover transition-colors outline-none cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin text-adu-text")} strokeWidth={2} />
          </button>

          <div className="flex items-center h-10 border border-adu-border rounded-full overflow-hidden bg-transparent ml-2">
            <Select value={viewMode} onValueChange={(v) => { if (v === "day" || v === "week") setViewMode(v) }}>
              <SelectTrigger className="h-full border-0 px-4 bg-transparent hover:bg-adu-surface-hover text-adu-text transition-all focus:ring-0 gap-2 cursor-pointer rounded-none shadow-none font-medium text-[14px]">
                <SelectValue placeholder="Day">
                  {viewMode === "day" ? "Day" : "Week"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-adu-background border border-adu-border rounded-[16px] shadow-xl p-1">
                <SelectItem value="day" className="rounded-[8px] hover:bg-adu-surface-hover cursor-pointer text-sm">Day</SelectItem>
                <SelectItem value="week" className="rounded-[8px] hover:bg-adu-surface-hover cursor-pointer text-sm">Week</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {conflicts.length > 0 && (
             <DropdownMenu>
               <DropdownMenuTrigger className="flex items-center gap-1.5 px-4 h-10 rounded-full bg-adu-critical text-white hover:opacity-90 transition-all font-semibold text-[13px] cursor-pointer outline-none ml-2">
                 <Bell className="w-4 h-4" />
                 <span>{conflicts.length}</span>
               </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 bg-adu-background border border-adu-border rounded-[24px] p-3 shadow-xl z-50">
                  <DropdownMenuLabel className="text-adu-text-secondary uppercase tracking-wider text-micro font-semibold mb-1 mt-1 px-2">Action Required</DropdownMenuLabel>
                  <div className="flex flex-col gap-1 mt-2">
                    {conflicts.map((c, i) => {
                      const isGapFill = c.type === "gap_fill";
                      return (
                        <div key={i} className="flex gap-3 items-start p-2 rounded-[12px] hover:bg-adu-surface-hover transition-colors">
                          <div className={cn("mt-0.5 w-8 h-8 rounded-full flex items-center justify-center shrink-0", isGapFill ? "bg-emerald-500/10 text-emerald-500" : "bg-orange-500/10 text-orange-400")}>
                             {isGapFill ? <CalendarDays className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-adu-text leading-tight">{c.title}</p>
                            <p className="text-[13px] text-adu-text-muted mt-0.5 leading-snug">{c.description}</p>
                            <button className="text-[12px] font-semibold text-[#5C45FD] hover:text-[#8271FF] mt-1.5 transition-colors">
                              Resolve Issue
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </DropdownMenuContent>
             </DropdownMenu>
          )}

          <div className="w-px h-6 bg-adu-border/50 mx-2" />

          <button
            onClick={() => setWaitlistPanelOpen(true)}
            className="flex items-center gap-2 px-5 h-10 rounded-full border border-adu-border bg-transparent hover:bg-adu-surface-hover text-adu-text transition-all font-medium text-[14px] cursor-pointer"
          >
            Waitlist {waitlistEntries.length > 0 && <span className="bg-adu-text text-adu-background text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full leading-none">{waitlistEntries.length}</span>}
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger 
              className="h-10 pl-5 pr-4 ml-1 rounded-full bg-white text-black hover:opacity-90 font-semibold text-[14px] transition-all shadow-none flex items-center gap-2 cursor-pointer outline-none border border-transparent"
            >
              Add <ChevronDown className="w-4 h-4 text-black/70" strokeWidth={2.5} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-adu-background border border-adu-border rounded-[20px] p-2 shadow-lg z-50">
              <DropdownMenuLabel className="px-3 pt-2 pb-1 text-micro text-adu-text-muted font-semibold uppercase tracking-wide">New Action</DropdownMenuLabel>
              <DropdownMenuSeparator className="my-1.5 bg-adu-border/50" />
              <div 
                className="relative flex cursor-pointer select-none items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm outline-none transition-colors focus:bg-adu-surface-hover hover:bg-adu-surface-hover text-adu-text font-medium"
                onClick={() => setBookingOpen(true)}
              >
                <div className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </div>
                <span>Appointment</span>
              </div>
              <div 
                className="relative flex cursor-pointer select-none items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm outline-none transition-colors focus:bg-adu-surface-hover hover:bg-adu-surface-hover text-adu-text font-medium mt-1"
                onClick={() => setGroupBookingOpen(true)}
              >
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <span>Group Booking</span>
              </div>
              <div 
                className="relative flex cursor-pointer select-none items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm outline-none transition-colors focus:bg-adu-surface-hover hover:bg-adu-surface-hover text-adu-text font-medium mt-1"
                onClick={() => window.dispatchEvent(new Event("open-block-time"))}
              >
                <div className="w-8 h-8 rounded-full bg-orange-500/10 text-orange-400 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <span>Block Time</span>
              </div>
            <div 
              className="relative flex cursor-pointer select-none items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm outline-none transition-colors focus:bg-adu-surface-hover hover:bg-adu-surface-hover text-adu-text font-medium mt-1"
              onClick={() => window.dispatchEvent(new Event("open-walk-in"))}
            >
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <UserPlus className="w-4 h-4" />
              </div>
              <span>Walk-in</span>
            </div>
            <div 
              className="relative flex cursor-pointer select-none items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm outline-none transition-colors focus:bg-adu-surface-hover hover:bg-adu-surface-hover text-adu-text font-medium mt-1"
              onClick={() => window.dispatchEvent(new Event("open-quick-sale"))}
            >
              <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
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
                // Day View: Staff or Rooms Columns
                columns.map((c) => {
                  if (viewSubject === "rooms") {
                    const r = c as { id: string; name: string }
                    return (
                      <div key={r.id} style={{ width: colWidth }} className="flex flex-col items-center justify-center gap-3 shrink-0 py-2">
                        <div className="w-16 h-16 border border-adu-border rounded-lg flex items-center justify-center bg-transparent">
                          <div className="relative w-full h-full bg-adu-surface-hover flex items-center justify-center text-body1 font-medium text-adu-text rounded-lg overflow-hidden">
                            <MapPin className="w-6 h-6 text-adu-text-muted" />
                          </div>
                        </div>
                        <p className="text-caption font-medium text-adu-text text-center truncate w-full px-2">
                          {r.name}
                        </p>
                      </div>
                    )
                  } else {
                    const s = c as typeof staff[0]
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
                      <div key={s.id} style={{ width: colWidth }} className="flex flex-col items-center justify-center gap-2 shrink-0 py-2">
                        <div className="w-12 h-12 border border-adu-border/50 rounded-full flex items-center justify-center bg-transparent">
                          <div className="relative w-11 h-11 bg-adu-surface-hover flex items-center justify-center text-body1 font-medium text-adu-text rounded-full overflow-hidden">
                            {(s as { avatarUrl?: string }).avatarUrl ? (
                              <Image src={(s as { avatarUrl?: string }).avatarUrl!} alt={s.fullName} fill className="object-cover" />
                            ) : (
                              s.fullName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
                            )}
                          </div>
                        </div>
                        <p className="text-[13px] font-medium text-adu-text text-center truncate w-full px-2">
                          {s.fullName}
                        </p>
                      </div>
                    )
                  }
                })
              ) : (
                // Week View: Day Columns
                (columns as Date[]).map((d, i) => {
                  const isTodayCol = format(d, "yyyy-MM-dd") === format(now, "yyyy-MM-dd")
                  return (
                    <div key={i} style={{ width: colWidth }} className="flex flex-col items-center justify-center gap-1.5 shrink-0 py-2">
                      <p className={`text-micro uppercase tracking-widest ${isTodayCol ? "text-adu-text font-semibold" : "text-adu-text-secondary font-semibold"}`}>
                        {format(d, "EEE")}
                      </p>
                      <div className={`w-10 h-10 border flex items-center justify-center text-sm font-medium rounded-full ${isTodayCol ? "border-adu-border bg-adu-surface-hover text-adu-text" : "border-adu-border bg-transparent text-adu-text-secondary"}`}>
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
                      <span className="text-caption2 text-adu-text-muted font-medium tracking-wider">
                        {hour === 24 ? "12 AM" : hour > 12 ? `${hour - 12} PM` : hour === 12 ? "12 PM" : `${hour} AM`}
                      </span>
                    </div>
                    <div className="flex-1 border-t border-adu-border/50 relative">
                      {snapInterval === 15 && (
                        <>
                          <div className="absolute left-0 right-0 border-t border-adu-border/20" style={{ top: "25%" }} />
                          <div className="absolute left-0 right-0 border-t border-adu-border/30" style={{ top: "50%" }} />
                          <div className="absolute left-0 right-0 border-t border-adu-border/20" style={{ top: "75%" }} />
                        </>
                      )}
                      {snapInterval === 30 && (
                        <div className="absolute left-0 right-0 border-t border-adu-border/30" style={{ top: "50%" }} />
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Clickable columns — for click-to-create */}
              {columns.map((col, colIdx) => (
                HOURS.map((hour, hourIdx) => {
                  const columnId = viewMode === "day" ? (col as { id: string }).id : (col as Date).toISOString()
                  const offsets = snapInterval === 15 ? [0, 15, 30, 45] : snapInterval === 30 ? [0, 30] : [0]
                  const tileHeight = HOUR_HEIGHT / (60 / snapInterval)
                  return offsets.map((minuteOffset, qIdx) => {
                    let targetDateToUse = date
                    let staffIdToUse = staff[0]?.id
                    if (viewMode === "day") {
                      staffIdToUse = columnId as string
                    } else {
                      if (weekStaffId !== "all") {
                        staffIdToUse = weekStaffId
                      }
                      const d = new Date(col as Date)
                      targetDateToUse = startOfDay(d)
                    }

                    const slotIsoStr = new Date(targetDateToUse)
                    slotIsoStr.setHours(hour, minuteOffset, 0, 0)
                    const slotId = `slot:${staffIdToUse}:${slotIsoStr.toISOString()}`

                    return (
                      <CalendarDropZone
                        key={`cell-${columnId}-${hour}-${minuteOffset}`}
                        id={slotId}
                        top={hourIdx * HOUR_HEIGHT + qIdx * tileHeight}
                        left={`calc(${TIME_COL_WIDTH}px + ${colWidth} * ${colIdx})`}
                        width={colWidth}
                        height={tileHeight}
                        hour={hour}
                        minuteOffset={minuteOffset}
                        onClick={(e) => {
                          if (viewMode !== "day") {
                            setDate(targetDateToUse) // Switch local date for book-appointment prefill
                          }
                          handleCellClick(e, staffIdToUse, hour, targetDateToUse, minuteOffset, viewSubject === "rooms")
                        }}
                      />
                    )
                  })
                })
              ))}

              {/* Column separators */}
              {columns.map((_, i) => i > 0 && (
                <div
                  key={`sep-${i}`}
                  className="absolute top-0 bottom-0 w-px bg-adu-border/50"
                  style={{ left: `calc(${TIME_COL_WIDTH}px + ${colWidth} * ${i})` }}
                />
              ))}

              {/* Revenue Pulse Overlay */}
              {hasRevenuePulse && showRevenuePulse && gapData && viewMode === "day" && (
                <RevenuePulseOverlay
                  gaps={gapData.gaps}
                  columns={columns}
                  colWidth={colWidth}
                  hourHeight={HOUR_HEIGHT}
                  timeColWidth={TIME_COL_WIDTH}
                  viewMode={viewMode}
                  currency={workspace.currency}
                  onBookGap={(gap) => {
                    setPrefillStaffId(gap.staffId)
                    setPrefillTime(gap.startTime)
                    setBookingOpen(true)
                  }}
                  onFlashOffer={(gap) => {
                    // MVP: Just show a toast
                    toast.success(`Flash offer triggered for ${gap.durationMinutes}m gap with ${gap.staffName}`)
                  }}
                  onWaitlist={(gap) => {
                    // MVP: Open waitlist panel
                    setWaitlistPanelOpen(true)
                  }}
                />
              )}

              {/* Appointment cards — active + blocked */}
              <div className="relative">
              {displayAppointments.flatMap((appt) => {
                if (appt.type === "blocked" || !appt.appointmentServices || appt.appointmentServices.length === 0) {
                  let colIdx = -1;
                  if (viewMode === "day") {
                    if (viewSubject === "rooms") {
                      const resId = appt.resourceId || "unassigned"
                      colIdx = columns.findIndex(c => c.id === resId)
                    } else {
                      colIdx = (columns as typeof staff).findIndex(s => s.id === appt.primaryStaff.id)
                    }
                  } else {
                    const apptDate = format(new Date(appt.startsAt), "yyyy-MM-dd")
                    colIdx = daysOfWeek.findIndex(d => format(d, "yyyy-MM-dd") === apptDate)
                  }
                  if (colIdx < 0) return []

                  const overlapCount = (appt as { overlapCount?: number }).overlapCount || 1
                  const overlapIndex = (appt as { overlapIndex?: number }).overlapIndex || 0
                  const { top, height: initialHeight } = getApptPosition(appt)
                  let height = initialHeight
                  if (resizing && resizing.id === appt.id) {
                    const deltaMinutes = Math.round((resizing.currentY - resizing.initialY) / HOUR_HEIGHT * 60 / snapInterval) * snapInterval
                    const newDuration = Math.max(15, resizing.initialDuration + deltaMinutes)
                    height = (newDuration / 60) * HOUR_HEIGHT
                  }
                  const overlapWidth = `calc(${colWidth} / ${overlapCount})`
                  const leftPos = `calc(${TIME_COL_WIDTH}px + ${colWidth} * ${colIdx} + (${colWidth} / ${overlapCount} * ${overlapIndex}))`

                  return [(
                    <div
                      key={`${appt.id}-${appt.startsAt}-${appt.primaryStaff?.id}`}
                      className="absolute z-[20] px-0.5"
                      style={{ top: `${top}px`, left: leftPos, width: overlapWidth, height: `${height}px` }}
                    >
                      {appt.type === "blocked" ? (
                        <div className="w-full h-full rounded-[20px] overflow-hidden cursor-default" onClick={() => handleSelectAppointment(appt)} role="button" tabIndex={0}>
                          <AppointmentCard appointment={appt} onUpdate={fetchData} onSelect={handleSelectAppointment} cardHeight={height} hasConflict={conflicts.some(c => c.ref.id === appt.id)} hasLiveFloor={hasLiveFloor} />
                        </div>
                      ) : (
                        <DraggableWrapper id={appt.id} appointment={appt} onDragStart={() => {}} onDragEnd={() => {}} onClick={(e) => { e.stopPropagation(); handleSelectAppointment(appt); }}>
                          <AppointmentCard appointment={appt} onUpdate={fetchData} onCheckout={openCheckout} onSelect={handleSelectAppointment} onCustomerClick={handleCustomerClick} onResizeStart={handleResizeStartAppt} cardHeight={height} hasConflict={conflicts.some(c => c.ref.id === appt.id)} hasLiveFloor={hasLiveFloor} />
                        </DraggableWrapper>
                      )}
                    </div>
                  )]
                }

                const blocks: any[] = []
                let currentStartTime = new Date(appt.startsAt)
                let currentStaffId: string | null = null
                let currentBlock: any = null

                for (const svc of appt.appointmentServices) {
                  const svcStaffId = svc.staff?.[0]?.staffId || appt.primaryStaff.id
                  if (svcStaffId !== currentStaffId) {
                    if (currentBlock) blocks.push(currentBlock)
                    currentStaffId = svcStaffId
                    currentBlock = { staffId: svcStaffId, startTime: new Date(currentStartTime), durationMinutes: 0, subServices: [] }
                  }
                  currentBlock.durationMinutes += svc.durationMinutes
                  currentBlock.subServices.push(svc)
                  currentStartTime = new Date(currentStartTime.getTime() + svc.durationMinutes * 60000)
                }
                if (currentBlock) blocks.push(currentBlock)

                return blocks.map((block, blockIndex) => {
                  let colIdx = -1;
                  if (viewMode === "day") {
                    if (viewSubject === "rooms") {
                      // Note: Multi-service blocks theoretically might have different resources, but we only have appt.resourceId for now
                      const resId = appt.resourceId || "unassigned"
                      colIdx = columns.findIndex(c => c.id === resId)
                    } else {
                      colIdx = (columns as typeof staff).findIndex(s => s.id === block.staffId)
                    }
                  } else {
                    const apptDate = format(new Date(block.startTime), "yyyy-MM-dd")
                    colIdx = daysOfWeek.findIndex(d => format(d, "yyyy-MM-dd") === apptDate)
                  }
                  if (colIdx < 0) return null

                  const overlapCount = (appt as { overlapCount?: number }).overlapCount || 1
                  const overlapIndex = (appt as { overlapIndex?: number }).overlapIndex || 0
                  const startHour = block.startTime.getHours()
                  const startMin = block.startTime.getMinutes()
                  const top = ((startHour - 7) * HOUR_HEIGHT) + ((startMin / 60) * HOUR_HEIGHT)
                  let height = (block.durationMinutes / 60) * HOUR_HEIGHT

                  if (resizing && resizing.id === appt.id && blockIndex === blocks.length - 1) {
                    const deltaMinutes = Math.round((resizing.currentY - resizing.initialY) / HOUR_HEIGHT * 60 / snapInterval) * snapInterval
                    const newDuration = Math.max(15, block.durationMinutes + deltaMinutes)
                    height = (newDuration / 60) * HOUR_HEIGHT
                  }

                  const overlapWidth = `calc(${colWidth} / ${overlapCount})`
                  const leftPos = `calc(${TIME_COL_WIDTH}px + ${colWidth} * ${colIdx} + (${colWidth} / ${overlapCount} * ${overlapIndex}))`
                  const endTime = new Date(block.startTime.getTime() + block.durationMinutes * 60000)

                  return (
                    <div
                      key={`${appt.id}-block-${blockIndex}-${block.staffId}`}
                      className="absolute z-[20] px-0.5"
                      style={{ top: `${top}px`, left: leftPos, width: overlapWidth, height: `${height}px` }}
                    >
                      <DraggableWrapper 
                        id={`${appt.id}-block-${blockIndex}`} 
                        appointment={appt} 
                        draggedBlock={block}
                        onDragStart={() => handleDragStart(appt, block)}
                        onDragEnd={(e, info) => handleDragEnd(info, appt, block)}
                        onClick={(e) => { e.stopPropagation(); handleSelectAppointment(appt); }}
                      >
                        <AppointmentCard
                          appointment={appt}
                          subServices={block.subServices}
                          customStartTime={block.startTime}
                          customEndTime={endTime}
                          onUpdate={fetchData}
                          onCheckout={openCheckout}
                          onSelect={handleSelectAppointment}
                          onCustomerClick={handleCustomerClick}
                          onResizeStart={(e, a) => handleResizeStartBlock(e, a, block.durationMinutes)}
                          cardHeight={height}
                          hasConflict={conflicts.some(c => c.ref.id === appt.id)}
                          hasLiveFloor={hasLiveFloor}
                        />
                      </DraggableWrapper>
                    </div>
                  )
                }).filter(Boolean)              })}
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
                        hasConflict={conflicts.some(c => c.ref.id === appt.id)}
                        hasLiveFloor={hasLiveFloor}
                      />
                    </div>
                  )
                })}
              </div>

              {/* Current time indicator (Red Line like Fresha) */}
              {isMounted && timeLineTop > 0 && (
                <div className="absolute left-0 right-0 z-[25] pointer-events-none flex items-center" style={{ top: `${timeLineTop}px`, transform: 'translateY(-50%)' }}>
                  <div className="flex justify-end pr-2 sticky left-0 bg-adu-background z-30" style={{ width: `${TIME_COL_WIDTH}px` }}>
                    <span className="relative text-[11px] font-bold tracking-widest text-[#e11d48] z-40 block">
                      {format(now, "h:mm")}
                    </span>
                  </div>
                  <div className="flex-1 h-[1px] bg-[#e11d48] relative">
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#e11d48]" />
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
          className="fixed z-50 bg-adu-background border border-adu-border shadow-2xl rounded-[16px] py-2 w-56 animate-in zoom-in-95 duration-100 overflow-hidden"
          style={{ left: createPopup.x, top: createPopup.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-4 pb-2 mb-2 border-b border-adu-border/50">
            <span className="text-[13px] font-semibold text-adu-text">
              {format(new Date().setHours(createPopup.hour, createPopup.minute), "h:mma").toLowerCase()}
            </span>
            <button onClick={() => setCreatePopup(null)} className="text-adu-text-muted hover:text-adu-text transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex flex-col px-1">
            <button onClick={handleQuickBook}
              className="w-full text-left px-3 py-2 text-[13px] font-medium text-adu-text hover:bg-adu-surface-hover rounded-[8px] transition-colors flex items-center gap-2.5" > 
              <Plus className="w-4 h-4 text-adu-text-muted" /> Add appointment 
            </button> 
            <button onClick={() => { setGroupBookingOpen(true); setCreatePopup(null); }}
              className="w-full text-left px-3 py-2 text-[13px] font-medium text-adu-text hover:bg-adu-surface-hover rounded-[8px] transition-colors flex items-center gap-2.5 mt-0.5" > 
              <Users className="w-4 h-4 text-adu-text-muted" /> Add group appointment 
            </button> 
            <button onClick={handleQuickBlockTime} 
              className="w-full text-left px-3 py-2 text-[13px] font-medium text-adu-text hover:bg-adu-surface-hover rounded-[8px] transition-colors flex items-center gap-2.5 mt-0.5" > 
              <AlertTriangle className="w-4 h-4 text-adu-text-muted" /> Add blocked time 
            </button> 
            <div className="h-px w-full bg-adu-border/50 my-1.5" />
            <button onClick={() => {}} 
              className="w-full text-left px-3 py-2 text-[13px] font-medium text-adu-text hover:bg-adu-surface-hover rounded-[8px] transition-colors flex items-center gap-2.5" > 
              <Settings className="w-4 h-4 text-adu-text-muted" /> Quick actions settings
            </button>
          </div>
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
            setPrefillServiceIds(undefined);
          } 
        }} 
        onBooked={() => { 
          setBookingOpen(false); 
          fetchData(); 
        }} 
        onCheckoutRequested={openCheckout}
        prefilledStaffId={prefillStaffId}
        prefilledTime={prefillTime}
        prefilledCustomerId={prefillCustomerId}
        prefilledCustomerName={prefillCustomerName}
        prefilledServiceIds={prefillServiceIds}
      />
      
      <BookGroupSheet
        open={groupBookingOpen}
        onOpenChange={setGroupBookingOpen}
        onBooked={() => {
          setGroupBookingOpen(false);
          fetchData();
        }}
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
        onCheckout={openCheckout}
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
        appointments={displayAppointments}
        onSelect={(appt) => { setDetailAppt(appt); setDetailOpen(true); }}
        onCheckout={openCheckout}
        onCustomerClick={(id) => { setQuickPeekCustomerId(id); setQuickPeekOpen(true); }}
      />

      <WaitlistPanelSheet
        open={waitlistPanelOpen}
        onOpenChange={setWaitlistPanelOpen}
        entries={waitlistEntries}
        selectedDate={date}
        onAddClick={() => { setWaitlistPanelOpen(false); setAddWaitlistOpen(true); }}
        onFulfill={async (entry) => {
          await fulfillWaitlistEntryAction(entry.id);
          setPrefillCustomerId(entry.customerId);
          setPrefillCustomerName(entry.customer?.fullName);
          if (entry.staffId) {
            setPrefillStaffId(entry.staffId);
          }
          setBookingOpen(true);
        }}
      />

      {addWaitlistOpen && (
        <AddToWaitlistSheet
          open={addWaitlistOpen}
          onOpenChange={setAddWaitlistOpen}
          initialDate={date}
          staff={staff}
          onSave={async (data) => {
            await addWaitlistEntryAction(data);
            fetchData();
          }}
        />
      )}

      <CustomerQuickPeekSheet
        open={quickPeekOpen}
        onOpenChange={setQuickPeekOpen}
        customerId={quickPeekCustomerId}
        onBook={({ customerId, staffId, date, serviceIds }) => {
          setPrefillCustomerId(customerId)
          // We don't have the customer name here, but the sheet handles ID well
          if (staffId) setPrefillStaffId(staffId)
          if (date) setPrefillTime(date)
          if (serviceIds) setPrefillServiceIds(serviceIds)
          setBookingOpen(true)
        }}
      />
      <TransactionWorkspaceSheet
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        appointment={checkoutAppt}
        onComplete={fetchData}
      />
      
      <QuickCheckoutSheet
        open={quickCheckoutOpen}
        onOpenChange={setQuickCheckoutOpen}
        appointment={checkoutAppt}
        onComplete={fetchData}
        onOpenFullPOS={openFullPOS}
      />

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
