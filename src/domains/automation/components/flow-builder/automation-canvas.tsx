"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Play, MessageCircle, Clock, Gift, Zap, ArrowDown, CheckCircle2 } from "lucide-react"

export function AutomationCanvas() {
  const [nodes, setNodes] = useState([
    { id: 1, type: "trigger", title: "First Appointment Completed", icon: Zap, color: "bg-amber-100 text-amber-600" },
    { id: 2, type: "action", title: "Send WhatsApp Message", detail: "Thank you + Review Link", icon: MessageCircle, color: "bg-blue-100 text-blue-600" },
    { id: 3, type: "delay", title: "Wait 14 Days", icon: Clock, color: "bg-slate-100 text-slate-600" },
    { id: 4, type: "action", title: "Send Rebooking Offer", detail: "10% off next visit", icon: Gift, color: "bg-purple-100 text-purple-600" }
  ])

  return (
    <div className="flex-1 bg-[#F9F9F9] rounded-[24px] border border-[#E5E5E5] relative overflow-hidden flex flex-col">
      <div className="h-14 border-b border-[#E5E5E5] bg-white flex items-center justify-between px-6">
        <div className="font-medium text-[#0A0A0A]">Welcome New Client Flow</div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-8 text-xs rounded-lg">Test Flow</Button>
          <Button className="h-8 text-xs bg-adu-periwinkle hover:bg-adu-periwinkle/90 text-white rounded-lg flex gap-1.5">
            <Play className="w-3 h-3 fill-current" /> Publish
          </Button>
        </div>
      </div>

      <div className="flex-1 p-10 overflow-y-auto flex flex-col items-center">
        {nodes.map((node, i) => (
          <div key={node.id} className="flex flex-col items-center w-full max-w-sm">
            <div className="bg-white border border-[#E5E5E5] rounded-[20px] p-4 w-full shadow-sm hover:border-adu-periwinkle/50 transition-colors cursor-pointer group">
              <div className="flex gap-4 items-center">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${node.color}`}>
                  <node.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-[#0A0A0A]/40 uppercase tracking-widest mb-1">{node.type}</div>
                  <div className="text-sm font-medium text-[#0A0A0A]">{node.title}</div>
                  {node.detail && <div className="text-xs text-[#0A0A0A]/60 mt-0.5">{node.detail}</div>}
                </div>
              </div>
            </div>
            
            {i < nodes.length - 1 && (
              <div className="py-3 text-[#E5E5E5]">
                <ArrowDown className="w-5 h-5" />
              </div>
            )}
          </div>
        ))}

        <div className="mt-8 flex gap-3">
          <Button variant="outline" className="rounded-xl border-dashed border-[#E5E5E5] bg-transparent hover:bg-white text-[#0A0A0A]/60 hover:text-[#0A0A0A]">
            + Add Action
          </Button>
          <Button variant="outline" className="rounded-xl border-dashed border-[#E5E5E5] bg-transparent hover:bg-white text-[#0A0A0A]/60 hover:text-[#0A0A0A]">
            + Add Delay
          </Button>
        </div>
      </div>
      
      <div className="absolute bottom-6 right-6 bg-white border border-[#E5E5E5] rounded-2xl p-4 shadow-lg w-64">
        <h4 className="text-xs font-bold uppercase tracking-widest text-[#0A0A0A]/40 mb-3">Performance (Last 30 days)</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-[#0A0A0A]/60">Triggered</span>
            <span className="font-medium text-[#0A0A0A]">142</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#0A0A0A]/60">Converted (Rebooked)</span>
            <span className="font-medium text-green-600 flex gap-1 items-center">
              <CheckCircle2 className="w-3 h-3" /> 89
            </span>
          </div>
          <div className="flex justify-between border-t border-[#E5E5E5] pt-2">
            <span className="text-[#0A0A0A]/60">Conversion Rate</span>
            <span className="font-bold text-[#0A0A0A]">62.6%</span>
          </div>
        </div>
      </div>
    </div>
  )
}
