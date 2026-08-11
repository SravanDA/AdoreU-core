// AdoreU — Sidebar (Fresha 2.0 Redesign)
// Design: Icon-only vertical sidebar (~64px). Fresha-level UX intelligence.
// Always narrow. Tooltips on hover. Left accent bar for active state.
// Sub-navigation panels triggered by clicking icons with children.

"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { luxurySpring } from "@/lib/framer-motion"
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
  ChevronDown,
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

export const NAV_SECTIONS: NavSection[] = [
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
    
    // strip query string from item.href for comparison
    const basePath = item.href.split('?')[0]
    return pathname === basePath || pathname.startsWith(`${basePath}/`)
  }

  function handleNavClick(item: NavItemConfig, e: React.MouseEvent) {
    if (item.subItems && onSubNavOpen) {
      onSubNavOpen(item)
    } else if (onSubNavOpen) {
      onSubNavOpen(null)
    }
  }


  return (
    <aside
      className="flex flex-col h-full w-[230px] shrink-0 border-r border-border/50 bg-sidebar z-50 relative"
      role="navigation"
      aria-label="Main navigation"
    >
      {/* Top Section: Workspace / User Dropdown */}
      <div className="px-2.5 py-2.5 w-full shrink-0 border-b border-border/10 mb-1">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button className="flex items-center justify-between w-full h-10 px-2 rounded-[6px] hover:bg-adu-tint/[0.04] transition-colors outline-none" />
            }
          >
              <div className="flex items-center gap-2.5 overflow-hidden pointer-events-none">
                <Avatar className="w-5 h-5 rounded-[4px]">
                  <AvatarImage src={user?.avatarUrl || undefined} />
                  <AvatarFallback className="rounded-[4px] text-[10px] bg-adu-tint/[0.08]">{initials}</AvatarFallback>
                </Avatar>
                <span className="text-[13px] font-medium text-foreground truncate">
                  {workspace?.name || "AdoreU"}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-muted-foreground opacity-70 pointer-events-none" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-[220px] bg-sidebar border border-border/40 text-sidebar-foreground rounded-[12px] p-1 shadow-sm"
          >
            <div className="px-3 py-2 border-b border-border/40 mb-1">
              <p className="text-[13px] font-medium text-foreground truncate">{user?.fullName}</p>
              <p className="text-[12px] text-muted-foreground truncate">{workspace?.name}</p>
            </div>
            <DropdownMenuItem
              onClick={() => router.push("/settings")}
              className="px-3 py-2 text-[13px] text-muted-foreground hover:text-foreground cursor-pointer rounded-[6px]"
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => router.push("/settings?tab=help")}
              className="px-3 py-2 text-[13px] text-muted-foreground hover:text-foreground cursor-pointer rounded-[6px]"
            >
              <HelpCircle className="w-4 h-4 mr-2" />
              Help & Support
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border/40 my-1" />
            <DropdownMenuItem
              onClick={onSignOut}
              className="px-3 py-2 text-[13px] text-muted-foreground hover:text-foreground cursor-pointer rounded-[6px]"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 flex flex-col px-2.5 py-1 overflow-y-auto hide-scrollbar w-full gap-6">
        {visibleSections.map((section) => (
          <div key={section.title} className="w-full flex flex-col">
            <h3 className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-tight px-2 mb-1.5">
              {section.title}
            </h3>
            <div className="flex flex-col gap-1">
              {section.items.map((item) => {
                const active = isActive(item)
                const Icon = item.icon

                const content = (
                  <>
                    <Icon
                      className={cn(
                        "w-[16px] h-[16px] mr-2.5 transition-colors relative z-10 shrink-0",
                        active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                      )}
                    />
                    <span className={cn(
                      "text-[13px] font-medium relative z-10 truncate",
                      active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                    )}>
                      {item.label}
                    </span>
                    {active && (
                      <motion.div
                        layoutId="sidebar-active-pill"
                        className="absolute inset-0 bg-adu-tint/[0.06] rounded-[6px]"
                        transition={luxurySpring.snappy}
                      />
                    )}
                  </>
                )

                const linkClass = "relative flex items-center w-full h-[32px] px-2 rounded-[6px] transition-colors group outline-none cursor-pointer"

                return (
                  <motion.a
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={luxurySpring.snappy}
                    key={item.id}
                    data-nav-item
                    href={item.href}
                    onClick={(e: React.MouseEvent) => {
                      e.preventDefault()
                      router.push(item.href)
                      handleNavClick(item, e)
                    }}
                    className={linkClass}
                  >
                    {content}
                  </motion.a>
                )
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  )
}
