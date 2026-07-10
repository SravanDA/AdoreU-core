"use client"

import { Archive, Trash2, Copy, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"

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
    <AnimatePresence>
      {selectedCount > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center bg-[#1A1A1A] border border-white/10 rounded-full px-4 py-3 shadow-2xl"
        >
          <div className="flex items-center gap-3 pr-4 border-r border-white/10">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-adu-zoom text-white text-xs font-medium">
              {selectedCount}
            </span>
            <span className="text-white text-sm font-medium">Selected</span>
            <Button
              onClick={onClearSelection}
              className="/40 transition-colors ml-2" > <X className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-2 pl-4">
            {onDuplicate && (
              <Button variant="ghost" size="sm" onClick={onDuplicate} className="hover:bg-white/10"> <Copy className="w-4 h-4 mr-2" />
                Duplicate
              </Button>
            )}
            {onArchive && (
              <Button variant="ghost" size="sm" onClick={onArchive} className="hover:bg-white/10"> <Archive className="w-4 h-4 mr-2" />
                Archive
              </Button>
            )}
            {onDelete && (
              <Button variant="ghost" size="sm" onClick={onDelete} className="text-red-400 hover:text-red-300 hover:bg-red-400/10"> <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
