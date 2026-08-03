"use client"

import { useState, useEffect } from "react"
import { CheckCircle2, Circle, ArrowRight, Loader2, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getCustomerCarePlansAction, completeCarePlanSessionAction } from "../actions/care-plan.actions"

interface CarePlanItem {
  id: string
  title: string
  description: string | null
  type: string
  status: string
}

interface CarePlan {
  id: string
  status: string
  expiresAt: string | null
  createdAt: string
  items: CarePlanItem[]
}

interface CarePlanCardProps {
  customerId: string
  initialPlan?: CarePlan | null
}

export function CarePlanCard({ customerId, initialPlan }: CarePlanCardProps) {
  const [plan, setPlan] = useState<CarePlan | null>(initialPlan || null)
  const [loading, setLoading] = useState(!initialPlan)
  const [completingId, setCompletingId] = useState<string | null>(null)

  useEffect(() => {
    if (!initialPlan) {
      loadPlans()
    }
  }, [customerId, initialPlan])

  const loadPlans = async () => {
    setLoading(true)
    const result = await getCustomerCarePlansAction(customerId)
    if (result.success && result.data.length > 0) {
      // Find first active plan, or just the most recent
      const active = result.data.find((p: any) => p.status === "active") || result.data[0]
      setPlan(active)
    }
    setLoading(false)
  }

  const handleCompleteSession = async (itemId: string, planId: string) => {
    setCompletingId(itemId)
    const result = await completeCarePlanSessionAction(planId, itemId)
    if (result.success) {
      await loadPlans()
    }
    setCompletingId(null)
  }

  if (loading) {
    return (
      <div className="border border-adu-border bg-adu-surface rounded-[20px] p-10 flex items-center justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-adu-text-muted" />
      </div>
    )
  }

  if (!plan || plan.items.length === 0) {
    return (
      <div className="border border-dashed border-adu-border p-10 bg-adu-surface/30 rounded-[24px] flex flex-col items-center justify-center text-center transition-colors hover:bg-adu-surface/50">
        <div className="w-12 h-12 rounded-full bg-adu-surface-hover border border-adu-border flex items-center justify-center mb-4 text-adu-text/20 ">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <p className="text-body font-medium text-adu-text-muted tracking-tight">No active care plan</p>
        <p className="text-caption2 text-adu-text/40 mt-1 mb-6 max-w-[200px] leading-relaxed">Create a structured journey for this guest's goals.</p>
        <Button variant="ghost" className="h-9 px-6 rounded-full bg-adu-surface hover:bg-adu-surface-hover text-micro uppercase tracking-wider font-semibold text-adu-text transition-all border border-adu-border/60"> 
          Create Plan 
        </Button> 
      </div> 
    ); 
  } 
  
  const completedCount = plan.items.filter(i => i.status === "COMPLETED").length; 
  const totalCount = plan.items.length; 
  const nextItem = plan.items.find(i => i.status !== "COMPLETED"); 
  
  return ( 
    <div className="border border-adu-border bg-adu-surface rounded-[20px] p-6 relative overflow-hidden"> 
      <div className="absolute top-0 left-0 w-1 h-full bg-adu-periwinkle" />
      
      <div className="flex items-start justify-between mb-6 pl-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-body1 font-medium text-adu-text tracking-tight">Active Care plan</h3>
            {plan.status === "completed" && (
              <span className="px-2 py-0.5 rounded-full bg-adu-positive/10 text-adu-positive text-micro uppercase tracking-widest font-semibold">Completed</span>
            )}
            {plan.status === "expired" && (
              <span className="px-2 py-0.5 rounded-full bg-adu-critical/10 text-adu-critical text-micro uppercase tracking-widest font-semibold">Expired</span>
            )}
          </div>
          <p className="text-micro font-semibold uppercase tracking-widest text-adu-periwinkle flex items-center gap-2">
            {completedCount} of {totalCount} Steps Completed
            {plan.expiresAt && (
              <span className="text-adu-text/40 flex items-center gap-1 normal-case tracking-normal">
                <Calendar className="w-3 h-3" />
                Expires {new Date(plan.expiresAt).toLocaleDateString()}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="pl-3 space-y-4 mb-6">
        {plan.items.slice(0, 5).map((item) => {
          const isCompleted = item.status === "COMPLETED"
          const isNext = item.id === nextItem?.id && plan.status === "active"
          const isCompleting = completingId === item.id
          
          return (
            <div key={item.id} className={`flex items-start justify-between gap-3 ${isCompleted ? 'opacity-50' : ''}`}>
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-adu-positive" />
                  ) : isNext ? (
                    <ArrowRight className="w-4 h-4 text-adu-periwinkle" />
                  ) : (
                    <Circle className="w-4 h-4 text-adu-text/20" />
                  )}
                </div>
                <div>
                  <p className={`text-caption ${isNext ? 'text-adu-text font-medium' : 'text-adu-text-secondary'}`}>
                    {item.title}
                  </p>
                  {item.description && isNext && (
                    <p className="text-micro text-adu-text-muted mt-1">{item.description}</p>
                  )}
                </div>
              </div>
              {isNext && (
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="h-7 text-micro"
                  disabled={isCompleting}
                  onClick={() => handleCompleteSession(item.id, plan.id)}
                >
                  {isCompleting ? <Loader2 className="w-3 h-3 animate-spin" /> : "Complete"}
                </Button>
              )}
            </div>
          )
        })}
        {plan.items.length > 5 && (
          <p className="text-micro text-adu-text/30 pl-7">+{plan.items.length - 5} more steps</p>
        )}
      </div>

      <div className="pl-3 pt-4 border-t border-adu-border">
        <Button className="w-full text-micro uppercase tracking-wider font-semibold hover:opacity-90 transition-colors">
          View Full plan
        </Button>
      </div>
    </div>
  )
}
