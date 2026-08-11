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
      <div className="flex-1 flex flex-col items-center pt-24 h-full p-6 text-center" style={{ background: 'var(--background)' }}>
        <button
          onClick={() => setIsSelecting(true)}
          className="flex flex-col items-center group transition-opacity hover:opacity-80"
        >
          <div 
            className="flex items-center justify-center rounded-full mb-5"
            style={{ width: '64px', height: '64px', background: 'var(--adu-surface)' }}
          >
            <UserRoundPlus className="w-7 h-7" style={{ color: 'var(--adu-periwinkle)' }} strokeWidth={1.5} />
          </div>
          <span style={{ fontSize: '18px', fontWeight: 600, color: 'var(--foreground)', letterSpacing: '-0.01em', marginBottom: '8px' }}>
            Add client
          </span>
          <span style={{ fontSize: '15px', color: 'var(--muted-foreground)', lineHeight: 1.4 }}>
            Or leave empty<br/>for quick-sales
          </span>
        </button>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full animate-in fade-in duration-200" style={{ background: 'var(--background)' }}>
      <div className="px-6 pt-6 pb-4">
        <h2 className="mb-4" style={{ fontSize: '15px', fontWeight: 510, letterSpacing: '-0.011em', color: 'var(--foreground)' }}>
          Select a client
        </h2>
        <div 
          className="relative flex items-center w-full h-6 transition-all"
          style={{ 
            borderRadius: '6px',
            border: searchFocused ? '1px solid var(--foreground)' : '1px solid color-mix(in srgb, var(--adu-tint) 8%, transparent)',
            background: 'color-mix(in srgb, var(--adu-tint) 2%, transparent)'
          }}
        >
          {isSearching ? (
            <Loader2 className="absolute left-3 w-4 h-4 animate-spin" style={{ color: 'var(--adu-text-muted)' }} />
          ) : (
            <Search className="absolute left-3 w-4 h-4" style={{ color: 'var(--adu-text-muted)' }} />
          )}
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search client or leave empty"
            className="w-full h-full pl-9 pr-4 bg-transparent outline-none"
            style={{ fontSize: '14px', color: 'var(--foreground)', fontWeight: 400 }}
            autoFocus
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6 hide-scrollbar">
        {/* Static Options */}
        <div className="flex flex-col pb-4 mb-4" style={{ borderBottom: '0.5px solid var(--border)' }}>
          <button 
            className="flex items-center gap-4 py-3 w-full text-left rounded-[6px] transition-all -mx-2 px-2"
            onClick={() => {}} 
            onMouseEnter={(e) => (e.currentTarget.style.background = 'color-mix(in srgb, var(--adu-tint) 3%, transparent)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          > 
            <div className="relative w-11 h-11 shrink-0 flex items-center justify-center rounded-full"
                 style={{ background: 'var(--adu-surface)', border: '1px solid var(--surface)' }}> 
              <UserPlus className="w-5 h-5" style={{ color: 'var(--adu-periwinkle)' }} />
            </div>
            <div className="flex flex-col min-w-0">
              <span style={{ fontSize: '14px', fontWeight: 510, color: 'var(--foreground)' }}>Add new client</span>
              <span style={{ fontSize: '13px', color: 'var(--muted-foreground)', marginTop: '2px' }}>Create a new profile</span>
            </div>
          </button>
          
          <button 
            className="flex items-center gap-4 py-3 w-full text-left rounded-[6px] transition-all -mx-2 px-2"
            onClick={() => onSelectCustomer({ id: "quick-sale", fullName: "Quick Sale" })} 
            onMouseEnter={(e) => (e.currentTarget.style.background = 'color-mix(in srgb, var(--adu-tint) 3%, transparent)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          > 
            <div className="relative w-11 h-11 shrink-0 flex items-center justify-center rounded-full"
                 style={{ background: 'color-mix(in srgb, var(--adu-warning) 10%, var(--background))', border: '1px solid var(--surface)' }}> 
              <PersonStanding className="w-6 h-6" style={{ color: 'var(--adu-warning)' }} />
            </div>
            <div className="flex flex-col min-w-0">
              <span style={{ fontSize: '14px', fontWeight: 510, color: 'var(--foreground)' }}>Quick Sale</span>
              <span style={{ fontSize: '13px', color: 'var(--muted-foreground)', marginTop: '2px' }}>Guest without an appointment</span>
            </div>
          </button>
        </div>

        {/* Dynamic Client List */}
        <div className="flex flex-col">
          {filteredCustomers.map(client => {
            const initials = client.fullName.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase()
            // Alternate avatar backgrounds for visual variety, or just use a standard one
            return (
              <button
                key={client.id}
                onClick={() => onSelectCustomer(client)}
                className="flex items-center gap-4 py-3 w-full text-left rounded-[6px] transition-all -mx-2 px-2"
                onMouseEnter={(e) => (e.currentTarget.style.background = 'color-mix(in srgb, var(--adu-tint) 3%, transparent)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <Avatar className="w-11 h-11" style={{ borderRadius: '50%', border: '1px solid color-mix(in srgb, var(--adu-tint) 8%, transparent)' }}>
                  <AvatarImage src={client.avatarUrl} className="object-cover" />
                  <AvatarFallback 
                    className="font-medium"
                    style={{ 
                      background: 'linear-gradient(135deg, var(--adu-rose) 0%, var(--adu-periwinkle) 100%)', 
                      color: 'var(--foreground)',
                      fontSize: '15px'
                    }}
                  >
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col min-w-0">
                  <span style={{ fontSize: '14px', fontWeight: 510, color: 'var(--foreground)' }}>{client.fullName}</span>
                  {client.email && (
                    <span className="truncate" style={{ fontSize: '13px', color: 'var(--muted-foreground)', marginTop: '2px' }}>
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
