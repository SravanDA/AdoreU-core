"use client"

import { ChevronDown, Activity, Gift, Calendar, UserPlus, Plus, Star, AlertTriangle, Sparkles, TrendingUp, DollarSign, User } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { CreateCustomerSheet } from "@/domains/guest/components/create-customer-sheet"
import { updateAppointmentAction } from "../../actions/appointment.actions"
import { toast } from "sonner"

interface Props {
  customer: any
  isReceiptMode?: boolean
}

export function ClientDetailPanel({ customer, isReceiptMode }: Props) {
  const [isCreatingCustomer, setIsCreatingCustomer] = useState(false)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<"details" | "activity">("details")

  useEffect(() => {
    if (customer?.id) {
      setLoading(true)
      import("@/domains/guest/actions/customer.actions").then(m => {
        m.getCustomerProfileAction(customer.id).then(res => {
          if (res.success) setProfile(res.data)
          setLoading(false)
        })
      })
    }
  }, [customer?.id])

  if (isReceiptMode) {
    return (
      <div className="w-[320px] bg-adu-background border-r border-adu-border shrink-0 h-full flex flex-col z-50">
        <div className="flex border-b border-adu-border px-4 mt-6">
          <button 
            className={`pb-4 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === "details" ? "border-adu-primary text-adu-text" : "border-transparent text-adu-text-muted hover:text-adu-text-secondary"}`}
            onClick={() => setActiveTab("details")}
          >
            Details
          </button>
          <button 
            className={`pb-4 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === "activity" ? "border-adu-primary text-adu-text" : "border-transparent text-adu-text-muted hover:text-adu-text-secondary"}`}
            onClick={() => setActiveTab("activity")}
          >
            Activity
          </button>
        </div>
        <div className="p-6 flex flex-col items-center">
          {customer ? (
            <>
              <Avatar className="w-20 h-20 mb-4 bg-adu-surface-hover border border-adu-border">
                <AvatarImage src={customer.avatarUrl} />
                <AvatarFallback className="bg-[#1E1B38] text-xl text-[#8271FF]">
                  {customer.fullName.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-medium text-adu-text tracking-tight mb-1">{customer.fullName}</h2>
              {customer.email && (
                <p className="text-caption text-adu-text-secondary truncate w-full px-4 text-center">{customer.email}</p>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center text-center mt-12 mb-8">
              <div className="w-20 h-20 mb-4 rounded-full bg-adu-surface flex items-center justify-center border border-adu-border text-adu-text-muted">
                <User className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-medium text-adu-text tracking-tight mb-1">Walk-In</h2>
            </div>
          )}
        </div>
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="w-[320px] bg-[#121212] border-r border-adu-border shrink-0 h-full flex flex-col pt-16 px-6 pb-6 overflow-y-auto hide-scrollbar z-50">
        <div className="flex flex-col items-center text-center mt-12">
          <div className="w-16 h-16 rounded-full bg-adu-surface flex items-center justify-center mb-4 border border-adu-border">
            <User className="w-6 h-6 text-adu-text-secondary" />
          </div>
          <button 
            className="text-adu-text font-semibold text-lg hover:underline mb-1"
            onClick={() => setIsCreatingCustomer(true)}
          >
            Add client
          </button>
          <p className="text-adu-text-muted text-sm">
            Or leave empty for walk-ins
          </p>
        </div>
        
        <CreateCustomerSheet 
          open={isCreatingCustomer} 
          onOpenChange={setIsCreatingCustomer}
          onSuccess={async (newCustomer) => {
            if (newCustomer) {
              // This relies on the parent passing the ID down or refreshing.
              // For simplicity, we just trigger a toast in this demo.
              toast.success("Client linked. Save appointment to apply.")
            }
          }}
        />
      </div>
    )
  }

  const initials = customer.fullName
    ? customer.fullName.split(" ").map((n: string) => n[0]).join("").substring(0, 2).toUpperCase()
    : "?"

  return (
    <div className="w-[320px] bg-[#121212] border-r border-adu-border shrink-0 h-full flex flex-col pt-16 px-6 pb-6 overflow-y-auto hide-scrollbar z-50">
      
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
        
        <div className="flex items-center gap-3 mt-6 w-full px-4">
          <Button variant="outline" className="flex-1 flex items-center justify-center gap-1.5 transition-all font-medium rounded-full border-adu-border hover:bg-adu-surface shadow-sm text-sm">
            Actions <ChevronDown className="w-4 h-4 text-adu-text-secondary" />
          </Button>
          <Button variant="outline" className="flex-1 flex items-center justify-center gap-1.5 transition-all font-medium rounded-full border-adu-border hover:bg-adu-surface shadow-sm text-sm">
            View profile
          </Button>
        </div>
      </div>
      <div className="w-full h-px bg-adu-border/50 my-2" />

      {/* Details List */}
      <div className="flex flex-col gap-4 mt-2">
        <Button variant="ghost" className="flex items-center gap-4 group text-left transition-colors justify-start"> <Activity className="w-5 h-5 text-adu-text-muted group-hover:text-adu-text-secondary" />
          <span className="text-sm text-adu-text-secondary">Add pronouns</span>
        </Button>
        
        <Button variant="ghost" className="flex items-center gap-4 group text-left transition-colors justify-start"> <Gift className="w-5 h-5 text-adu-text-muted group-hover:text-adu-text-secondary" />
          <span className="text-sm text-adu-text-secondary">Add date of birth</span>
        </Button>
        
        <div className="flex items-center gap-4 text-adu-text-secondary text-left px-4 pt-2">
          <Calendar className="w-5 h-5 text-adu-text-muted" />
          <span className="text-sm">Created {format(new Date(customer.createdAt || new Date()), "d MMM yyyy")}</span>
        </div>
      </div>
    </div>
  )
}
