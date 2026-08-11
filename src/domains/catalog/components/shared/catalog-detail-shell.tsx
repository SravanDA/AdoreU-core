"use client"

import { ReactNode, useState } from "react"
import { ChevronLeft, MoreHorizontal, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { StatusBadge } from "@/components/ui/status-badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"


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
      <div className="px-8 py-6 border-b border-adu-border shrink-0 sticky top-0 bg-adu-background z-20">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" onClick={onBack} className="w-10 h-10 p-0 rounded-full hover:bg-adu-surface-hover transition-colors"> 
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3 flex-1">
            <h1 className="text-lg tracking-tight font-medium text-adu-text">{title}</h1>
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
                <DropdownMenuTrigger className="inline-flex shrink-0 items-center justify-center rounded-full w-10 h-10 hover:bg-adu-surface-hover text-adu-text-secondary">
                  <MoreHorizontal className="w-4 h-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 bg-adu-surface border-adu-border">
                  {actions.customActions}
                  {actions.onDuplicate && (
                    <DropdownMenuItem onClick={actions.onDuplicate} className="text-adu-text hover:bg-adu-surface-hover">
                      Duplicate
                    </DropdownMenuItem>
                  )}
                  {actions.onArchive && (
                    <DropdownMenuItem onClick={actions.onArchive} className="text-adu-text hover:bg-adu-surface-hover">
                      Archive
                    </DropdownMenuItem>
                  )}
                  {actions.onDelete && (
                    <>
                      <DropdownMenuSeparator className="bg-adu-surface0" />
                      <DropdownMenuItem onClick={actions.onDelete} className="text-adu-critical/70 hover:bg-adu-critical/10/10 hover:text-adu-critical/70">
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
              variant="ghost"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative pb-3 text-body2 font-medium transition-colors outline-none hover:bg-transparent px-2 h-auto rounded-none",
                activeTab === tab.id ? "text-adu-text" : "text-adu-text-secondary hover:text-adu-text"
              )}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="catalog-detail-tab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-adu-text rounded-t-full"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
            </Button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto bg-adu-background">
        <>
          <div
            key={activeTab}
           
           
           
           
            className="p-8 max-w-5xl mx-auto w-full"
          >
            {activeContent}
          </div>
        </>
      </div>
    </div>
  )
}
