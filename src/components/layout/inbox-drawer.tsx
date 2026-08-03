"use client"

import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import { useVirtualizer } from "@tanstack/react-virtual"
import { Bell, Check, X, ArrowRight, Sparkles, CalendarClock, MessageSquare, UserCheck } from "lucide-react"
import { gsap } from "gsap"
import { luxuryEase, luxuryDuration } from "@/lib/motion"
import { InlinePreparation } from "@/components/ui/hospitality-loading"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { listInboxItemsAction, dismissInboxItemAction } from "@/domains/intelligence/actions/inbox.actions"
import { formatDistanceToNow } from "date-fns"

type Segment = "signals" | "actions" | "system"

export function InboxDrawer({ icon }: { icon?: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [segment, setSegment] = useState<Segment>("actions")
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const fetchItems = useCallback(async () => {
    setLoading(true)
    const res = await listInboxItemsAction(undefined, "open")
    if (res.success) {
      setItems(res.data)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchItems()
    const interval = setInterval(fetchItems, 60000)
    return () => clearInterval(interval)
  }, [fetchItems])

  const actions = items.filter(i => i.type !== "signal" && i.queue !== "system")
  const signals = items.filter(i => i.type === "signal")
  const system = items.filter(i => i.queue === "system")

  const unreadCount = actions.length + signals.length + system.length

  async function dismissAction(id: string) {
    // Optimistic update
    setItems(items.filter(i => i.id !== id))
    await dismissInboxItemAction(id)
  }

  const parentRef = useRef<HTMLDivElement>(null)
  const currentItems = segment === "actions" ? actions : segment === "signals" ? signals : system

  const virtualizer = useVirtualizer({
    count: currentItems.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 120,
    overscan: 5,
  })

  return (
    <Sheet open={open} onOpenChange={(o) => {
      setOpen(o)
      if (o) fetchItems()
    }}>
      <SheetTrigger render={
        <button
          className="relative w-10 h-10 flex items-center justify-center rounded-[20px] text-adu-text adu-glass adu-interactive"
          onMouseEnter={(e) => gsap.to(e.currentTarget, { scale: 0.98, duration: luxuryDuration.snappy, ease: luxuryEase.snappy, overwrite: true })}
          onMouseLeave={(e) => gsap.to(e.currentTarget, { scale: 1, duration: luxuryDuration.snappy, ease: luxuryEase.snappy, overwrite: true })}
          onMouseDown={(e) => gsap.to(e.currentTarget, { scale: 0.95, duration: 0.1, ease: "power2.out", overwrite: true })}
          onMouseUp={(e) => gsap.to(e.currentTarget, { scale: 0.98, duration: luxuryDuration.snappy, ease: luxuryEase.snappy, overwrite: true })}
        />
      }>
          {icon || <Bell className="w-[18px] h-[18px]" strokeWidth={2.5} />}
          {unreadCount > 0 && (
            <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-adu-rose rounded-full" />
          )}
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[540px] p-0 bg-adu-surface text-adu-text">
        <SheetHeader className="px-6 py-6 border-b border-adu-border">
          <SheetTitle className="text-subheading font-medium text-left">Inbox</SheetTitle>
          <div className="flex items-center gap-6 mt-4">
            {(["actions", "signals", "system"] as Segment[]).map(s => {
              const count = s === "actions" ? actions.length : s === "signals" ? signals.length : system.length
              return (
                <button
                  key={s}
                  onClick={() => setSegment(s)}
                  className={`text-micro pb-2 relative transition-colors ${segment === s ? "text-adu-text" : "text-adu-text-muted hover:text-adu-text"}`}
                >
                  {s === "actions" ? `Actions (${count})` : s === "signals" ? `Signals (${count})` : `System (${count})`}
                  {segment === s && (
                    <div
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-adu-neon text-white border-transparent"
                    />
                  )}
                </button>
              )
            })}
          </div>
        </SheetHeader>

        {/* AI Digest Summary */}
        {unreadCount > 0 && (
          <div
            className="mx-4 mt-4 mb-2 bg-adu-periwinkle/[0.06] border border-adu-periwinkle/[0.12] p-4"
          >
            <div className="flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-adu-periwinkle shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-adu-periwinkle mb-1">Quick catch-up</p>
                <p className="text-caption text-adu-text leading-relaxed">
                  {(() => {
                    const parts: string[] = []
                    if (actions.length > 0) parts.push(`${actions.length} action${actions.length > 1 ? "s" : ""} need${actions.length === 1 ? "s" : ""} your attention`)
                    if (signals.length > 0) parts.push(`${signals.length} signal${signals.length > 1 ? "s" : ""} detected`)
                    if (system.length > 0) parts.push(`${system.length} system update${system.length > 1 ? "s" : ""}`)
                    return parts.join(" · ") || "You're all caught up"
                  })()}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="p-4 overflow-y-auto h-[calc(100vh-200px)] custom-scrollbar" aria-live="polite" ref={parentRef}>
          {currentItems.length > 0 ? (
            <div
              style={{
                height: `${virtualizer.getTotalSize()}px`,
                width: "100%",
                position: "relative",
              }}
            >
              {virtualizer.getVirtualItems().map((virtualItem) => {
                const item = currentItems[virtualItem.index]

                if (segment === "actions") {
                  const action = item
                  const priority = action.contextPayload?.priority || "normal"
                  const accentColor = priority === "high" ? "border-l-adu-rose" : priority === "medium" ? "border-l-adu-warning" : "border-l-white/[0.08]"
                  return (
                    <div
                      key={action.id}
                      ref={virtualizer.measureElement}
                      data-index={virtualItem.index}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        transform: `translateY(${virtualItem.start}px)`,
                      }}
                      className={`bg-adu-surface border border-adu-border border-l-2 ${accentColor} p-4`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <h4 className="text-caption font-semibold">{action.title}</h4>
                          {priority === "high" && (
                            <span className="text-[8px] font-semibold text-adu-rose bg-adu-rose/10 px-1.5 py-0.5 uppercase tracking-widest">Urgent</span>
                          )}
                        </div>
                        <span className="text-micro text-adu-text-muted shrink-0 ml-2">{formatDistanceToNow(new Date(action.createdAt), { addSuffix: true })}</span>
                      </div>
                      {action.contextPayload?.message && (
                        <p className="text-body text-adu-text-secondary mb-4">{action.contextPayload.message}</p>
                      )}
                      <div className="flex items-center gap-2">
                        <button className="flex-1 bg-adu-neon text-white border-transparent text-micro py-2 font-semibold hover:opacity-90 transition-colors"> {action.contextPayload?.actionLabel || "Resolve"} </button> {action.contextPayload?.secondaryAction && ( <button className="flex-1 bg-adu-surface-hover text-micro py-2 font-semibold hover:opacity-90 transition-colors"> {action.contextPayload.secondaryAction} </button> )} <button onClick={() => dismissAction(action.id)} className="w-8 h-8 rounded-full flex items-center justify-center border border-adu-border hover:opacity-90 transition-colors" > <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )
                }

                if (segment === "signals") {
                  const signal = item
                  return (
                    <div 
                      key={signal.id} 
                      ref={virtualizer.measureElement}
                      data-index={virtualItem.index}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        transform: `translateY(${virtualItem.start}px)`,
                      }}
                      className="p-4 border-b border-adu-border group"
                    >
                      <div className="flex items-start justify-between mb-1">
                        <h4 className="text-caption font-medium">{signal.title}</h4>
                        <span className="text-micro text-adu-text-muted shrink-0 ml-2">{formatDistanceToNow(new Date(signal.createdAt), { addSuffix: true })}</span>
                      </div>
                      {signal.contextPayload?.message && (
                        <p className="text-body text-adu-text-secondary mb-3">{signal.contextPayload.message}</p>
                      )}
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {signal.contextPayload?.customerId && (
                          <button className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-widest text-adu-sky transition-colors px-2 py-1 bg-adu-sky/[0.06]"> <UserCheck className="w-3 h-3" />
                            View Profile
                          </button>
                        )}
                        {signal.contextPayload?.appointmentId && (
                          <button className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-widest text-adu-lavender transition-colors px-2 py-1 bg-adu-lavender/[0.06]"> <CalendarClock className="w-3 h-3" />
                            Reschedule
                          </button>
                        )}
                        {signal.contextPayload?.replyable && (
                          <button className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-widest text-adu-mint transition-colors px-2 py-1 bg-adu-mint/[0.06]"> <MessageSquare className="w-3 h-3" />
                            Message
                          </button>
                        )}
                        <button 
                          onClick={() => dismissAction(signal.id)}
                          className="ml-auto w-7 h-7 flex items-center justify-center border border-adu-border hover:bg-adu-surface-hover transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )
                }

                if (segment === "system") {
                  const sys = item
                  return (
                    <div 
                      key={sys.id} 
                      ref={virtualizer.measureElement}
                      data-index={virtualItem.index}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        transform: `translateY(${virtualItem.start}px)`,
                      }}
                      className="p-4 border-b border-adu-border relative group"
                    >
                      <div className="flex items-start justify-between mb-1">
                        <h4 className="text-caption font-medium text-adu-text-secondary">{sys.title}</h4>
                        <span className="text-micro text-adu-text-muted">{formatDistanceToNow(new Date(sys.createdAt), { addSuffix: true })}</span>
                      </div>
                      {sys.contextPayload?.message && (
                        <p className="text-body text-adu-text-secondary">{sys.contextPayload.message}</p>
                      )}
                      <button 
                        onClick={() => dismissAction(sys.id)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 rounded-full flex items-center justify-center border border-adu-border hover:bg-adu-surface-hover"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )
                }

                return null
              })}
            </div>
          ) : (
            <div className="text-center text-body text-adu-text-muted pt-12">
              {loading ? <InlinePreparation message="Checking inbox..." className="justify-center" /> : "No items"}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

