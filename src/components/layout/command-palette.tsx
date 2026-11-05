"use client"

// AdoreU — Global Command Palette
// Fresha-style universal search: find clients, book appointments, navigate anywhere.
// Triggered by "/" key or search icon in top bar.

import { useState, useEffect, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { 
  Search, 
  Calendar, 
  Settings, 
  LogOut, 
  ShoppingBag, 
  Sparkles,
  Users,
  User,
  Tag,
  Clock,
  ArrowRight,
  Scissors,
  Plus,
  UserPlus,
  Banknote,
  ShieldCheck,
  Calculator,
} from "lucide-react"
import { motion } from "framer-motion"
import { luxurySpring, luxuryVariants } from "@/lib/framer-motion"
import { listCustomersAction } from "@/domains/guest/actions/customer.actions"
import { listAppointmentsAction } from "@/domains/scheduling/actions/appointment.actions"
import { cn } from "@/lib/utils"

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onNewAppointment?: () => void
  onQuickSale?: () => void
  onCashDrawerOpen?: () => void
  onRecallSentinelOpen?: () => void
}

interface SearchResult {
  id: string
  type: "client" | "appointment" | "action" | "page"
  title: string
  subtitle?: string
  icon: React.ReactNode
  href?: string
  action?: () => void
}

// Quick actions always shown when search is empty
const QUICK_ACTIONS: SearchResult[] = [
  {
    id: "action-appointment",
    type: "action",
    title: "New Appointment",
    subtitle: "Book a chair service",
    icon: <Calendar className="w-4 h-4" />,
    action: undefined, // wired via props
  },
  {
    id: "action-quicksale",
    type: "action",
    title: "Quick Sale / POS Checkout",
    subtitle: "Checkout session & invoice",
    icon: <ShoppingBag className="w-4 h-4" />,
    action: undefined,
  },
  {
    id: "action-cashdrawer",
    type: "action",
    title: "Cash Drawer & Till Float",
    subtitle: "Record opening float, petty cash & cash drop",
    icon: <Banknote className="w-4 h-4" />,
    action: undefined,
  },
  {
    id: "action-recallsentinel",
    type: "action",
    title: "Client Recall Sentinel",
    subtitle: "Zero-cost 1-click WhatsApp winback",
    icon: <Sparkles className="w-4 h-4" />,
    action: undefined,
  },
]

const NAV_PAGES: SearchResult[] = [
  { id: "nav-calendar", type: "page", title: "Calendar", subtitle: "View schedule & chair matrix", icon: <Calendar className="w-4 h-4" />, href: "/calendar" },
  { id: "nav-customers", type: "page", title: "Guests", subtitle: "Profiles & relationship history", icon: <User className="w-4 h-4" />, href: "/customers" },
  { id: "nav-sales", type: "page", title: "Sales", subtitle: "POS transactions & invoices", icon: <Tag className="w-4 h-4" />, href: "/sales" },
  { id: "nav-close-out", type: "page", title: "End of Day Close (Z-Report)", subtitle: "Cash till balance & daily settlement", icon: <Calculator className="w-4 h-4" />, href: "/workspace/revenue/close" },
  { id: "nav-catalog", type: "page", title: "Catalog", subtitle: "Services & backbar recipes", icon: <Scissors className="w-4 h-4" />, href: "/catalog" },
  { id: "nav-operations", type: "page", title: "Operations", subtitle: "Team roster & inventory control", icon: <Clock className="w-4 h-4" />, href: "/operations" },
  { id: "nav-settings", type: "page", title: "Settings", icon: <Settings className="w-4 h-4" />, href: "/settings" },
]

export function CommandPalette({
  open,
  onOpenChange,
  onNewAppointment,
  onQuickSale,
  onCashDrawerOpen,
  onRecallSentinelOpen,
}: CommandPaletteProps) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [clients, setClients] = useState<SearchResult[]>([])
  const [appointments, setAppointments] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Wire quick action callbacks
  const quickActions = QUICK_ACTIONS.map((a) => {
    if (a.id === "action-appointment") return { ...a, action: onNewAppointment }
    if (a.id === "action-quicksale") return { ...a, action: onQuickSale }
    if (a.id === "action-cashdrawer") return { ...a, action: onCashDrawerOpen }
    if (a.id === "action-recallsentinel") return { ...a, action: onRecallSentinelOpen }
    return a
  })

  // Build results list
  const results: SearchResult[] = query.trim()
    ? [
        ...clients,
        ...appointments,
        ...NAV_PAGES.filter(
          (p) =>
            p.title.toLowerCase().includes(query.toLowerCase()) ||
            p.subtitle?.toLowerCase().includes(query.toLowerCase())
        ),
        ...quickActions.filter((a) =>
          a.title.toLowerCase().includes(query.toLowerCase())
        ),
      ]
    : [...quickActions, ...NAV_PAGES]

  // Focus input on open
  useEffect(() => {
    if (open) {
      setQuery("")
      setSelectedIndex(0)
      setClients([])
      setAppointments([])
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  // Search clients and appointments on query change
  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setClients([])
      setAppointments([])
      return
    }

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setSearching(true)

      let searchTerm = query
      let intent = "search"
      const qLower = query.toLowerCase()
      
      if (qLower.startsWith("checkout ")) {
        searchTerm = query.substring(9)
        intent = "checkout"
      } else if (qLower.startsWith("book ")) {
        searchTerm = query.substring(5)
        intent = "book"
      }

      // Search clients
      const cRes = await listCustomersAction({ search: searchTerm })
      if (cRes.success) {
        const customerData = (cRes.data as any)?.customers || (cRes.data as any) || []
        const arr = Array.isArray(customerData) ? customerData : []
        
        if (intent === "checkout") {
          setClients(
            arr.slice(0, 5).map((c: any) => ({
              id: `action-checkout-${c.id}`,
              type: "action" as const,
              title: `Checkout ${c.fullName || c.name}`,
              subtitle: "Quick POS",
              icon: <ShoppingBag className="w-4 h-4 text-adu-periwinkle" />,
              href: `/calendar?action=checkout&client_id=${c.id}`,
            }))
          )
        } else if (intent === "book") {
          setClients(
            arr.slice(0, 5).map((c: any) => ({
              id: `action-book-${c.id}`,
              type: "action" as const,
              title: `Book appointment for ${c.fullName || c.name}`,
              subtitle: "Quick book",
              icon: <Calendar className="w-4 h-4 text-adu-periwinkle" />,
              href: `/calendar?action=book&client_id=${c.id}`,
            }))
          )
        } else {
          setClients(
            arr.slice(0, 5).map((c: any) => ({
              id: `client-${c.id}`,
              type: "client" as const,
              title: c.fullName || c.name || "Unknown",
              subtitle: c.phone || c.email || "",
              icon: <User className="w-4 h-4" />,
              href: `/customers?client=${c.id}`,
            }))
          )
        }
      }

      // Search today's appointments by client name (only if normal search)
      if (intent === "search") {
      const today = new Date()
      const aRes = await listAppointmentsAction({ date: today })
      if (aRes.success) {
        const apptData = Array.isArray(aRes.data) ? aRes.data : []
        const matched = apptData
          .filter((a: any) => {
            const clientName = a.customer?.fullName || a.customerName || ""
            const staffName = a.primaryStaff?.fullName || ""
            const q = query.toLowerCase()
            return (
              clientName.toLowerCase().includes(q) ||
              staffName.toLowerCase().includes(q)
            )
          })
          .slice(0, 3)

        setAppointments(
          matched.map((a: any) => ({
            id: `appt-${a.id}`,
            type: "appointment" as const,
            title: a.customer?.fullName || "Quick sale",
            subtitle: `${a.primaryStaff?.fullName || "Staff"} · ${a.status}`,
            icon: <Calendar className="w-4 h-4" />,
            href: `/calendar`,
          }))
        )
      }

      } else {
        setAppointments([])
      }

      setSearching(false)
    }, 400) // 400ms debounce — reduces concurrent requests on slow networks

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query])

  // Clamp selected index
  useEffect(() => {
    if (selectedIndex >= results.length) setSelectedIndex(Math.max(0, results.length - 1))
  }, [results.length, selectedIndex])

  const handleSelect = useCallback(
    (result: SearchResult) => {
      onOpenChange(false)
      if (result.action) {
        result.action()
      } else if (result.href) {
        router.push(result.href)
      }
    },
    [onOpenChange, router]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault()
          setSelectedIndex((i) => Math.min(i + 1, results.length - 1))
          break
        case "ArrowUp":
          e.preventDefault()
          setSelectedIndex((i) => Math.max(i - 1, 0))
          break
        case "Enter":
          e.preventDefault()
          if (results[selectedIndex]) handleSelect(results[selectedIndex])
          break
        case "Escape":
          e.preventDefault()
          onOpenChange(false)
          break
      }
    },
    [results, selectedIndex, handleSelect, onOpenChange]
  )

  // Scroll selected item into view
  useEffect(() => {
    if (!listRef.current) return
    const items = listRef.current.querySelectorAll("[data-command-item]")
    items[selectedIndex]?.scrollIntoView({ block: "nearest" })
  }, [selectedIndex])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 animate-in fade-in duration-150"
        onClick={() => onOpenChange(false)}
      />

      {/* Palette */}
      <div className="relative w-full max-w-[560px] mx-4 bg-adu-background border border-adu-border rounded-xl  overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 h-8 border-b border-adu-border">
          <Search className="w-5 h-5 text-adu-text-muted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search guests, visits, or type a command..."
            className="flex-1 bg-transparent text-adu-text text-body1 placeholder:text-adu-text-muted outline-none"
          />
          <kbd className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-adu-surface text-adu-text-muted text-[10px] font-mono">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <motion.div 
          ref={listRef} 
          variants={luxuryVariants.staggerContainer}
          initial="hidden"
          animate="visible"
          className="max-h-[360px] overflow-y-auto custom-scrollbar py-2"
        >
          {searching && (
            <div className="px-4 py-3 text-caption1 text-adu-text-muted">Searching...</div>
          )}

          {!searching && query.trim().length >= 2 && results.length === 0 && (
            <div className="px-4 py-8 text-center">
              <p className="text-body2 text-adu-text-muted">No results for "{query}"</p>
              <p className="text-caption1 text-adu-text-muted mt-1">Try a client name, phone number, or command</p>
            </div>
          )}

          {/* Group: Quick Actions (when no query) */}
          {!query.trim() && (
            <div className="px-3 pt-1 pb-1">
              <p className="px-2 py-1 text-[10px] font-medium uppercase tracking-tight text-adu-text-muted">
                Quick Actions
              </p>
            </div>
          )}

          {results.map((result, index) => {
            // Section headers for grouped results
            const showClientsHeader =
              query.trim() && result.type === "client" && (index === 0 || results[index - 1]?.type !== "client")
            const showApptsHeader =
              query.trim() && result.type === "appointment" && (index === 0 || results[index - 1]?.type !== "appointment")
            const showPagesHeader =
              !query.trim() && result.type === "page" && (index === 0 || results[index - 1]?.type !== "page")

            return (
              <motion.div key={result.id} variants={luxuryVariants.staggerItem}>
                {showClientsHeader && (
                  <div className="px-5 pt-3 pb-1">
                    <p className="text-[10px] font-medium uppercase tracking-tight text-adu-text-muted">Clients</p>
                  </div>
                )}
                {showApptsHeader && (
                  <div className="px-5 pt-3 pb-1">
                    <p className="text-[10px] font-medium uppercase tracking-tight text-adu-text-muted">Today's Appointments</p>
                  </div>
                )}
                {showPagesHeader && (
                  <div className="px-3 pt-3 pb-1">
                    <p className="px-2 py-1 text-[10px] font-medium uppercase tracking-tight text-adu-text-muted">Navigate</p>
                  </div>
                )}

                <button
                  data-command-item
                  onClick={() => handleSelect(result)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={cn(
                    "w-[calc(100%-12px)] mx-1.5 flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-left transition-colors cursor-pointer",
                    index === selectedIndex
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "flex items-center justify-center w-6 h-6 rounded-[6px] shrink-0 transition-colors",
                      index === selectedIndex ? "bg-background text-foreground shadow-xs" : "bg-muted/60 text-muted-foreground"
                    )}
                  >
                    {result.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{result.title}</p>
                    {result.subtitle && (
                      <p className="text-[11px] text-muted-foreground truncate">{result.subtitle}</p>
                    )}
                  </div>
                  {index === selectedIndex && (
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  )}
                </button>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Footer hints */}
        <div className="flex items-center gap-4 px-4 h-9 border-t border-adu-border text-[10px] text-adu-text-muted">
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 rounded bg-adu-surface font-mono">↑↓</kbd> navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 rounded bg-adu-surface font-mono">↵</kbd> select
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 rounded bg-adu-surface font-mono">esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  )
}
