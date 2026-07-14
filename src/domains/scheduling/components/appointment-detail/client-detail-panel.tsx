"use client"

import { ChevronDown, Activity, Gift, Calendar, UserPlus, Plus } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"

interface Props {
  customer: any
}

export function ClientDetailPanel({ customer }: Props) {
  if (!customer) {
    return (
      <div className="w-[320px] bg-transparent border-r border-adu-border shrink-0 h-full flex flex-col items-center justify-center pt-8 px-8 z-50">
        <div className="w-[88px] h-[88px] rounded-full bg-adu-surface flex items-center justify-center mb-6 border border-adu-border shadow-lg relative">
          <div className="absolute inset-0 rounded-full bg-[#5C45FD]/5 blur-xl"></div>
          <div className="w-12 h-12 rounded-full bg-[#5C45FD]/10 flex items-center justify-center border border-adu-border/20 relative z-10">
            <UserPlus className="w-5 h-5 text-[#8271FF]" />
          </div>
        </div>
        <h3 className="text-adu-text font-medium text-lg mb-2">No client attached</h3>
        <p className="text-adu-text-muted text-caption text-center max-w-[220px] mb-8 leading-relaxed">
          You can link a client profile to this appointment, or leave it empty for a walk-in.
        </p>
        <Button 
          variant="ghost" 
          className="w-full border border-adu-border hover:bg-adu-surface-hover text-adu-text transition-all shadow-md group"
          onClick={() => {
            // Note: In the future, this can trigger the client selection flow
            // toast.info("Add client feature coming soon.")
          }}
        >
          <Plus className="w-4 h-4 mr-2 text-adu-text-secondary group-hover:text-adu-text transition-colors" />
          Add Client Profile
        </Button>
      </div>
    )
  }

  const initials = customer.fullName
    ? customer.fullName.split(" ").map((n: string) => n[0]).join("").substring(0, 2).toUpperCase()
    : "?"

  return (
    <div className="w-[320px] bg-transparent border-r border-adu-border shrink-0 h-full flex flex-col pt-16 px-6 pb-6 overflow-y-auto hide-scrollbar z-50">
      
      {/* Top Profile Section */}
      <div className="flex flex-col items-center text-center mt-12 mb-8">
        <Avatar className="w-20 h-20 mb-4 bg-adu-surface-hover border border-adu-border">
          <AvatarImage src={customer.avatarUrl} />
          <AvatarFallback className="bg-[#1E1B38] text-xl text-[#8271FF]">
            {initials}
          </AvatarFallback>
        </Avatar>
        <h2 className="text-xl font-medium text-adu-text tracking-tight mb-1">{customer.fullName}</h2>
        {customer.email && (
          <p className="text-caption text-adu-text-secondary truncate w-full px-4">{customer.email}</p>
        )}
        
        <div className="flex items-center gap-3 mt-6">
          <Button variant="outline" className="flex items-center gap-1.5 transition-colors font-medium"> Actions <ChevronDown className="w-4 h-4 text-adu-text-secondary" />
          </Button>
          <Button variant="outline" className="flex items-center gap-1.5 transition-colors font-medium"> View profile </Button> </div> </div> <div className="w-full h-px bg-adu-surface0 my-6" />

      {/* Details List */}
      <div className="flex flex-col gap-4">
        <Button variant="ghost" className="flex items-center gap-4 group text-left transition-colors"> <Activity className="w-5 h-5 group-hover:text-adu-text-secondary" />
          <span className="text-body text-adu-text-secondary">Add pronouns</span>
        </Button>
        
        <Button variant="ghost" className="flex items-center gap-4 group text-left transition-colors"> <Gift className="w-5 h-5 group-hover:text-adu-text-secondary" />
          <span className="text-body text-adu-text-secondary">Add date of birth</span>
        </Button>
        
        <div className="flex items-center gap-4 text-adu-text-secondary text-left">
          <Calendar className="w-5 h-5 text-adu-text/30" />
          <span className="text-body">Created {format(new Date(customer.createdAt || new Date()), "d MMM yyyy")}</span>
        </div>
      </div>

    </div>
  )
}
