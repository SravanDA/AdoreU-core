"use client"

import { useEffect, useState, useTransition, useRef } from "react"
import { globalSearchAction } from "@/platform/search/actions/search.actions"
import { Search, Loader2, Star, ShieldCheck } from "lucide-react"
import { useRouter } from "next/navigation"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

export function GlobalSearchBar() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<any[]>([])
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const [selectedIndex, setSelectedIndex] = useState(0)
  
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    if (query.length >= 2) {
      setOpen(true)
      startTransition(async () => {
        const res = await globalSearchAction(query)
        if (res.success) {
          setResults(res.data)
          setSelectedIndex(0)
        }
      })
    } else {
      setResults([])
      setOpen(false)
    }
  }, [query])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        inputRef.current?.focus()
      }
      if (e.key === "Escape") {
        setOpen(false)
        inputRef.current?.blur()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  const navigate = (href: string) => {
    setOpen(false)
    setQuery("")
    router.push(href)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open || results.length === 0) return

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setSelectedIndex((prev) => (prev + 1) % results.length)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length)
    } else if (e.key === "Enter") {
      e.preventDefault()
      const selected = results[selectedIndex]
      if (selected) navigate(selected.href)
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-xl hidden md:flex items-center">
      <div className="relative w-full group">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-adu-text-muted group-focus-within:text-adu-text transition-colors" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.length >= 2) setOpen(true)
          }}
          placeholder="Search AdoreU... (⌘K)"
          className="w-full h-10 pl-11 pr-10 rounded-full bg-transparent border border-adu-border outline-none text-sm text-adu-text placeholder:text-adu-text-muted focus:border-adu-border transition-all"
        />
        {isPending && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted animate-spin" />
        )}
      </div>

      {open && (
        <div className="absolute top-[calc(100%+8px)] left-0 w-full bg-adu-background border border-adu-border rounded-[24px] shadow-2xl overflow-hidden z-[100] animate-in fade-in slide-in-from-top-2 duration-200">
          {results.length > 0 ? (
            <div className="max-h-[400px] overflow-y-auto p-2 space-y-1 custom-scrollbar">
              {results.map((r, i) => {
                const isSelected = i === selectedIndex
                return (
                  <button
                    key={`${r.type}-${r.id}`}
                    onClick={() => navigate(r.href)}
                    onMouseEnter={() => setSelectedIndex(i)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-[16px] transition-colors text-left group",
                      isSelected ? "bg-adu-surface-hover" : "hover:bg-adu-surface-hover"
                    )}
                  >
                    {/* Avatar / Icon */}
                    <Avatar className="w-8 h-8 shrink-0">
                      <AvatarFallback className="bg-adu-background text-xs font-medium text-adu-text">
                        {r.title?.charAt(0)?.toUpperCase() || "?"}
                      </AvatarFallback>
                    </Avatar>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-adu-text truncate">
                          {r.title}
                        </span>
                        {r.type === "customer" && r.isVip && (
                          <span className="flex items-center gap-0.5 text-[9px] font-semibold text-adu-rose uppercase tracking-widest px-1 py-0.5 border border-adu-rose/20 bg-adu-rose/5 rounded">
                            <Star className="w-2.5 h-2.5 fill-current" /> VIP
                          </span>
                        )}
                        {r.type === "customer" && r.hasplan && (
                          <span className="flex items-center gap-0.5 text-[9px] font-semibold text-adu-periwinkle uppercase tracking-widest px-1 py-0.5 border border-adu-periwinkle/20 bg-adu-periwinkle/5 rounded">
                            <ShieldCheck className="w-2.5 h-2.5" /> Member
                          </span>
                        )}
                      </div>
                      {r.subtitle && (
                        <span className="text-[11px] text-adu-text-muted mt-0.5 block truncate">
                          {r.subtitle}
                        </span>
                      )}
                    </div>

                    {/* Type badge */}
                    <span className="text-[9px] uppercase tracking-widest text-adu-text-secondary font-medium px-2 py-1 rounded shrink-0">
                      {r.type}
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            !isPending && (
              <div className="p-8 text-center">
                <p className="text-sm text-adu-text-muted">No results found for "{query}"</p>
              </div>
            )
          )}
        </div>
      )}
    </div>
  )
}
