"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Search, Plus, PersonStanding, User } from "lucide-react"
import { Input } from "@/components/ui/input"
import { listCustomersAction } from "@/domains/guest/actions/customer.actions"
import { cn } from "@/lib/utils"
import { ConversationalEmptyState } from "@/components/ui/conversational-empty-state"
import { Button } from "@/components/ui/button"

interface PosClientSelectorProps {
  onSelectCustomer: (customer: any) => void
  onWalkIn: () => void
  onAddNewClient: () => void
}

export function PosClientSelector({ onSelectCustomer, onWalkIn, onAddNewClient }: PosClientSelectorProps) {
  const [search, setSearch] = useState("")
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  // Fetch immediately on mount, and then on search changes
  useEffect(() => {
    const timer = setTimeout(() => {
      loadCustomers(search)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  async function loadCustomers(query: string) {
    setLoading(true)
    try {
      const res = await listCustomersAction({ search: query })
      if (res.success && res.data) {
        setCustomers((res.data as any).customers || [])
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-adu-background">
      <div className="p-6 shrink-0 border-b border-white/5">
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            autoFocus
            placeholder="Search existing customers" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-12 pl-12 bg-[#1a1a1a] border-transparent text-[15px] text-white rounded-full placeholder:text-gray-500 focus-visible:ring-1 focus-visible:ring-white/20 focus-visible:border-transparent transition-all shadow-inner"
          />
        </div>

        <div className="space-y-1">
          <button 
            onClick={onAddNewClient}
            className="w-full flex items-center gap-4 p-3 -mx-3 rounded-2xl bg-transparent hover:bg-white/5 transition-colors text-left group" > <div className="w-12 h-12 rounded-full bg-[#353358] group-hover:bg-[#434071] flex items-center justify-center shrink-0 transition-colors"> <Plus className="w-5 h-5 text-indigo-300 stroke-[1.5]" />
            </div>
            <span className="text-[15px] font-medium text-white tracking-wide">Add new client</span>
          </button>

          <button 
            onClick={onWalkIn}
            className="w-full flex items-center gap-4 p-3 -mx-3 rounded-2xl bg-transparent hover:bg-white/5 transition-colors text-left group" > <div className="w-12 h-12 rounded-full bg-[#353358] group-hover:bg-[#434071] flex items-center justify-center shrink-0 transition-colors"> <PersonStanding className="w-5 h-5 text-indigo-300 stroke-[1.5]" />
            </div>
            <span className="text-[15px] font-medium text-white tracking-wide">Walk-In</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 pt-4">
        {loading ? (
          <div className="py-8 text-center text-body text-adu-text-muted">Searching...</div>
        ) : customers.length === 0 ? (
          <div className="pt-4">
            <ConversationalEmptyState
              title={search ? "No clients found" : "Your guest list"}
              description={search ? `We couldn't find any clients matching "${search}".` : "Search for a client or add a new one to proceed."}
              icon={<User className="w-5 h-5" />}
              actionLabel="Add New Client"
              onAction={onAddNewClient}
            />
          </div>
        ) : (
          <div className="space-y-1">
            {customers.map((c) => (
              <button
                key={c.id}
                onClick={() => onSelectCustomer(c)}
                className="w-full flex items-center gap-4 p-3 -mx-3 rounded-2xl bg-transparent hover:bg-white/5 transition-colors text-left group"
              >
                <div className="w-12 h-12 rounded-full bg-[#353358] flex flex-col items-center justify-center shrink-0 transition-colors">
                  <span className="text-indigo-200 font-medium text-[16px]">
                    {c.fullName.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="text-[15px] font-medium text-white truncate tracking-wide">{c.fullName}</span>
                  <span className="text-[13px] text-gray-500 truncate">{c.email || c.phone || "No contact info"}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
