"use client"

import { ReactNode } from "react"
import { Search, Plus, Filter, Download } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export interface CatalogListShellProps {
  children: ReactNode
  title: string
  impact?: string
  description?: string
  searchQuery: string
  onSearchChange: (val: string) => void
  onAdd: () => void
  addLabel: string
  filters?: ReactNode
  actions?: ReactNode
}

export function CatalogListShell({
  title,
  description,
  searchQuery,
  onSearchChange,
  onAdd,
  addLabel,
  filters,
  children,
  actions,
}: CatalogListShellProps) {
  return (
    <div className="flex flex-col h-full bg-adu-background">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-6 border-b border-adu-border shrink-0">
        <div>
          <h1 className="text-base font-medium text-adu-text">{title}</h1>
          {description && <p className="text-body2 text-adu-text-secondary mt-1">{description}</p>}
        </div>
        <div className="flex items-center gap-3">
          {actions}
          <Button variant="default" onClick={onAdd} className="gap-2 rounded-full"> <Plus className="w-4 h-4" />
            {addLabel}
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between px-8 py-4 shrink-0">
        <div className="flex items-center gap-3 flex-1 max-w-md relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-adu-text-muted" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search..."
            className="pl-9 bg-transparent border-adu-border text-adu-text placeholder:text-adu-text-muted w-full rounded-xl"
          />
        </div>
        <div className="flex items-center gap-3">
          {filters && (
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-adu-text-muted" />
              {filters}
            </div>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto px-8 pb-8">
        {children}
      </div>
    </div>
  )
}
