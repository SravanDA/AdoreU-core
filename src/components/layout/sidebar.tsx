// AdoreU — Sidebar (Fresha 2.0 Redesign)
// Design: Icon-only vertical sidebar (~64px). Fresha-level UX intelligence.
// Always narrow. Tooltips on hover. Left accent bar for active state.
// Sub-navigation panels triggered by clicking icons with children.

"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { useState, useEffect, useRef } from "react"
import { gsap } from "gsap"
import { motion } from "framer-motion"
import {
  Home,
  Calendar,
  Smile,
  Tag,
  BookOpen,
  LineChart,
  Sparkles,
  Megaphone,
  LayoutGrid,
  Settings,
  HelpCircle,
  LogOut,
  BrainCircuit,
} from "lucide-react"

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { useWorkspace } from "@/lib/workspace-context"

export interface SubNavItem {
  id: string
  label: string
  href: string
  badge?: number
  section?: string
}

export interface NavItemConfig {
  id: string
  label: string
  href: string
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  showFor: string[]
  subItems?: SubNavItem[]
}

export interface NavSection {
  title: string
  items: NavItemConfig[]
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "RUN",
    items: [
      {
        id: "today",
        label: "Today",
        href: "/today",
        icon: Home,
        showFor: ["owner_experience", "manager_experience", "reception_experience", "professional_experience"],
      },
      {
        id: "calendar",
        label: "Calendar",
        href: "/calendar",
        icon: Calendar,
        showFor: ["owner_experience", "manager_experience", "reception_experience", "professional_experience"],
      },
      {
        id: "customers",
        label: "Guests",
        href: "/customers?tab=list",
        icon: Smile,
        showFor: ["owner_experience", "manager_experience", "reception_experience", "professional_experience"],
        subItems: [
          { id: "list", label: "Guest Roster", href: "/customers?tab=list", section: "Guests" },
          { id: "galaxy", label: "Relationship Map", href: "/customers?tab=galaxy", section: "Guests" },
          { id: "reviews", label: "Reviews", href: "/customers?tab=reviews", section: "Guests" },
          { id: "forms", label: "Forms", href: "/customers?tab=forms", section: "Guests" },
        ],
      },
      {
        id: "sales",
        label: "Sales",
        href: "/sales",
        icon: Tag,
        showFor: ["owner_experience", "manager_experience", "reception_experience"],
        subItems: [
          { id: "recent-transactions", label: "Recent Transactions", href: "/sales?tab=recent-transactions", section: "Sales" },
          { id: "appointment-checkout", label: "Ready to Pay", href: "/sales?tab=appointment-checkout", section: "Sales" },
          { id: "collect-payment", label: "Outstanding", href: "/sales?tab=collect-payment", section: "Sales" },
          { id: "new-sale", label: "Retail Sale", href: "/sales?tab=new-sale", section: "Actions" },
          { id: "refund", label: "Refund", href: "/sales?tab=refund", section: "Actions" },
          { id: "draft-bills", label: "Draft Bills", href: "/sales?tab=draft-bills", section: "Records" },
          { id: "receipts", label: "Receipts", href: "/sales?tab=receipts", section: "Records" },
        ],
      }
    ]
  },
  {
    title: "MANAGE",
    items: [
      {
        id: "catalog",
        label: "Catalog",
        href: "/catalog",
        icon: BookOpen,
        showFor: ["owner_experience", "manager_experience"],
        subItems: [
          { id: "services", label: "Service menu", href: "/catalog?tab=services", section: "Catalog" },
          { id: "memberships", label: "Memberships", href: "/catalog?tab=memberships", section: "Catalog" },
          { id: "products", label: "Products", href: "/catalog?tab=products", section: "Catalog" },
          { id: "packages", label: "Packages", href: "/catalog?tab=packages", section: "Catalog" },
          { id: "gift-cards", label: "Gift Cards", href: "/catalog?tab=gift-cards", section: "Catalog" },
        ],
      },
      {
        id: "operations",
        label: "Operations",
        href: "/operations",
        icon: LayoutGrid,
        showFor: ["owner_experience", "manager_experience"],
        subItems: [
          { id: "members", label: "Team Members", href: "/operations?tab=members", section: "Team" },
          { id: "shifts", label: "Shifts", href: "/operations?tab=shifts", section: "Team" },
          { id: "timesheets", label: "Timesheets", href: "/operations?tab=timesheets", section: "Team" },
          { id: "pay-runs", label: "Pay Runs", href: "/operations?tab=pay-runs", section: "Team" },
          { id: "performance", label: "Performance Matrix", href: "/operations?tab=performance", section: "Team" },
          { id: "resources", label: "Resources", href: "/operations?tab=resources", section: "Facilities" },
          { id: "stocktakes", label: "Stocktakes", href: "/operations?tab=stocktakes", section: "Inventory" },
          { id: "stock-orders", label: "Stock orders", href: "/operations?tab=orders", section: "Inventory" },
          { id: "suppliers", label: "Suppliers", href: "/operations?tab=suppliers", section: "Inventory" },
        ],
      },
    ]
  },
  {
    title: "GROW",
    items: [
      {
        id: "growth",
        label: "Growth",
        href: "/growth",
        icon: Megaphone,
        showFor: ["owner_experience", "manager_experience"],
        subItems: [
          { id: "campaigns", label: "Campaigns", href: "/growth?tab=campaigns", section: "Marketing" },
          { id: "audiences", label: "Audiences", href: "/marketing/audiences", section: "Marketing" },
          { id: "automations", label: "Automations", href: "/growth?tab=automations", section: "Marketing" },
          { id: "broadcasts", label: "Broadcasts", href: "/growth?tab=broadcasts", section: "Marketing" },
        ],
      },
      {
        id: "intelligence",
        label: "Intelligence",
        href: "/intelligence",
        icon: BrainCircuit,
        showFor: ["owner_experience", "manager_experience"],
      }
    ]
  },
  {
    title: "MEASURE",
    items: [
      {
        id: "insights",
        label: "Insights",
        href: "/insights",
        icon: LineChart,
        showFor: ["owner_experience", "manager_experience"],
        subItems: [
          { id: "sales", label: "Sales Report", href: "/insights?tab=sales", section: "Analytics" },
          { id: "staff", label: "Team Performance", href: "/insights?tab=staff", section: "Analytics" },
          { id: "customer", label: "Guest Retention Report", href: "/insights?tab=customer", section: "Analytics" },
          { id: "retention", label: "Retention & Health", href: "/insights?tab=retention", section: "Analytics" },
          { id: "forecast", label: "Forecast & Projections", href: "/insights?tab=forecast", section: "Analytics" },
          { id: "utilization", label: "Waitlist & Utilization", href: "/insights?tab=utilization", section: "Analytics" },
        ],
      }
    ]
  },

  {
    title: "CONFIGURE",
    items: [
      {
        id: "settings",
        label: "Settings",
        href: "/settings",
        icon: Settings,
        showFor: ["owner_experience", "manager_experience"],
      },
    ]
  }
]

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
  onSubNavOpen?: (item: NavItemConfig | null) => void
  activeSubNavId?: string | null
}

export function Sidebar({ user, workspace, onSignOut, onSubNavOpen, activeSubNavId }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { membership } = useWorkspace()
  const template = membership?.experienceTemplate || "professional_experience"
  
  // Filter sections and items based on role
  const visibleSections = NAV_SECTIONS.map(section => ({
    ...section,
    items: section.items.filter(item => item.showFor.includes(template as string))
  })).filter(section => section.items.length > 0)

  const initials =
    user?.fullName
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "AU"


  function isActive(item: NavItemConfig): boolean {
    if (activeSubNavId) return activeSubNavId === item.id
    return pathname === item.href || pathname.startsWith(`${item.href}/`)
  }

  function handleNavClick(item: NavItemConfig, e: React.MouseEvent) {
    if (item.subItems && onSubNavOpen) {
      e.preventDefault()
      onSubNavOpen(item)
      router.push(item.href)
    } else if (onSubNavOpen) {
      onSubNavOpen(null)
    }
  }

  // Stagger-in nav items on mount
  const navRef = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!navRef.current) return
    const items = navRef.current.querySelectorAll("[data-nav-item]")
    gsap.fromTo(items, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.35, ease: "power3.out", stagger: 0.05, overwrite: true })
  }, [])

  return (
    <TooltipProvider>
      <aside
        className="flex flex-col h-full w-[80px] shrink-0 border-r border-sidebar-border bg-sidebar z-50 relative"
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Logo moved to TopBar */}
        <div className="h-4 shrink-0" /> {/* Spacer */}

        {/* Navigation Icons */}
        <nav ref={navRef} className="flex-1 flex flex-col items-center gap-0.5 pt-2 pb-6 overflow-y-auto hide-scrollbar w-full">
          {visibleSections.map((section, sIdx) => (
            <div key={section.title} className="w-full flex flex-col items-center mb-2 last:mb-0">
              <div className="flex flex-col items-center gap-2 w-full">
                {section.items.map((item, index) => {
                  const active = isActive(item)
                  const Icon = item.icon

                  const innerContent = (
                    <div className="flex flex-col items-center justify-center h-full w-full relative">
                      {active && (
                        <motion.div
                          layoutId="sidebar-active-tab"
                          className="absolute inset-0 bg-adu-neon rounded-[14px]"
                          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                      <Icon
                        className={cn(
                          "w-6 h-6 transition-colors relative z-10",
                          active ? "text-white" : "text-sidebar-foreground/55 group-hover/icon:text-sidebar-foreground"
                        )}
                      />
                    </div>
                  )

                  const linkClass = cn(
                    "relative flex items-center justify-center w-12 h-12 rounded-[14px] transition-all duration-200 group/icon outline-none bg-transparent",
                    !active && "hover:bg-sidebar-accent"
                  )

                  return (
                    <Tooltip key={item.id}>
                      <TooltipTrigger
                        render={
                          item.subItems ? (
                            <button
                              data-nav-item
                              onClick={(e: React.MouseEvent) => handleNavClick(item, e)}
                              className={linkClass}
                            >
                              {innerContent}
                            </button>
                          ) : (
                            <a
                              data-nav-item
                              href={item.href}
                              onClick={(e: React.MouseEvent) => {
                                e.preventDefault()
                                router.push(item.href)
                                handleNavClick(item, e)
                              }}
                              onMouseEnter={() => router.prefetch(item.href)}
                              className={linkClass}
                            >
                              {innerContent}
                            </a>
                          )
                        }
                      />
                      <TooltipContent
                        side="right"
                        sideOffset={12}
                        className="bg-sidebar !text-white text-caption1 py-1.5 px-3 border border-sidebar-border  rounded-[14px]"
                        style={{ color: "white" }}
                      >
                        {item.label}
                      </TooltipContent>
                    </Tooltip>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Section: User Avatar */}
        <div className="flex items-center justify-center h-[60px] w-full shrink-0 border-t border-sidebar-border">
          {/* User Avatar with Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button className="flex items-center justify-center w-12 h-12 rounded-[16px] hover:bg-sidebar-accent transition-all" />
              }
            >
              <Avatar className="w-8 h-8">
                <AvatarImage src={user?.avatarUrl || undefined} />
                <AvatarFallback>{user?.fullName || "user"}</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side="right"
              align="end"
              sideOffset={8}
              className="w-56 bg-sidebar border border-sidebar-border text-sidebar-foreground rounded-[24px]  p-0"
            >
              <div className="px-4 py-3 border-b border-sidebar-border">
                <p className="text-subtitle2 text-sidebar-foreground truncate">{user?.fullName}</p>
                <p className="text-caption2 text-sidebar-foreground/55 truncate mt-0.5">{workspace?.name}</p>
              </div>
              <div className="py-1">
                <DropdownMenuItem
                  onClick={() => router.push("/settings")}
                  className="px-4 py-2.5 text-body2 text-sidebar-foreground/60 hover:text-sidebar-foreground focus:text-sidebar-foreground focus:bg-sidebar-accent cursor-pointer rounded-[14px]"
                >
                  <Settings className="w-4 h-4 mr-3 opacity-60" />
                  Settings
                </DropdownMenuItem>
              </div>
              <DropdownMenuSeparator className="bg-sidebar-accent m-0" />
              <div className="py-1">
                <DropdownMenuItem
                  onClick={() => router.push("/settings?tab=help")}
                  className="px-4 py-2.5 text-body2 text-sidebar-foreground/60 hover:text-sidebar-foreground focus:text-sidebar-foreground focus:bg-sidebar-accent cursor-pointer rounded-[14px]"
                >
                  <HelpCircle className="w-4 h-4 mr-3 opacity-60" />
                  Help & Support
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={onSignOut}
                  className="px-4 py-2.5 text-body2 text-sidebar-foreground/60 hover:text-sidebar-foreground focus:text-sidebar-foreground focus:bg-sidebar-accent cursor-pointer rounded-[14px]"
                >
                  <LogOut className="w-4 h-4 mr-3 opacity-60" />
                  Sign out
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
    </TooltipProvider>
  )
}
