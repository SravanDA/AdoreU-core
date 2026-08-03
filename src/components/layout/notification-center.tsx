// AdoreU — Notification Panel (Fresha 2.0 Redesign)
// Design: Right-side slide-out panel with vertical tabbed categories.
// Tabs: Appointments, Reviews, Tips, Online sales, Actions
// Each tab has icon + label. Active tab has left blue accent.
// Empty state: Friendly illustration with "No notifications yet"

"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useVirtualizer } from "@tanstack/react-virtual"
import {
  CalendarDays,
  Star,
  Coins,
  ShoppingBag,
  Zap,
  X,
  MoreVertical,
  Bell,
} from "lucide-react"

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { listInboxItemsAction, dismissInboxItemAction } from "@/domains/intelligence/actions/inbox.actions"
import { formatDistanceToNow } from "date-fns"
import { cn } from "@/lib/utils"

type NotificationTab = "appointments" | "reviews" | "tips" | "online_sales" | "actions"

const TABS: { id: NotificationTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "appointments", label: "Appointments", icon: CalendarDays },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "tips", label: "Tips", icon: Coins },
  { id: "online_sales", label: "Online sales", icon: ShoppingBag },
  { id: "actions", label: "Actions", icon: Zap },
]

interface NotificationPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NotificationPanel({ open, onOpenChange }: NotificationPanelProps) {
  const [activeTab, setActiveTab] = useState<NotificationTab>("appointments")
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const parentRef = useRef<HTMLDivElement>(null)

  const fetchItems = useCallback(async () => {
    setLoading(true)
    const res = await listInboxItemsAction(undefined, "open")
    if (res.success) {
      setItems(res.data)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (open) {
      fetchItems()
    }
  }, [open, fetchItems])

  // Categorize items by tab
  const categorized = {
    appointments: items.filter((i) => i.type === "appointment" || i.contextPayload?.category === "appointment"),
    reviews: items.filter((i) => i.type === "review" || i.contextPayload?.category === "review"),
    tips: items.filter((i) => i.type === "tip" || i.contextPayload?.category === "tip"),
    online_sales: items.filter((i) => i.type === "online_sale" || i.contextPayload?.category === "online_sale"),
    actions: items.filter((i) => i.type === "action" || i.queue !== "system"),
  }

  const activeItems = categorized[activeTab] || []

  async function dismissItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id))
    await dismissInboxItemAction(id)
  }

  const virtualizer = useVirtualizer({
    count: activeItems.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80,
    overscan: 5,
  })

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="w-full sm:w-[520px] p-0 bg-adu-background text-adu-text flex"
        side="right"
      >
        {/* Left: Vertical Tab Bar */}
        <div className="w-[140px] shrink-0 border-r border-adu-border pt-6">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            const Icon = tab.icon

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative w-full flex flex-col items-center justify-center gap-1.5 py-4 transition-all",
                  isActive
                    ? "text-adu-text"
                    : "text-adu-text-muted hover:text-adu-text-secondary"
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-8 bg-adu-neon text-white border-transparent rounded-r-full" />
                )}
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium tracking-wide">
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>

        {/* Right: Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between px-5 h-14 shrink-0 border-b border-adu-border">
            <h2 className="text-lg font-semibold text-adu-text">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h2>
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button className="w-8 h-8 flex items-center justify-center rounded-[20px] text-adu-text-muted hover: hover:bg-adu-surface-hover transition-all ! ! !" />
                  }
                >
                  <MoreVertical className="w-4 h-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="bg-adu-background border border-adu-border text-adu-text rounded-[16px]  p-1"
                >
                  <DropdownMenuItem className="px-3 py-2 text-sm cursor-pointer rounded-[20px] focus:bg-adu-surface-hover">
                    Mark all as read
                  </DropdownMenuItem>
                  <DropdownMenuItem className="px-3 py-2 text-sm cursor-pointer rounded-[20px] focus:bg-adu-surface-hover">
                    Notification settings
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <button
                onClick={() => onOpenChange(false)}
                className="w-8 h-8 flex items-center justify-center rounded-[20px] text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar" ref={parentRef}>
            {activeItems.length > 0 ? (
              <div
                style={{
                  height: `${virtualizer.getTotalSize()}px`,
                  width: "100%",
                  position: "relative",
                }}
              >
                {virtualizer.getVirtualItems().map((virtualItem) => {
                  const item = activeItems[virtualItem.index]
                  return (
                    <div
                      key={item.id}
                      ref={virtualizer.measureElement}
                      data-index={virtualItem.index}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        transform: `translateY(${virtualItem.start}px)`,
                      }}
                      className="px-5 py-4 border-b border-adu-border hover:bg-adu-surface-hover transition-colors group"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-adu-text truncate">
                            {item.title}
                          </p>
                          {item.contextPayload?.message && (
                            <p className="text-xs text-adu-text-secondary mt-1 line-clamp-2">
                              {item.contextPayload.message}
                            </p>
                          )}
                          <p className="text-[10px] text-adu-text-muted mt-2">
                            {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                          </p>
                        </div>
                        <button
                          onClick={() => dismissItem(item.id)}
                          className="w-7 h-7 flex items-center justify-center rounded-[20px] text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-all opacity-0 group-hover:opacity-100 shrink-0 ml-3"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full py-20">
                <div className="w-16 h-16 rounded-[24px] bg-adu-surface border border-adu-border flex items-center justify-center mb-5">
                  <Bell className="w-7 h-7 text-adu-text-muted" />
                </div>
                <p className="text-base font-semibold text-adu-text mb-1">
                  All quiet on the floor.
                </p>
                <p className="text-sm text-adu-text-muted text-center max-w-[200px]">
                  We'll notify you here when guests arrive, visits update, or approvals require attention.
                </p>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
