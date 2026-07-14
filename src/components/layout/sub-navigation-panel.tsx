// AdoreU — Sub-Navigation Panel (Reference Dashboard Aesthetics)

"use client"

import { useEffect, useRef } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { gsap } from "gsap"
import { cn } from "@/lib/utils"
import type { NavItemConfig } from "./sidebar"

interface SubNavigationPanelProps {
  item: NavItemConfig | null
  open: boolean
  onClose: () => void
}

export function SubNavigationPanel({ item, open, onClose }: SubNavigationPanelProps) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()

  const subItems = item?.subItems || []

  // Group items by section
  const groupedItems = subItems.reduce((acc, subItem) => {
    const section = subItem.section || item?.label || "General"
    if (!acc[section]) acc[section] = []
    acc[section].push(subItem)
    return acc
  }, {} as Record<string, typeof subItems>)

  const isBaseActive = item?.href ? (pathname === item.href || pathname.startsWith(`${item.href}/`)) : false
  const hasAnyActive = subItems.some(subItem => {
    let isActive = pathname === subItem.href || pathname.startsWith(`${subItem.href}/`)
    if (!isActive && subItem.href.includes('?')) {
      const [, query] = subItem.href.split('?')
      const urlParams = new URLSearchParams(query)
      let isMatch = true
      urlParams.forEach((value, key) => {
        if (searchParams.get(key) !== value) {
          isMatch = false
        }
      })
      if (query && isMatch) isActive = true
    }
    return isActive
  })
  const shouldDefaultFirstItem = !hasAnyActive && isBaseActive

  // Auto-navigate to the first sub-item so the indigo highlight shows immediately
  useEffect(() => {
    if (shouldDefaultFirstItem && subItems.length > 0) {
      router.replace(subItems[0].href)
    }
  }, [shouldDefaultFirstItem, subItems, router])

  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = panelRef.current
    if (!el) return
    if (open) {
      gsap.fromTo(el, { x: -220, opacity: 0 }, { x: 0, opacity: 1, duration: 0.25, ease: "power3.out", overwrite: true })
    } else {
      gsap.to(el, { x: -220, opacity: 0, duration: 0.2, ease: "power2.in", overwrite: true })
    }
  }, [open])

  if (!item?.subItems) return null

  return (
    <div
      ref={panelRef}
      className="h-full shrink-0 border-r border-adu-border bg-adu-background z-40 relative flex"
      style={{ opacity: open ? undefined : 0, pointerEvents: open ? "auto" : "none" }}
    >
      <div className="w-[220px] h-full flex flex-col py-6">
        <nav className="flex-1 overflow-y-auto hide-scrollbar px-3">
          {Object.entries(groupedItems).map(([section, items]) => (
            <div key={section} className="mb-6">
              <h2 className="px-3 mb-2 text-subtitle2 text-adu-text">
                {section}
              </h2>
              <div className="flex flex-col gap-0.5">
                {items.map((subItem) => {
                  // Check active state
                  let isActive = pathname === subItem.href || pathname.startsWith(`${subItem.href}/`)
                  if (!isActive && subItem.href.includes('?')) {
                    const [, query] = subItem.href.split('?')
                    const urlParams = new URLSearchParams(query)
                    
                    let isMatch = true
                    urlParams.forEach((value, key) => {
                      if (searchParams.get(key) !== value) {
                        isMatch = false
                      }
                    })
                    if (query && isMatch) isActive = true
                  }

                  if (shouldDefaultFirstItem && item.subItems && item.subItems[0].id === subItem.id) {
                    isActive = true
                  }

                  return (
                    <button
                      key={subItem.id}
                      onClick={() => router.push(subItem.href)}
                      className={cn(
                        "relative w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-left text-body2 transition-all duration-200 group bg-transparent",
                        isActive
                          ? "bg-adu-surface0 text-adu-text font-medium"
                          : "text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover"
                      )}
                    >
                      <span className="relative z-10">{subItem.label}</span>
                      {subItem.badge !== undefined && subItem.badge > 0 && (
                        <span className="relative z-10 flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-adu-surface0 group-hover:bg-adu-surface-hover transition-colors text-caption1 text-adu-text px-1">
                          {subItem.badge}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Floating toggle button */}
      <button
        onClick={onClose}
        className="absolute -right-[13px] top-6 w-[26px] h-[26px] rounded-full bg-adu-surface border border-adu-border flex items-center justify-center /50 hover: z-50 transition-colors hover:bg-adu-surface-hover" aria-label="Close sub-navigation" > <ChevronLeft className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
