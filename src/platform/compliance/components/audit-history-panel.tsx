"use client"

import { useEffect, useState } from "react"
import { getEntityAuditLogsAction } from "../actions/audit.actions"
import { formatDistanceToNow, format } from "date-fns"
import { History, User as UserIcon, Loader2, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface AuditHistoryPanelProps {
  entityId: string
  entityType: string
}

export function AuditHistoryPanel({ entityId, entityType }: AuditHistoryPanelProps) {
  const [logs, setLogs] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    const fetchLogs = async () => {
      setIsLoading(true)
      const res = await getEntityAuditLogsAction(entityId, entityType)
      if (mounted) {
        if (res.success) {
          setLogs(res.data)
        } else {
          setError(res.error || "Failed to load history")
        }
        setIsLoading(false)
      }
    }
    fetchLogs()
    return () => { mounted = false }
  }, [entityId, entityType])

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-adu-text-secondary">
        <Loader2 className="w-5 h-5 animate-spin mb-3" />
        <p className="text-sm">Loading version history...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-adu-error">
        <AlertCircle className="w-5 h-5 mb-3" />
        <p className="text-sm">{error}</p>
      </div>
    )
  }

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-adu-text-muted text-center px-4">
        <History className="w-8 h-8 mb-3 opacity-20" />
        <p className="text-sm font-medium mb-1">No history yet</p>
        <p className="text-xs">Changes to this record will appear here.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col w-full">
      <div className="px-4 py-3 border-b border-adu-border/50 bg-adu-surface sticky top-0 z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-adu-text-secondary" />
          <span className="text-sm font-semibold">Version History</span>
        </div>
        <span className="text-[10px] uppercase tracking-wider text-adu-text-muted font-medium bg-adu-surface0 px-2 py-0.5 rounded-full">
          Immutable
        </span>
      </div>
      
      <div className="p-4 flex flex-col gap-5 relative">
        {/* Timeline line */}
        <div className="absolute left-[27px] top-4 bottom-4 w-px bg-adu-border/50" />
        
        {logs.map((log, index) => (
          <div key={log.id} className="flex gap-4 relative z-10">
            {/* Timeline dot */}
            <div className="w-7 h-7 shrink-0 rounded-full bg-adu-surface0 border border-adu-border flex items-center justify-center mt-0.5">
              <UserIcon className="w-3.5 h-3.5 text-adu-text-secondary" />
            </div>
            
            <div className="flex flex-col gap-1 w-full min-w-0">
              <div className="flex items-baseline justify-between gap-2 w-full">
                <span className="text-sm font-medium truncate">
                  {log.fieldName || log.action}
                </span>
                <span className="text-xs text-adu-text-muted shrink-0 whitespace-nowrap" title={format(new Date(log.performedAt), "PPpp")}>
                  {formatDistanceToNow(new Date(log.performedAt), { addSuffix: true })}
                </span>
              </div>
              
              <div className="text-xs text-adu-text-secondary flex items-center gap-1.5">
                <span className="font-medium text-adu-text/80">{log.performedBy === "system" ? "System" : "Staff"}</span>
              </div>
              
              {/* Optional details */}
              {log.newValue && (
                <div className="mt-2 text-[11px] font-mono text-adu-text-secondary bg-adu-surface0/50 p-2 rounded-lg border border-adu-border/30 overflow-x-auto max-w-full">
                  {typeof log.newValue === 'string' && log.newValue.startsWith('{') 
                    ? JSON.stringify(JSON.parse(log.newValue), null, 2).substring(0, 150) + (log.newValue.length > 150 ? '...' : '')
                    : log.newValue}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
