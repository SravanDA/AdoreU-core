// AdoreU — Sidebar
// Design: Lightweight, airy. Text-only nav. Separation through spacing.
// Emotion: Calm, premium, minimal.

"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import { Sun, CalendarDays, Users, BriefcaseBusiness, Settings2, ChevronLeft, ChevronRight } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { id: "today", label: "Today", href: "/today", icon: Sun },
  { id: "schedule", label: "Schedule", href: "/schedule", icon: CalendarDays },
  { id: "relationships", label: "Relationships", href: "/relationships", icon: Users },
  { id: "business", label: "Business", href: "/business", icon: BriefcaseBusiness },
  { id: "workspace", label: "Workspace", href: "/workspace", icon: Settings2 },
] as const

interface SidebarProps {
  user?: {
    fullName: string
    role?: string
    avatarUrl?: string
  }
  workspace?: {
    name: string
    branch?: string
  }
  onSignOut?: () => void
}

export function Sidebar({ user, workspace, onSignOut }: SidebarProps) {
  const pathname = usePathname()
  
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    const stored = localStorage.getItem("adoreu:sidebar:collapsed")
    if (stored === "true") setIsCollapsed(true)
  }, [])

  function toggleCollapse() {
    setIsCollapsed(prev => {
      const next = !prev
      localStorage.setItem("adoreu:sidebar:collapsed", String(next))
      return next
    })
  }

  const initials =
    user?.fullName
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "AU"

  // Prevent hydration mismatch layout shifts
  const sidebarWidth = !isMounted ? "w-[240px]" : isCollapsed ? "w-[72px]" : "w-[240px]"
  const transitionClass = isCollapsed ? "duration-180 ease-in-out" : "duration-[240ms] ease-out"

  return (
    <aside 
      className={cn(
        "flex flex-col h-screen shrink-0 pb-0 border-r border-white/[0.08] bg-adu-background transition-[width] overflow-visible group relative z-50",
        sidebarWidth,
        transitionClass
      )}
    >
      {/* Top Section: Logo & Toggle */}
      <div className="flex justify-center mt-6 mb-12 relative w-full">
        <Link href={user?.role?.toLowerCase() === "owner" ? "/owner/today" : "/today"} className="block group">
          <Image 
            src="/logo-aU.png" 
            alt="AdoreU Logo" 
            width={isMounted && isCollapsed ? 32 : 54} 
            height={isMounted && isCollapsed ? 32 : 54} 
            className="opacity-90 group-hover:opacity-100 transition-all mix-blend-screen rounded-none"
            priority
          />
        </Link>
      </div>

      {isMounted && (
        <button 
          onClick={toggleCollapse} 
          className="absolute -right-3 top-10 w-6 h-6 flex items-center justify-center bg-adu-background border border-white/[0.08] text-white/40 hover:text-white transition-colors rounded-full z-50 hover:bg-white/[0.04] shadow-md"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      )}

      {/* Navigation — strict blocks */}
      <nav className="flex-1 px-3 flex flex-col gap-1.5">
        <TooltipProvider>
          {NAV_ITEMS.map((item) => {
            const targetHref =
              item.id === "today" && user?.role?.toLowerCase() === "owner"
                ? "/owner/today"
                : item.href

            const isActive =
              pathname === targetHref ||
              pathname === item.href ||
              pathname.startsWith(`${targetHref}/`)

            const Icon = item.icon

            const navItem = (
              <Link
                key={item.id}
                href={targetHref}
                className={cn(
                  "flex items-center rounded-none transition-all duration-200 relative group/nav",
                  (isMounted && isCollapsed) ? "justify-center h-12 w-12 mx-auto" : "px-6 py-4 w-full",
                  isActive
                    ? "text-white"
                    : "text-adu-text-secondary hover:text-white"
                )}
              >
                {/* Active Pill Background */}
                {isActive && (
                  <div className="absolute inset-0 bg-white/[0.04] border border-white/[0.08] shadow-[0_0_15px_rgba(255,255,255,0.03)] pointer-events-none rounded-none" />
                )}
                
                {isMounted && isCollapsed && (
                  <Icon className={cn("shrink-0 relative z-10 transition-colors w-5 h-5", isActive ? "text-white" : "text-adu-text-secondary group-hover/nav:text-white")} strokeWidth={isActive ? 2 : 1.5} />
                )}
                
                {(!isMounted || !isCollapsed) && (
                  <span className={cn(
                    "text-[11px] uppercase tracking-widest font-bold relative z-10 whitespace-nowrap overflow-hidden transition-all",
                    transitionClass
                  )}>
                    {item.label}
                  </span>
                )}
              </Link>
            )

            if (isMounted && isCollapsed) {
              return (
                <Tooltip key={item.id}>
                  <TooltipTrigger>
                    {navItem}
                  </TooltipTrigger>
                  <TooltipContent side="right" sideOffset={16} className="bg-white text-black font-bold uppercase tracking-widest text-[10px] py-2 px-3 border-none shadow-xl rounded-none">
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              )
            }

            return navItem
          })}
        </TooltipProvider>
      </nav>

      {/* Bottom: workspace + user */}
      <div className="mt-auto">
        {isMounted && isCollapsed ? (
           <TooltipProvider>
             <Tooltip>
               <TooltipTrigger>
                  <button onClick={onSignOut} className="w-full h-[60px] flex items-center justify-center rounded-none hover:bg-white/[0.03] transition-colors relative border-t border-white/[0.08]">
                    <Avatar className="w-8 h-8 shrink-0">
                      <AvatarImage src={user?.avatarUrl} alt={user?.fullName} />
                      <AvatarFallback className="bg-adu-surface text-[11px] font-medium text-adu-text-secondary">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="absolute bottom-[14px] right-[14px] w-2 h-2 bg-adu-positive rounded-full border-[2px] border-adu-background" />
                  </button>
               </TooltipTrigger>
               <TooltipContent side="right" sideOffset={16} className="p-4 bg-white text-black rounded-none shadow-2xl border-none w-48">
                 <p className="text-[13px] font-bold truncate">{user?.fullName || "User"}</p>
                 <p className="text-[10px] text-black/60 uppercase tracking-widest mb-3 truncate">{user?.role || "Owner"}</p>
                 <div className="pt-3 border-t border-black/10 text-[11px] font-bold uppercase tracking-wider text-black/80 hover:text-black cursor-pointer transition-colors">
                   Sign Out →
                 </div>
               </TooltipContent>
             </Tooltip>
           </TooltipProvider>
        ) : (
          <div className="flex flex-col">
            {workspace && (
              <div className="mb-4 px-6">
                <p className="text-[10px] text-adu-text-secondary tracking-widest uppercase font-bold truncate">
                  {workspace.branch || workspace.name}
                </p>
              </div>
            )}
            <button
              onClick={onSignOut}
              className="flex items-center gap-3 px-6 h-[60px] w-full rounded-none hover:bg-white/[0.03] transition-colors border-t border-white/[0.08]"
            >
              <div className="relative">
                <Avatar className="w-8 h-8 shrink-0">
                  <AvatarImage src={user?.avatarUrl} alt={user?.fullName} />
                  <AvatarFallback className="bg-adu-surface text-[11px] font-medium text-adu-text-secondary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-adu-positive rounded-full border-[2px] border-adu-background" />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-[13px] font-medium truncate text-white transition-all">
                  {user?.fullName || "User"}
                </p>
                <p className="text-[10px] text-adu-text-muted uppercase tracking-widest truncate transition-all">
                  {user?.role || "Owner"}
                </p>
              </div>
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
