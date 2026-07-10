"use client"

import { ReactNode, useState } from "react"
import { ChevronLeft, MoreHorizontal, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

export interface CatalogDetailTab {
  id: string
  label: string
  content: ReactNode
}

export interface CatalogDetailShellProps {
  title: string
  subtitle?: string
  status?: { label: string; variant: "success" | "warning" | "error" | "default" }
  onBack: () => void
  tabs: CatalogDetailTab[]
  actions?: {
    onEdit?: () => void
    onDuplicate?: () => void
    onArchive?: () => void
    onDelete?: () => void
    customActions?: ReactNode
  }
}

export function CatalogDetailShell({
  title,
  subtitle,
  status,
  onBack,
  tabs,
  actions,
}: CatalogDetailShellProps) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.id)

  const activeContent = tabs.find(t => t.id === activeTab)?.content

  return (
    <div className="flex flex-col h-full bg-adu-background">
      {/* Header */}
      <div className="px-8 py-6 border-b border-white/10 shrink-0 sticky top-0 bg-adu-background z-20">
        <div className="flex items-center gap-4 mb-4">
          <Button onClick={onBack} className="/60 transition-colors"> <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3 flex-1">
            <h1 className="text-2xl font-medium text-white">{title}</h1>
            {status && <StatusBadge status={status.label as any}  />}
          </div>
          <div className="flex items-center gap-3">
            {actions?.onEdit && (
              <Button variant="secondary" onClick={actions.onEdit}>
                Edit
              </Button>
            )}
            
            {(actions?.onDuplicate || actions?.onArchive || actions?.onDelete || actions?.customActions) && (
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <Button variant="ghost" size="icon" className="w-9 h-9"> <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 bg-[#1A1A1A] border-white/10">
                  {actions.customActions}
                  {actions.onDuplicate && (
                    <DropdownMenuItem onClick={actions.onDuplicate} className="text-white hover:bg-white/10">
                      Duplicate
                    </DropdownMenuItem>
                  )}
                  {actions.onArchive && (
                    <DropdownMenuItem onClick={actions.onArchive} className="text-white hover:bg-white/10">
                      Archive
                    </DropdownMenuItem>
                  )}
                  {actions.onDelete && (
                    <>
                      <DropdownMenuSeparator className="bg-white/10" />
                      <DropdownMenuItem onClick={actions.onDelete} className="text-red-400 hover:bg-red-400/10 hover:text-red-300">
                        Delete
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-6 mt-4">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative pb-3 text-body2 font-medium transition-colors outline-none",
                activeTab === tab.id ? "text-white" : "text-white/50 hover:text-white"
              )}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="catalog-detail-tab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-t-full"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </Button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto bg-[#141414]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="p-8 max-w-5xl mx-auto w-full"
          >
            {activeContent}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
