"use client"

import { useRef } from "react"
import { formatDistanceToNow } from "date-fns"
import { Clock, Edit, Plus, Trash2, Copy, FileText } from "lucide-react"
import { useVirtualizer } from "@tanstack/react-virtual"

export interface ActivityEvent {
  id: string
  type: string
  timestamp: Date
  performedBy?: string
  description?: string
}

export interface ActivityTimelineProps {
  events: ActivityEvent[]
}

export function ActivityTimeline({ events }: ActivityTimelineProps) {
  const parentRef = useRef<HTMLDivElement>(null)

  const virtualizer = useVirtualizer({
    count: events.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80,
    overscan: 5,
  })

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-adu-text-secondary">
        <Clock className="w-5 h-5 mb-4 opacity-50" />
        <p className="text-body2">No recent activity.</p>
      </div>
    )
  }

  const getEventIcon = (type: string) => {
    if (type.includes("created")) return <Plus className="w-4 h-4 text-adu-success/70" />
    if (type.includes("updated") || type.includes("edited")) return <Edit className="w-4 h-4 text-adu-accent/70" />
    if (type.includes("deleted") || type.includes("archived")) return <Trash2 className="w-4 h-4 text-adu-critical/70" />
    if (type.includes("duplicated")) return <Copy className="w-4 h-4 text-adu-accent/70" />
    return <FileText className="w-4 h-4 text-adu-text-secondary" />
  }

  const getEventLabel = (type: string) => {
    if (type.includes("created")) return "Created"
    if (type.includes("updated")) return "Updated"
    if (type.includes("deleted")) return "Deleted"
    if (type.includes("archived")) return "Archived"
    if (type.includes("restored")) return "Restored"
    if (type.includes("duplicated")) return "Duplicated"
    return "Action performed"
  }

  return (
    <div 
      ref={parentRef} 
      className="max-h-[600px] overflow-y-auto custom-scrollbar pr-4"
    >
      <div 
        className="relative border-l border-adu-border ml-4 py-4"
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: "100%",
        }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => {
          const event = events[virtualItem.index]
          return (
            <div 
              key={event.id} 
              ref={virtualizer.measureElement}
              data-index={virtualItem.index}
              className="absolute top-0 left-0 w-full pl-6 pb-8"
              style={{
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              <div className="absolute -left-[17px] top-1 flex items-center justify-center w-5 h-5 rounded-full bg-adu-surface border border-adu-border">
                {getEventIcon(event.type)}
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-body2 font-medium text-adu-text">
                    {event.performedBy || "System"}
                  </span>
                  <span className="text-body2 text-adu-text-secondary">
                    {getEventLabel(event.type).toLowerCase()} this item
                  </span>
                </div>
                {event.description && (
                  <p className="text-body2 text-adu-text-secondary mt-1">{event.description}</p>
                )}
                <span className="text-caption1 text-adu-text-muted mt-2">
                  {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
