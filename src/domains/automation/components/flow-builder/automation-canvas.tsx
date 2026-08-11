"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Play, MessageCircle, Clock, Gift, Zap, ArrowDown, CheckCircle2 } from "lucide-react"

export function AutomationCanvas() {
  const [nodes, setNodes] = useState([
    { id: 1, type: "trigger", title: "First Appointment Completed", icon: Zap, color: "bg-adu-warning/10 text-adu-warning" },
    { id: 2, type: "action", title: "Send WhatsApp Message", detail: "Thank you + Review Link", icon: MessageCircle, color: "bg-adu-accent/10 text-adu-accent" },
    { id: 3, type: "delay", title: "Wait 14 Days", icon: Clock, color: "bg-adu-surface text-adu-text-secondary" },
    { id: 4, type: "action", title: "Send Rebooking Offer", detail: "10% off next visit", icon: Gift, color: "bg-adu-accent/10 text-adu-accent" }
  ])

  return (
    <div className="flex-1 bg-adu-surface-hover rounded-[12px] border border-adu-border relative overflow-hidden flex flex-col">
      <div className="h-8 border-b border-adu-border bg-adu-surface flex items-center justify-between px-6">
        <div className="font-medium text-adu-text">Welcome New Client Flow</div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-10 text-xs rounded-full">Test Flow</Button>
          <Button className="h-10 text-xs bg-adu-periwinkle hover:bg-adu-periwinkle/90 text-white rounded-full flex gap-1.5">
            <Play className="w-3 h-3 fill-current" /> Publish
          </Button>
        </div>
      </div>

      <div className="flex-1 p-10 overflow-y-auto flex flex-col items-center">
        {nodes.map((node, i) => (
          <div key={node.id} className="flex flex-col items-center w-full max-w-sm">
            <div className="bg-adu-surface border border-adu-border rounded-[12px] p-4 w-full shadow-subtle hover:border-adu-periwinkle/50 transition-colors cursor-pointer group">
              <div className="flex gap-4 items-center">
                <div className={`w-5 h-5 rounded-xl flex items-center justify-center shrink-0 ${node.color}`}>
                  <node.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-medium text-adu-text/40 uppercase tracking-tight mb-1">{node.type}</div>
                  <div className="text-sm font-medium text-adu-text">{node.title}</div>
                  {node.detail && <div className="text-xs text-adu-text/60 mt-0.5">{node.detail}</div>}
                </div>
              </div>
            </div>
            
            {i < nodes.length - 1 && (
              <div className="py-3 text-adu-text-muted">
                <ArrowDown className="w-5 h-5" />
              </div>
            )}
          </div>
        ))}

        <div className="mt-8 flex gap-3">
          <Button variant="outline" className="rounded-full border-dashed border-adu-border bg-transparent hover:bg-adu-surface text-adu-text/60 hover:text-adu-text">
            + Add Action
          </Button>
          <Button variant="outline" className="rounded-full border-dashed border-adu-border bg-transparent hover:bg-adu-surface text-adu-text/60 hover:text-adu-text">
            + Add Delay
          </Button>
        </div>
      </div>
      
      <div className="absolute bottom-6 right-6 bg-adu-surface border border-adu-border rounded-xl p-4 shadow-subtle-2 w-64">
        <h4 className="text-xs font-medium uppercase tracking-tight text-adu-text/40 mb-3">Performance (Last 30 days)</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-adu-text/60">Triggered</span>
            <span className="font-medium text-adu-text">142</span>
          </div>
          <div className="flex justify-between">
            <span className="text-adu-text/60">Converted (Rebooked)</span>
            <span className="font-medium text-adu-success flex gap-1 items-center">
              <CheckCircle2 className="w-3 h-3" /> 89
            </span>
          </div>
          <div className="flex justify-between border-t border-adu-border pt-2">
            <span className="text-adu-text/60">Conversion Rate</span>
            <span className="font-medium text-adu-text">62.6%</span>
          </div>
        </div>
      </div>
    </div>
  )
}
