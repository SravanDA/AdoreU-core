"use client"

import { useState } from "react"
import { Search, UserPlus, PersonStanding, ChevronDown, Activity, Cake, CalendarDays, X } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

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
}

export function ClientSelectionPanel({ customers, selectedCustomer, onSelectCustomer }: ClientSelectionPanelProps) {
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [isSearchActive, setIsSearchActive] = useState(true)

  const filteredCustomers = customers.filter(c => 
    c.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const isWalkIn = selectedCustomer?.id === "walk-in"

  // STATE 1: Client is Selected
  if (selectedCustomer) {
    return (
      <div className="w-[320px] transition-all duration-300 ease-in-out h-full flex flex-col border-r border-adu-border bg-transparent shrink-0">
        <div className="flex-1 flex flex-col p-6 items-center">
          {/* Avatar Header */}
          <div className="flex flex-col items-center mb-6 pt-8 w-full">
            <div className="relative mb-5 group">
              <div className="absolute inset-0 bg-adu-surface0 rounded-full blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-500" />
              <Avatar className="w-[100px] h-[100px] border border-adu-border group-hover:border-adu-border transition-all shadow-2xl relative z-10">
                <AvatarImage src={selectedCustomer?.avatarUrl} />
                <AvatarFallback className="bg-gradient-to-br from-[#2A244D] to-[#120F26] text-3xl font-light text-[#8271FF]">
                  {isWalkIn ? <PersonStanding className="w-10 h-10" /> : selectedCustomer?.fullName?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
            
            <h2 className="text-2xl font-light text-adu-text text-center mb-1 tracking-tight">{isWalkIn ? "Walk-in" : selectedCustomer?.fullName}</h2>
            {!isWalkIn && selectedCustomer?.email && (
              <p className="text-caption text-adu-text-muted text-center tracking-wide">{selectedCustomer.email}</p>
            )}
            <button onClick={() => onSelectCustomer(null)} className="text-caption2 text-adu-text-muted hover:text-adu-text mt-3 underline underline-offset-4 transition-colors">Change client</button>
          </div>

          {!isWalkIn && (
            <>
              {/* Actions Row */}
              <div className="flex items-center gap-2 mb-8 w-full justify-center">
                <Button variant="ghost" className="flex items-center gap-2 border border-adu-border font-button2 hover:bg-adu-surface-hover transition-colors"> Actions <ChevronDown className="w-4 h-4 text-adu-text-secondary" />
                </Button>
                <Button variant="ghost" className="flex items-center justify-center border border-adu-border font-button2 hover:bg-adu-surface-hover transition-colors"> View profile </Button> </div> {/* Meta List */} <div className="w-full flex flex-col gap-5 pt-6 border-t border-adu-border"> <Button variant="ghost" className="flex items-center justify-start gap-4 hover:bg-adu-surface-hover transition-colors text-body2 group"> <Activity className="w-5 h-5 text-adu-text-muted group-hover:text-adu-text transition-colors" />
                  Add pronouns
                </Button>
                <Button variant="ghost" className="flex items-center justify-start gap-4 hover:bg-adu-surface-hover transition-colors text-body2 group"> <Cake className="w-5 h-5 text-adu-text-muted group-hover:text-adu-text transition-colors" />
                  Add date of birth
                </Button>
                <div className="flex items-center gap-4 text-adu-text-secondary text-body2">
                  <CalendarDays className="w-5 h-5 text-adu-text-muted" />
                  Created {selectedCustomer.createdDate || "13 Jun 2026"}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  // STATE 2: Empty Initial State (Just circular button)
  if (!isSearchActive) {
    return (
      <div className="w-[200px] transition-all duration-300 ease-in-out h-full flex flex-col items-center justify-start pt-16 border-r border-adu-border bg-transparent shrink-0">
        <Button 
          onClick={() => setIsSearchActive(true)}
          className="w-[72px] h-[72px] rounded-full bg-[#1E1B38] hover:bg-[#28244A] flex items-center justify-center text-[#8271FF] transition-colors mb-5"
        >
          <UserPlus className="w-8 h-8" />
        </Button>
        <h3 className="text-h6 text-adu-text mb-2">Add client</h3>
        <p className="text-body2 text-adu-text-secondary text-center leading-relaxed">Or leave empty<br/>for walk-ins</p>
      </div>
    )
  }

  // STATE 3: Search / Selection State
  return (
    <div className="w-[320px] transition-all duration-300 ease-in-out h-full flex flex-col border-r border-adu-border bg-transparent shrink-0">
      <div className="p-6 pb-2 flex-shrink-0">
        <h2 className="text-h6 text-adu-text mb-4">Select a client</h2>
        <div className={cn(
          "relative flex items-center w-full h-12 rounded-[12px] border border-adu-border bg-adu-surface transition-colors",
          searchFocused ? "border-adu-border ring-1 ring-[#006AFE]" : "hover:border-adu-border"
        )}>
          <Search className="absolute left-3.5 w-5 h-5 text-adu-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => {
              // small delay so click events on list items fire before it hides (if we wanted to hide it)
            }}
            placeholder="Search client or leave empty"
            className="w-full h-full pl-11 pr-4 bg-transparent outline-none text-body1 text-adu-text placeholder:text-adu-text/30"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pb-6">
        {/* Static Options */}
        <div className="flex flex-col border-b border-adu-border pb-4 mb-4">
          <Button 
            variant="ghost"
            className="flex items-center gap-4 group w-full text-left hover:bg-adu-surface-hover justify-start transition-colors" 
            onClick={() => {}} 
          > 
            <div className="w-12 h-12 rounded-full bg-adu-surface border border-adu-border group-hover:bg-adu-surface-hover flex items-center justify-center text-adu-text-secondary transition-colors shrink-0"> 
              <UserPlus className="w-5 h-5" />
            </div>
            <span className="text-subtitle2 font-medium text-adu-text group-hover:text-adu-text transition-colors">Add new client</span>
          </Button>
          
          <Button 
            variant="ghost"
            className="flex items-center gap-4 group w-full text-left hover:bg-adu-surface-hover justify-start transition-colors mt-1" 
            onClick={() => onSelectCustomer({ id: "walk-in", fullName: "Walk-In" })} 
          > 
            <div className="w-12 h-12 rounded-full bg-adu-surface border border-adu-border group-hover:bg-adu-surface-hover flex items-center justify-center text-adu-text-secondary transition-colors shrink-0"> 
              <PersonStanding className="w-6 h-6" />
            </div>
            <span className="text-subtitle2 font-medium text-adu-text group-hover:text-adu-text transition-colors">Walk-In</span>
          </Button>
        </div>

        {/* Client List */}
        <div className="flex flex-col animate-in fade-in duration-300">
          {filteredCustomers.map(customer => (
            <button
              key={customer.id}
              onClick={() => onSelectCustomer(customer)}
              className="flex items-center gap-4 py-3 group w-full text-left hover:bg-adu-surface-hover -mx-4 px-4 rounded-[12px] transition-colors"
            >
              <Avatar className="w-12 h-12 shrink-0 border border-adu-border">
                <AvatarImage src={customer.avatarUrl} />
                <AvatarFallback className="bg-adu-surface text-subtitle1 text-adu-text-secondary">
                  {customer.fullName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <span className="text-subtitle2 text-adu-text truncate">{customer.fullName}</span>
                {customer.email && (
                  <span className="text-body2 text-adu-text-secondary truncate mt-0.5">{customer.email}</span>
                )}
              </div>
            </button>
          ))}
          {filteredCustomers.length === 0 && searchQuery && (
            <p className="text-body2 text-adu-text-muted text-center py-8">No clients found matching "{searchQuery}"</p>
          )}
        </div>
      </div>
    </div>
  )
}
