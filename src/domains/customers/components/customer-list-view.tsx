"use client"

// AdoreU — Customer List View
// Design: Clean table with search, health indicators, VIP badges.

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { listCustomersAction, createCustomerAction } from "../actions/customer.actions"
import { Button } from "@/components/ui/button"
import { ActionButton } from "@/components/ui/action-button"
import { EmptyState } from "@/components/ui/empty-state"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { CustomerSummary, CustomerListFilters } from "../types/customer.types"

const HEALTH_STYLES: Record<string, { dot: string; label: string }> = {
  healthy: { dot: "bg-adu-positive", label: "Healthy" },
  active: { dot: "bg-adu-sky", label: "Active" },
  at_risk: { dot: "bg-adu-warning", label: "At Risk" },
  overdue: { dot: "bg-adu-critical", label: "Overdue" },
  lost: { dot: "bg-adu-text-muted", label: "Lost" },
}

export function CustomerListView({ initialData }: { initialData?: { customers: CustomerSummary[], total: number } }) {
  const [customers, setCustomers] = useState<CustomerSummary[]>(initialData?.customers || [])
  const [total, setTotal] = useState(initialData?.total || 0)
  const [loading, setLoading] = useState(!initialData)
  const [filters, setFilters] = useState<CustomerListFilters>({ page: 1, pageSize: 25 })
  const [addOpen, setAddOpen] = useState(false)
  const [isInitialMount, setIsInitialMount] = useState(true)

  // New customer form
  const [newName, setNewName] = useState("")
  const [newPhone, setNewPhone] = useState("")
  const [newEmail, setNewEmail] = useState("")
  const [newSource, setNewSource] = useState("walk_in")
  const [creating, setCreating] = useState(false)

  const fetchCustomers = useCallback(async () => {
    if (isInitialMount && initialData) {
      setIsInitialMount(false)
      return
    }
    setLoading(true)
    const result = await listCustomersAction(filters)
    if (result.success) {
      const data = result.data as { customers: CustomerSummary[]; total: number }
      setCustomers(data.customers)
      setTotal(data.total)
    }
    setLoading(false)
  }, [filters, isInitialMount, initialData])

  useEffect(() => { fetchCustomers() }, [fetchCustomers])

  async function handleCreate() {
    if (!newName || !newPhone) return
    setCreating(true)
    const result = await createCustomerAction({
      fullName: newName,
      phone: newPhone,
      email: newEmail || undefined,
      source: newSource,
    })
    setCreating(false)
    if (result.success) {
      setAddOpen(false)
      setNewName("")
      setNewPhone("")
      setNewEmail("")
      setNewSource("walk_in")
      fetchCustomers()
    }
  }

  return (
    <div className="w-full flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-8 md:px-12 py-8 border-b border-white/[0.08] adu-reveal adu-delay-0 bg-white/[0.01]">
        <div>
          <h1 className="text-[28px] text-white font-medium tracking-tight">Relationships</h1>
          <p className="text-adu-text-secondary text-[12px] uppercase tracking-widest font-bold mt-2">
            {total} {total === 1 ? "guest" : "guests"}
          </p>
        </div>
        <Button
          onClick={() => setAddOpen(true)}
          className="bg-white text-black hover:bg-gray-200 rounded-none h-12 px-6 text-[12px] uppercase tracking-wider font-bold transition-colors shadow-none"
        >
          + New Guest
        </Button>
      </div>

      {/* Search & Filters */}
      <div className="flex gap-4 px-8 md:px-12 py-6 border-b border-white/[0.08] adu-reveal adu-delay-1 bg-adu-background sticky top-0 z-10">
        <Input
          placeholder="Find a guest…"
          value={filters.search || ""}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
          className="flex-1 bg-transparent border border-white/[0.08] text-white placeholder:text-adu-text-muted h-12 rounded-none max-w-md focus-visible:ring-1 focus-visible:ring-white/[0.2]"
        />
        <Select
          value={filters.health || "all"}
          onValueChange={(v) => setFilters((f) => ({ ...f, health: v === "all" ? undefined : v as CustomerListFilters["health"], page: 1 }))}
        >
          <SelectTrigger className="w-48 bg-transparent border border-white/[0.08] text-white h-12 rounded-none uppercase tracking-wider font-bold text-[11px] focus:ring-0">
            <SelectValue placeholder="Health" />
          </SelectTrigger>
          <SelectContent className="bg-adu-background border-white/[0.08] rounded-none">
            <SelectItem value="all" className="rounded-none">All Health</SelectItem>
            <SelectItem value="healthy" className="rounded-none">Healthy</SelectItem>
            <SelectItem value="active" className="rounded-none">Active</SelectItem>
            <SelectItem value="at_risk" className="rounded-none">At Risk</SelectItem>
            <SelectItem value="overdue" className="rounded-none">Overdue</SelectItem>
            <SelectItem value="lost" className="rounded-none">Lost</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Customer Table */}
      {loading ? (
        <CustomerListSkeleton />
      ) : customers.length === 0 ? (
        <div className="adu-reveal adu-delay-2 mt-8">
          <EmptyState
            heading={filters.search ? "No guests found" : "No guests yet"}
            body={filters.search ? "Try adjusting your search criteria or health filters." : "Your customer relationships are the foundation of your business. Start building them today."}
            action={!filters.search ? {
              label: "Welcome your first guest",
              onClick: () => setAddOpen(true)
            } : undefined}
          />
        </div>
      ) : (
        <div className="flex flex-col adu-reveal adu-delay-2">
          {customers.map((c) => {
            const health = HEALTH_STYLES[c.relationshipHealth] || HEALTH_STYLES.active
            return (
              <Link
                href={`/relationships/${c.id}`}
                key={c.id}
                className="flex items-center gap-6 px-8 md:px-12 py-6 border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors cursor-pointer group"
              >
                {/* Avatar */}
                <div className="w-10 h-10 rounded-none bg-white/[0.02] flex items-center justify-center text-[12px] font-bold text-adu-text-secondary shrink-0 border border-white/[0.08]">
                  {c.fullName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>

                {/* Name + Phone */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[14px] font-medium text-white truncate">{c.fullName}</p>
                    {c.isVip && (
                      <span className="text-[9px] font-bold text-adu-rose uppercase tracking-widest">VIP</span>
                    )}
                  </div>
                  <p className="text-[12px] text-adu-text-muted">{c.phone}</p>
                </div>

                {/* Health */}
                <div className="flex items-center gap-2 w-28">
                  <span className={`w-2 h-2 rounded-full ${health.dot}`} />
                  <span className="text-[12px] text-adu-text-secondary">{health.label}</span>
                </div>

                {/* Visits */}
                <div className="w-20 text-right">
                  <p className="text-[14px] text-white">{c.totalVisits}</p>
                  <p className="text-[10px] text-adu-text-muted">visits</p>
                </div>

                {/* LTV */}
                <div className="w-28 text-right">
                  <p className="text-[14px] text-white">₹{c.lifetimeValue.toLocaleString("en-IN")}</p>
                  <p className="text-[10px] text-adu-text-muted">lifetime</p>
                </div>

                {/* Last Visit */}
                <div className="w-24 text-right">
                  <p className="text-[12px] text-adu-text-secondary">
                    {c.lastVisitDate
                      ? new Date(c.lastVisitDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" })
                      : "Never"}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {total > 25 && (
        <div className="flex items-center justify-center gap-3 mt-8">
          <Button
            variant="outline"
            disabled={!filters.page || filters.page <= 1}
            onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) - 1 }))}
            className="rounded-none border-white/[0.08] text-adu-text-secondary text-[12px] h-9"
          >
            Previous
          </Button>
          <span className="text-[12px] text-adu-text-muted">
            Page {filters.page || 1} of {Math.ceil(total / 25)}
          </span>
          <Button
            variant="outline"
            disabled={(filters.page || 1) >= Math.ceil(total / 25)}
            onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) + 1 }))}
            className="rounded-none border-white/[0.08] text-adu-text-secondary text-[12px] h-9"
          >
            Next
          </Button>
        </div>
      )}

      {/* Add Customer Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="bg-adu-background border-adu-border rounded-none max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[1.2rem] font-semibold text-white">Welcome a New Guest</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Name</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Guest name"
                className="bg-adu-surface border-0 h-11 text-white rounded-none"
              />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Phone</Label>
              <Input
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="bg-adu-surface border-0 h-11 text-white rounded-none"
              />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Email</Label>
              <Input
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="customer@email.com"
                className="bg-adu-surface border-0 h-11 text-white rounded-none"
              />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Source</Label>
              <Select value={newSource} onValueChange={(v) => v && setNewSource(v)}>
                <SelectTrigger className="bg-adu-surface border-0 h-11 text-white rounded-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-adu-surface border-adu-border rounded-none">
                  <SelectItem value="walk_in">Walk-in</SelectItem>
                  <SelectItem value="referral">Referral</SelectItem>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="social">Social Media</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <ActionButton
              onClick={handleCreate}
              disabled={!newName || !newPhone}
              className="w-full bg-adu-rose/80 text-adu-text-inverse hover:bg-adu-rose rounded-none h-11 text-[13px] font-semibold"
            >
              Welcome Guest
            </ActionButton>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function CustomerListSkeleton() {
  return (
    <div className="flex flex-col relative overflow-hidden">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="flex items-center gap-6 px-8 md:px-12 py-6 border-b border-white/[0.04]">
          {/* Avatar square */}
          <div className="w-10 h-10 rounded-none bg-transparent border border-white/[0.06] adu-shimmer shrink-0" />
          
          {/* Name + Phone */}
          <div className="flex-1 space-y-2">
            <div className="h-3 w-32 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
            <div className="h-2 w-24 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
          </div>

          {/* Health indicator */}
          <div className="flex items-center gap-2 w-28">
            <div className="w-2 h-2 rounded-full bg-transparent border border-white/[0.06] adu-shimmer" />
            <div className="h-2 w-16 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
          </div>

          {/* Visits */}
          <div className="w-20 flex flex-col items-end space-y-2">
            <div className="h-3 w-6 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
            <div className="h-2 w-10 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
          </div>

          {/* LTV */}
          <div className="w-28 flex flex-col items-end space-y-2">
            <div className="h-3 w-16 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
            <div className="h-2 w-12 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
          </div>

          {/* Last Visit */}
          <div className="w-24 flex flex-col items-end">
            <div className="h-2 w-16 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
          </div>
        </div>
      ))}
    </div>
  )
}

