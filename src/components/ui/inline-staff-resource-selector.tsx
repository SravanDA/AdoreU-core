"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronDown, Search, User, Armchair } from "lucide-react"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

// ─── Staff Selector ─────────────────────────────────────────

interface StaffOption {
  id: string
  fullName: string
  avatarUrl?: string | null
}

interface InlineStaffSelectorProps {
  staffMembers: StaffOption[]
  selectedStaffId: string | null
  onSelect: (staffId: string, staffName: string) => void
  required?: boolean
  compact?: boolean
}

export function InlineStaffSelector({
  staffMembers,
  selectedStaffId,
  onSelect,
  required = false,
  compact = false,
}: InlineStaffSelectorProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const selected = staffMembers.find((s) => s.id === selectedStaffId)
  const isEmpty = !selected && required

  const filtered = staffMembers.filter((s) =>
    s.fullName.toLowerCase().includes(search.toLowerCase())
  )

  // Focus search when opened
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  return (
    <Popover open={open} onOpenChange={(val) => {
      setOpen(val)
      if (!val) setSearch("")
    }}>
      <PopoverTrigger render={
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); }}
          className={cn(
            "flex items-center gap-1.5 rounded-full border transition-all text-left max-w-full",
            compact ? "h-6 px-1.5 text-[11px]" : "h-7 px-2 text-[12px]",
            isEmpty
              ? "border-adu-warning/40 bg-adu-warning/8 text-adu-warning/70 hover:bg-adu-warning/15"
              : "border-adu-border bg-adu-surface hover:bg-adu-surface-hover text-adu-text",
            open && "ring-1 ring-white/20 border-white/20"
          )}
        >
          {selected ? (
            <>
              <Avatar className={cn(compact ? "w-4 h-4" : "w-5 h-5")}>
                <AvatarImage src={selected.avatarUrl || undefined} />
                <AvatarFallback className="bg-adu-surface0 text-[8px] text-adu-text-secondary">
                  {selected.fullName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <span className="truncate max-w-[100px] font-medium">
                {selected.fullName.split(" ")[0]}
              </span>
            </>
          ) : (
            <>
              <User className={cn(compact ? "w-3 h-3" : "w-3.5 h-3.5", "shrink-0")} />
              <span className="font-medium whitespace-nowrap">Select staff</span>
            </>
          )}
          <ChevronDown className={cn(compact ? "w-2.5 h-2.5" : "w-3 h-3", "shrink-0 opacity-50")} />
        </button>
      } />

      <PopoverContent align="start" className="w-[220px] p-0 overflow-hidden bg-adu-surface border-adu-border/60" onClick={(e) => e.stopPropagation()}>
        {staffMembers.length > 4 && (
          <div className="px-2.5 pt-2.5 pb-1.5">
            <div className="flex items-center gap-2 h-10 px-2.5 rounded-md bg-adu-background border border-adu-border">
              <Search className="w-3.5 h-3.5 text-adu-text-muted shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="flex-1 bg-transparent outline-none text-[12px] text-adu-text placeholder:text-adu-text/30"
              />
            </div>
          </div>
        )}

        <div className="max-h-[200px] overflow-y-auto py-1 px-1 hide-scrollbar">
          {filtered.map((staff) => (
            <button
              key={staff.id}
              type="button"
              onClick={() => {
                onSelect(staff.id, staff.fullName)
                setOpen(false)
                setSearch("")
              }}
              className={cn(
                "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left transition-colors",
                staff.id === selectedStaffId
                  ? "bg-white/10 text-white"
                  : "text-adu-text hover:bg-adu-surface-hover"
              )}
            >
              <Avatar className="w-6 h-6">
                <AvatarImage src={staff.avatarUrl || undefined} />
                <AvatarFallback className="bg-adu-surface0 text-[9px] text-adu-text-secondary">
                  {staff.fullName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <span className="text-[12px] font-medium truncate">{staff.fullName}</span>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="text-[11px] text-adu-text-muted text-center py-4">No staff found</p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

// ─── Resource Selector ──────────────────────────────────────

interface ResourceOption {
  id: string
  name: string
}

interface InlineResourceSelectorProps {
  resources: ResourceOption[]
  selectedResourceId: string | null
  onSelect: (resourceId: string | null) => void
  required?: boolean
  compact?: boolean
}

export function InlineResourceSelector({
  resources,
  selectedResourceId,
  onSelect,
  required = false,
  compact = false,
}: InlineResourceSelectorProps) {
  const [open, setOpen] = useState(false)

  const selected = resources.find((r) => r.id === selectedResourceId)
  const isEmpty = !selected && required

  if (resources.length === 0) return null

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); }}
          className={cn(
            "flex items-center gap-1.5 rounded-full border transition-all text-left",
            compact ? "h-6 px-1.5 text-[11px]" : "h-7 px-2 text-[12px]",
            isEmpty
              ? "border-adu-warning/40 bg-adu-warning/8 text-adu-warning/70 hover:bg-adu-warning/15"
              : "border-adu-border bg-adu-surface hover:bg-adu-surface-hover text-adu-text",
            open && "ring-1 ring-white/20 border-white/20"
          )}
        >
          <Armchair className={cn(compact ? "w-3 h-3" : "w-3.5 h-3.5", "shrink-0 opacity-60")} />
          <span className="truncate max-w-[100px] font-medium">
            {selected ? selected.name : "Room"}
          </span>
          <ChevronDown className={cn(compact ? "w-2.5 h-2.5" : "w-3 h-3", "shrink-0 opacity-50")} />
        </button>
      } />

      <PopoverContent align="start" className="w-[200px] p-0 overflow-hidden bg-adu-surface border-adu-border/60" onClick={(e) => e.stopPropagation()}>
        <div className="max-h-[180px] overflow-y-auto py-1 px-1 hide-scrollbar">
          {!required && (
            <button
              type="button"
              onClick={() => { onSelect(null); setOpen(false) }}
              className={cn(
                "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left transition-colors text-[12px] font-medium",
                !selectedResourceId
                  ? "bg-white/10 text-white"
                  : "text-adu-text-secondary hover:bg-adu-surface-hover"
              )}
            >
              None
            </button>
          )}
          {resources.map((res) => (
            <button
              key={res.id}
              type="button"
              onClick={() => { onSelect(res.id); setOpen(false) }}
              className={cn(
                "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left transition-colors text-[12px] font-medium",
                res.id === selectedResourceId
                  ? "bg-white/10 text-white"
                  : "text-adu-text hover:bg-adu-surface-hover"
              )}
            >
              <Armchair className="w-4 h-4 shrink-0 opacity-60" />
              {res.name}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
