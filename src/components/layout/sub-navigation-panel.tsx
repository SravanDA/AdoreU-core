// AdoreU — Sub-Navigation Panel (Reference Dashboard Aesthetics)

"use client"

import { useEffect } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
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

  if (!item?.subItems) return null

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ marginLeft: -220, opacity: 0 }}
          animate={{ marginLeft: 0, opacity: 1 }}
          exit={{ marginLeft: -220, opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
          className="h-full shrink-0 border-r border-white/10 bg-black z-40 relative flex"
        >
          <div className="w-[220px] h-full flex flex-col py-6">
            <nav className="flex-1 overflow-y-auto hide-scrollbar px-3">
              {Object.entries(groupedItems).map(([section, items]) => (
                <div key={section} className="mb-6">
                  <h2 className="px-3 mb-2 text-subtitle2 text-white">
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
                              ? "bg-white/10 text-white font-medium"
                              : "text-white/60 hover:text-white hover:bg-white/[0.05]"
                          )}
                        >
                          <span className="relative z-10">{subItem.label}</span>
                          {subItem.badge !== undefined && subItem.badge > 0 && (
                            <span className="relative z-10 flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-white/10 group-hover:bg-white/20 transition-colors text-caption1 text-white px-1">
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
            className="absolute -right-[13px] top-6 w-[26px] h-[26px] rounded-full bg-[#1A1A1A] border border-white/10 flex items-center justify-center /50 hover: z-50 transition-colors hover:bg-white/[0.1]" aria-label="Close sub-navigation" > <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
