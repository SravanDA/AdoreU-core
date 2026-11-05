"use client"

import { useState, useEffect } from "react"
import { Search, UserPlus, PersonStanding, ChevronDown, UserRoundPlus, Loader2 } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { listCustomersAction } from "@/domains/guest/actions/customer.actions"

export interface ClientData {
  id: string
  fullName: string
  email?: string
  phone?: string
  avatarUrl?: string
  createdDate?: string
}

interface ClientSelectionPanelProps {
  customers: ClientData[]
  selectedCustomer: ClientData | null
  onSelectCustomer: (customer: ClientData | null) => void
  isSelecting?: boolean
  setIsSelecting?: (isSelecting: boolean) => void
}

export function ClientSelectionPanel({ 
  customers, 
  selectedCustomer, 
  onSelectCustomer,
  isSelecting: externalIsSelecting,
  setIsSelecting: externalSetIsSelecting
}: ClientSelectionPanelProps) {
  const [internalIsSelecting, setInternalIsSelecting] = useState(false)
  const isSelecting = externalIsSelecting !== undefined ? externalIsSelecting : internalIsSelecting
  const setIsSelecting = externalSetIsSelecting || setInternalIsSelecting
  
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const [serverSearchResults, setServerSearchResults] = useState<ClientData[]>([])
  const [isSearching, setIsSearching] = useState(false)

  // Debounced server search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setServerSearchResults([])
      setIsSearching(false)
      return
    }

    setIsSearching(true)
    const timer = setTimeout(async () => {
      try {
        const res = await listCustomersAction({ search: searchQuery.trim(), pageSize: 25 })
        if (res.success && res.data) {
          const fetched = (res.data as any).customers || []
          setServerSearchResults(fetched.map((c: any) => ({
            id: c.id,
            fullName: c.fullName,
            email: c.email,
            phone: c.phone
          })))
        }
      } catch (e) {
        console.error("Failed to search customers:", e)
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const filteredCustomers = searchQuery.trim() 
    ? serverSearchResults 
    : customers

  const isQuickSale = selectedCustomer?.id === "quick-sale"

  if (!isSelecting) {
    return (
      <div className="flex-1 flex flex-col items-center pt-24 h-full p-6 text-center bg-background">
        <button
          onClick={() => setIsSelecting(true)}
          className="flex flex-col items-center group transition-opacity hover:opacity-80 cursor-pointer"
        >
          <div className="flex items-center justify-center rounded-full mb-4 w-12 h-12 bg-muted/60 border border-border/50">
            <UserRoundPlus className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" strokeWidth={1.5} />
          </div>
          <span className="text-sm font-medium text-foreground tracking-tight mb-1">
            Add client
          </span>
          <span className="text-xs text-muted-foreground leading-relaxed">
            Or leave empty<br/>for quick-sales
          </span>
        </button>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full animate-in fade-in duration-200 bg-background">
      <div className="px-6 pt-6 pb-4">
        <h2 className="mb-3 text-xs font-medium text-foreground tracking-tight">
          Select a client
        </h2>
        <div className="relative flex items-center w-full h-8 rounded-[6px] border border-border/60 bg-muted/30 focus-within:border-border transition-colors">
          {isSearching ? (
            <Loader2 className="absolute left-2.5 w-3.5 h-3.5 animate-spin text-muted-foreground" />
          ) : (
            <Search className="absolute left-2.5 w-3.5 h-3.5 text-muted-foreground" />
          )}
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search client or leave empty"
            className="w-full h-full pl-8 pr-3 bg-transparent outline-none text-xs text-foreground placeholder:text-muted-foreground"
            autoFocus
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6 hide-scrollbar">
        {/* Static Options */}
        <div className="flex flex-col pb-3 mb-3 border-b border-border/40 gap-1">
          <button 
            className="flex items-center gap-3 py-2 w-full text-left rounded-[6px] transition-colors -mx-2 px-2 hover:bg-muted/50 cursor-pointer"
            onClick={() => {}} 
          > 
            <div className="w-8 h-8 shrink-0 flex items-center justify-center rounded-[6px] bg-muted/60 border border-border/50"> 
              <UserPlus className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-medium text-foreground">Add new client</span>
              <span className="text-[11px] text-muted-foreground">Create a new profile</span>
            </div>
          </button>
          
          <button 
            className="flex items-center gap-3 py-2 w-full text-left rounded-[6px] transition-colors -mx-2 px-2 hover:bg-muted/50 cursor-pointer"
            onClick={() => onSelectCustomer({ id: "quick-sale", fullName: "Quick Sale" })} 
          > 
            <div className="w-8 h-8 shrink-0 flex items-center justify-center rounded-[6px] bg-muted/60 border border-border/50"> 
              <PersonStanding className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-medium text-foreground">Quick Sale</span>
              <span className="text-[11px] text-muted-foreground">Guest without an appointment</span>
            </div>
          </button>
        </div>

        {/* Dynamic Client List */}
        <div className="flex flex-col">
          {filteredCustomers.map(client => {
            const initials = client.fullName.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase()
            return (
              <button
                key={client.id}
                onClick={() => onSelectCustomer(client)}
                className="flex items-center gap-3.5 py-2.5 w-full text-left rounded-[6px] transition-colors -mx-2 px-2 hover:bg-muted/50"
              >
                <Avatar className="w-9 h-9 rounded-full border border-border/60">
                  <AvatarImage src={client.avatarUrl} className="object-cover" />
                  <AvatarFallback className="bg-muted text-foreground text-xs font-medium">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-medium text-foreground">{client.fullName}</span>
                  {client.email && (
                    <span className="truncate text-[11px] text-muted-foreground mt-0.5">
                      {client.email}
                    </span>
                  )}
                </div>
              </button>
            )
          })}

          {filteredCustomers.length === 0 && searchQuery && (
            <div className="flex items-center justify-center py-12">
              <span style={{ fontSize: '13px', color: 'var(--adu-text-muted)' }}>No clients found matching "{searchQuery}"</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
