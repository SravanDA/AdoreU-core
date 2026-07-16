"use client"

import { CheckCircle2, Circle, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface CarePlanItem {
  id: string
  title: string
  description: string | null
  type: string
  status: string
}

interface CarePlan {
  id: string
  items: CarePlanItem[]
  createdAt: Date
}

interface CarePlanCardProps {
  plan: CarePlan | null
}

export function CarePlanCard({ plan }: CarePlanCardProps) {
  if (!plan || plan.items.length === 0) {
    return (
      <div className="border border-dashed border-adu-border p-10 bg-adu-surface/30 rounded-[24px] flex flex-col items-center justify-center text-center transition-colors hover:bg-adu-surface/50">
        <div className="w-12 h-12 rounded-full bg-adu-surface-hover border border-adu-border flex items-center justify-center mb-4 text-adu-text/20 shadow-sm">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <p className="text-body font-medium text-adu-text-muted tracking-tight">No active care plan</p>
        <p className="text-caption2 text-adu-text/40 mt-1 mb-6 max-w-[200px] leading-relaxed">Create a structured journey for this guest's goals.</p>
        <Button className="h-9 px-6 rounded-full bg-adu-surface hover:bg-adu-surface-hover text-micro uppercase tracking-wider font-semibold text-adu-text transition-all border border-adu-border/60"> 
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
          <h3 className="text-body1 font-medium text-adu-text tracking-tight mb-1">Active Care plan</h3>
          <p className="text-micro font-semibold uppercase tracking-widest text-adu-periwinkle">
            {completedCount} of {totalCount} Steps Completed
          </p>
        </div>
      </div>

      <div className="pl-3 space-y-4 mb-6">
        {plan.items.slice(0, 3).map((item, idx) => {
          const isCompleted = item.status === "COMPLETED"
          const isNext = item.id === nextItem?.id
          
          return (
            <div key={item.id} className={`flex items-start gap-3 ${isCompleted ? 'opacity-50' : ''}`}>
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
          )
        })}
        {plan.items.length > 3 && (
          <p className="text-micro text-adu-text/30 pl-7">+{plan.items.length - 3} more steps</p>
        )}
      </div>

      <div className="pl-3 pt-4 border-t border-adu-border">
        <Button className="w-full text-micro uppercase tracking-wider font-semibold hover:bg-gray-200 transition-colors !">
          View Full plan
        </Button>
      </div>
    </div>
  )
}
