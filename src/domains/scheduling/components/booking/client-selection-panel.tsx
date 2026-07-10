"use client"

import { useState } from "react"
import { Search, UserPlus, PersonStanding, ChevronDown, Activity, Cake, CalendarDays, X } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } }
}

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 400, damping: 30 } }
} as const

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
      <div className="w-[320px] transition-all duration-300 ease-in-out h-full flex flex-col border-r border-white/10 bg-transparent shrink-0">
        <div className="flex-1 flex flex-col p-6 items-center">
          {/* Avatar Header */}
          <div className="flex flex-col items-center mb-6 pt-8 w-full">
            <div className="relative mb-5 group cursor-pointer" onClick={() => onSelectCustomer(null)}>
              <div className="absolute inset-0 bg-white/20 rounded-full blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-500" />
              <Avatar className="w-[100px] h-[100px] border border-white/10 group-hover:border-white/30 transition-all shadow-2xl relative z-10">
                <AvatarImage src={selectedCustomer?.avatarUrl} />
                <AvatarFallback className="bg-gradient-to-br from-[#2A244D] to-[#120F26] text-3xl font-light text-[#8271FF]">
                  {isWalkIn ? <PersonStanding className="w-10 h-10" /> : selectedCustomer?.fullName?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -top-2 -right-2 bg-black border border-white/20 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-xl">
                <X className="w-4 h-4 text-white" />
              </div>
            </div>
            
            <h2 className="text-2xl font-light text-white text-center mb-1 tracking-tight">{isWalkIn ? "Walk-in" : selectedCustomer?.fullName}</h2>
            {!isWalkIn && selectedCustomer?.email && (
              <p className="text-caption text-white/40 text-center tracking-wide">{selectedCustomer.email}</p>
            )}
          </div>

          {!isWalkIn && (
            <>
              {/* Actions Row */}
              <div className="flex items-center gap-2 mb-8 w-full justify-center">
                <Button className="flex items-center gap-2 h-9 px-4 rounded-full border border-white/20 font-button2 hover:bg-white/[0.05] transition-colors"> Actions <ChevronDown className="w-4 h-4 text-white/60" />
                </Button>
                <Button className="flex items-center justify-center h-9 px-4 rounded-full border border-white/20 font-button2 hover:bg-white/[0.05] transition-colors"> View profile </Button> </div> {/* Meta List */} <div className="w-full flex flex-col gap-5 pt-6 border-t border-white/10"> <Button className="flex items-center gap-4 /50 transition-colors text-body2 group"> <Activity className="w-5 h-5 text-white/40 group-hover:text-white/80 transition-colors" />
                  Add pronouns
                </Button>
                <Button className="flex items-center gap-4 /50 transition-colors text-body2 group"> <Cake className="w-5 h-5 text-white/40 group-hover:text-white/80 transition-colors" />
                  Add date of birth
                </Button>
                <div className="flex items-center gap-4 text-white/50 text-body2">
                  <CalendarDays className="w-5 h-5 text-white/40" />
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
      <div className="w-[200px] transition-all duration-300 ease-in-out h-full flex flex-col items-center justify-start pt-16 border-r border-white/10 bg-transparent shrink-0">
        <Button 
          onClick={() => setIsSearchActive(true)}
          className="w-[72px] h-[72px] rounded-full bg-[#1E1B38] hover:bg-[#28244A] flex items-center justify-center text-[#8271FF] transition-colors mb-5"
        >
          <UserPlus className="w-8 h-8" />
        </Button>
        <h3 className="text-h6 text-white mb-2">Add client</h3>
        <p className="text-body2 text-white/50 text-center leading-relaxed">Or leave empty<br/>for walk-ins</p>
      </div>
    )
  }

  // STATE 3: Search / Selection State
  return (
    <div className="w-[320px] transition-all duration-300 ease-in-out h-full flex flex-col border-r border-white/10 bg-transparent shrink-0">
      <div className="p-6 pb-2 flex-shrink-0">
        <h2 className="text-h6 text-white mb-4">Select a client</h2>
        <div className={cn(
          "relative flex items-center w-full h-12 rounded-[12px] border border-white/10 bg-white/[0.03] transition-colors",
          searchFocused ? "border-[#006AFE] ring-1 ring-[#006AFE]" : "hover:border-white/20"
        )}>
          <Search className="absolute left-3.5 w-5 h-5 text-white/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => {
              // small delay so click events on list items fire before it hides (if we wanted to hide it)
            }}
            placeholder="Search client or leave empty"
            className="w-full h-full pl-11 pr-4 bg-transparent outline-none text-body1 text-white placeholder:text-white/30"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pb-6">
        {/* Static Options */}
        <div className="flex flex-col border-b border-white/10 pb-4 mb-4">
          <Button 
            variant="ghost"
            className="flex items-center gap-4 py-3 h-auto group w-full text-left hover:bg-white/[0.03] justify-start rounded-[12px] transition-colors" 
            onClick={() => {}} 
          > 
            <div className="w-12 h-12 rounded-full bg-white/[0.03] border border-white/5 group-hover:bg-white/[0.06] flex items-center justify-center text-white/60 transition-colors shrink-0"> 
              <UserPlus className="w-5 h-5" />
            </div>
            <span className="text-subtitle2 font-medium text-white/90 group-hover:text-white transition-colors">Add new client</span>
          </Button>
          
          <Button 
            variant="ghost"
            className="flex items-center gap-4 py-3 h-auto group w-full text-left hover:bg-white/[0.03] justify-start rounded-[12px] transition-colors mt-1" 
            onClick={() => onSelectCustomer({ id: "walk-in", fullName: "Walk-In" })} 
          > 
            <div className="w-12 h-12 rounded-full bg-white/[0.03] border border-white/5 group-hover:bg-white/[0.06] flex items-center justify-center text-white/60 transition-colors shrink-0"> 
              <PersonStanding className="w-6 h-6" />
            </div>
            <span className="text-subtitle2 font-medium text-white/90 group-hover:text-white transition-colors">Walk-In</span>
          </Button>
        </div>

        {/* Client List */}
        <motion.div variants={containerVariants} initial="hidden" animate="show" className="flex flex-col">
          <AnimatePresence mode="wait">
          {filteredCustomers.map(customer => (
            <motion.button
              variants={itemVariants}
              exit={{ opacity: 0, scale: 0.95 }}
              key={customer.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectCustomer(customer)}
              className="flex items-center gap-4 py-3 group w-full text-left hover:bg-white/[0.03] -mx-4 px-4 rounded-[12px] transition-colors"
            >
              <Avatar className="w-12 h-12 shrink-0 border border-white/10">
                <AvatarImage src={customer.avatarUrl} />
                <AvatarFallback className="bg-white/[0.03] text-subtitle1 text-white/60">
                  {customer.fullName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <span className="text-subtitle2 text-white truncate">{customer.fullName}</span>
                {customer.email && (
                  <span className="text-body2 text-white/50 truncate mt-0.5">{customer.email}</span>
                )}
              </div>
            </motion.button>
          ))}
          </AnimatePresence>
          {filteredCustomers.length === 0 && searchQuery && (
            <p className="text-body2 text-white/40 text-center py-8">No clients found matching "{searchQuery}"</p>
          )}
        </motion.div>
      </div>
    </div>
  )
}
