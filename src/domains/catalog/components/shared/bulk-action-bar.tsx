"use client"

import { Archive, Trash2, Copy, X } from "lucide-react"
import { Button } from "@/components/ui/button"


export interface BulkActionBarProps {
  selectedCount: number
  onClearSelection: () => void
  onArchive?: () => void
  onDelete?: () => void
  onDuplicate?: () => void
}

export function BulkActionBar({
  selectedCount,
  onClearSelection,
  onArchive,
  onDelete,
  onDuplicate,
}: BulkActionBarProps) {
  return (
    <>
      {selectedCount > 0 && (
        <div
         
         
         
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center bg-adu-surface border border-adu-border rounded-full px-4 py-3 "
        >
          <div className="flex items-center gap-3 pr-4 border-r border-adu-border">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-adu-zoom text-adu-text text-xs font-medium">
              {selectedCount}
            </span>
            <span className="text-adu-text text-sm font-medium">Selected</span>
            <button
              onClick={onClearSelection}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-adu-surface-hover transition-colors shrink-0" > <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex items-center gap-2 pl-4">
            {onDuplicate && (
              <Button variant="ghost" size="sm" onClick={onDuplicate} className="hover:bg-adu-surface-hover"> <Copy className="w-4 h-4" />
                Duplicate
              </Button>
            )}
            {onArchive && (
              <Button variant="ghost" size="sm" onClick={onArchive} className="hover:bg-adu-surface-hover"> <Archive className="w-4 h-4" />
                Archive
              </Button>
            )}
            {onDelete && (
              <Button variant="ghost" size="sm" onClick={onDelete} className="text-adu-critical/70 hover:text-adu-critical/70 hover:bg-adu-critical/10/10"> <Trash2 className="w-4 h-4" />
                Delete
              </Button>
            )}
          </div>
        </div>
      )}
    </>
  )
}
