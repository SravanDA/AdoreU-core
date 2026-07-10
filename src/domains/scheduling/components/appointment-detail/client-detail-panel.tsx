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
      <div className="w-[320px] bg-adu-background border-r border-white/10 shrink-0 h-full flex flex-col items-center justify-center pt-8 px-8 z-50">
        <div className="w-[88px] h-[88px] rounded-full bg-white/[0.02] flex items-center justify-center mb-6 border border-white/10 shadow-lg relative">
          <div className="absolute inset-0 rounded-full bg-[#5C45FD]/5 blur-xl"></div>
          <div className="w-12 h-12 rounded-full bg-[#5C45FD]/10 flex items-center justify-center border border-[#5C45FD]/20 relative z-10">
            <UserPlus className="w-5 h-5 text-[#8271FF]" />
          </div>
        </div>
        <h3 className="text-white font-medium text-lg mb-2">No client attached</h3>
        <p className="text-white/40 text-caption text-center max-w-[220px] mb-8 leading-relaxed">
          You can link a client profile to this appointment, or leave it empty for a walk-in.
        </p>
        <Button 
          variant="ghost" 
          className="w-full h-12 rounded-[16px] bg-white/[0.03] border border-white/10 hover:bg-white/[0.08] text-white transition-all shadow-md group"
          onClick={() => {
            // Note: In the future, this can trigger the client selection flow
            // toast.info("Add client feature coming soon.")
          }}
        >
          <Plus className="w-4 h-4 mr-2 text-white/50 group-hover:text-white transition-colors" />
          Add Client Profile
        </Button>
      </div>
    )
  }

  const initials = customer.fullName
    ? customer.fullName.split(" ").map((n: string) => n[0]).join("").substring(0, 2).toUpperCase()
    : "?"

  return (
    <div className="w-[320px] bg-adu-background border-r border-white/10 shrink-0 h-full flex flex-col pt-16 px-6 pb-6 overflow-y-auto hide-scrollbar z-50">
      
      {/* Top Profile Section */}
      <div className="flex flex-col items-center text-center mt-12 mb-8">
        <Avatar className="w-20 h-20 mb-4 bg-white/[0.05] border border-white/10">
          <AvatarImage src={customer.avatarUrl} />
          <AvatarFallback className="bg-[#1E1B38] text-xl text-[#8271FF]">
            {initials}
          </AvatarFallback>
        </Avatar>
        <h2 className="text-xl font-medium text-white tracking-tight mb-1">{customer.fullName}</h2>
        {customer.email && (
          <p className="text-caption text-white/50 truncate w-full px-4">{customer.email}</p>
        )}
        
        <div className="flex items-center gap-3 mt-6">
          <Button className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 bg-transparent hover:bg-white/[0.04] transition-colors text-sm font-medium"> Actions <ChevronDown className="w-4 h-4 text-white/50" />
          </Button>
          <Button className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 bg-transparent hover:bg-white/[0.04] transition-colors text-sm font-medium"> View profile </Button> </div> </div> <div className="w-full h-px bg-white/10 my-6" />

      {/* Details List */}
      <div className="flex flex-col gap-4">
        <Button className="flex items-center gap-4 /70 group text-left transition-colors"> <Activity className="w-5 h-5 text-white/30 group-hover:text-white/70" />
          <span className="text-body">Add pronouns</span>
        </Button>
        
        <Button className="flex items-center gap-4 /70 group text-left transition-colors"> <Gift className="w-5 h-5 text-white/30 group-hover:text-white/70" />
          <span className="text-body">Add date of birth</span>
        </Button>
        
        <div className="flex items-center gap-4 text-white/50 text-left">
          <Calendar className="w-5 h-5 text-white/30" />
          <span className="text-body">Created {format(new Date(customer.createdAt || new Date()), "d MMM yyyy")}</span>
        </div>
      </div>

    </div>
  )
}
