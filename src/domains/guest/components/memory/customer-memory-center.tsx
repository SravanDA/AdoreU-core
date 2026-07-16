"use client"

import { useState, useEffect } from "react"
import { getCustomerMemoriesAction } from "@/domains/guest/actions/memory.actions"
import { MemoryCaptureForm } from "./memory-capture-form"
import { Brain, AlertTriangle, Sparkles, MessageSquare, Plus, Clock, Heart, Star, BriefcaseMedical } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Props {
  customerId: string
}

const IMPORTANCE_COLORS: Record<string, string> = {
  critical: "border-adu-critical/30 text-adu-critical bg-adu-critical/5",
  important: "border-adu-warning/30 text-adu-warning bg-adu-warning/5",
  contextual: "border-adu-periwinkle/30 text-adu-periwinkle bg-adu-periwinkle/5",
}

export function CustomerMemoryCenter({ customerId }: Props) {
  const [memories, setMemories] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showCapture, setShowCapture] = useState(false)

  useEffect(() => {
    loadMemories()
  }, [customerId])

  async function loadMemories() {
    setLoading(true)
    const res = await getCustomerMemoriesAction(customerId)
    if (res.success) {
      setMemories(res.data as any[])
    }
    setLoading(false)
  }

  // Memory Health Calculation
  const healthScore = calculateHealth(memories)

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 border-b border-adu-border pb-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div>
            <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-1">Guest</h3>
            <p className="text-caption text-adu-text-secondary">Relationship Intelligence Layer</p>
          </div>
          {healthScore && (
            <span className={`text-micro font-semibold uppercase tracking-widest px-2.5 py-1 border rounded-[20px] self-start md:self-center md:ml-4 ${healthScore.color}`}>
              {healthScore.label} Memory
            </span>
          )}
        </div>
        <div className="flex items-center">
          <Button 
            onClick={() => setShowCapture(!showCapture)}
            className="text-micro font-semibold uppercase tracking-wider text-adu-text hover:bg-adu-surface-hover flex items-center gap-2 transition-colors bg-adu-surface px-5 h-10 border border-adu-border"
          >
            {showCapture ? "Cancel" : <><Plus className="w-3.5 h-3.5" /> Capture Memory</>}
          </Button>
        </div>
      </div>

      {showCapture && (
        <div className="mb-8 animate-in slide-in-from-top-2 fade-in duration-200">
          <MemoryCaptureForm 
            customerId={customerId} 
            onComplete={() => {
              setShowCapture(false)
              loadMemories()
            }}
            onCancel={() => setShowCapture(false)}
          />
        </div>
      )}

      {loading ? (
        <div className="h-32 flex items-center justify-center border border-adu-border bg-adu-surface">
          <div className="w-5 h-5 rounded-full border-2 border-adu-border border-t-white/60 animate-spin" />
        </div>
      ) : memories.length === 0 ? (
        <div className="border border-dashed border-adu-border p-10 flex flex-col items-center justify-center text-center bg-adu-surface/30 rounded-[24px] transition-colors hover:bg-adu-surface/50">
          <div className="w-12 h-12 rounded-full bg-adu-surface-hover border border-adu-border flex items-center justify-center mb-4 shadow-sm">
            <Brain className="w-5 h-5 text-adu-text/20" />
          </div>
          <p className="text-body font-medium text-adu-text-muted tracking-tight">No institutional memory captured</p>
          <p className="text-caption2 text-adu-text/40 mt-1 max-w-[280px] leading-relaxed">Use the Capture Memory button to log preferences, formulas, or sensitivities.</p>
        </div>
      ) : (
        <div className="space-y-8">
          <MemoryGroup title="Critical Sensitivities" importance="critical" memories={memories} icon={<AlertTriangle className="w-4 h-4 text-adu-critical" />} />
          <MemoryGroup title="Important Intelligence" importance="important" memories={memories} icon={<Brain className="w-4 h-4 text-adu-warning" />} />
          <MemoryGroup title="Contextual Conversation" importance="contextual" memories={memories} icon={<MessageSquare className="w-4 h-4 text-adu-periwinkle" />} />
        </div>
      )}
    </div>
  )
}

function MemoryGroup({ title, importance, memories, icon }: { title: string, importance: string, memories: any[], icon: any }) {
  const filtered = memories.filter(m => m.importance === importance)
  if (filtered.length === 0) return null

  return (
    <div>
      <h4 className="text-caption2 font-semibold text-adu-text-muted uppercase tracking-widest mb-4 flex items-center gap-2">
        {icon} {title}
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(memory => (
          <div key={memory.id} className={`p-5 border rounded-[20px] bg-adu-surface ${IMPORTANCE_COLORS[memory.importance]}`}>
            <div className="flex items-start justify-between mb-3">
              <h5 className="text-body font-semibold tracking-tight">{memory.title}</h5>
              <span className="text-micro font-semibold uppercase tracking-widest opacity-60 px-2 py-0.5 border border-current rounded-[20px]">
                {memory.category}
              </span>
            </div>
            <p className="text-body opacity-80 leading-relaxed mb-3">
              {memory.content}
            </p>
            <div className="flex justify-between items-center opacity-40 mt-auto pt-3 border-t border-current">
              <span className="text-micro uppercase tracking-widest font-medium">
                {new Date(memory.createdAt).toLocaleDateString()}
              </span>
              {memory.expiresAt && (
                <span className="text-micro uppercase tracking-widest font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Expires {new Date(memory.expiresAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function calculateHealth(memories: any[]) {
  if (memories.length === 0) return { label: "Unknown", color: "text-adu-text-muted border-adu-border" }
  
  const hasFormula = memories.some(m => m.category === "formula")
  const hasCritical = memories.some(m => m.importance === "critical")
  const recentMemories = memories.filter(m => new Date(m.createdAt).getTime() > Date.now() - 90 * 24 * 60 * 60 * 1000).length
  
  if (memories.length >= 8 && hasFormula && recentMemories >= 2) {
    return { label: "Excellent", color: "text-adu-positive border-adu-positive/30" }
  }
  
  if (memories.length >= 3) {
    return { label: "Good", color: "text-adu-sky border-adu-sky/30" }
  }
  
  return { label: "Weak", color: "text-adu-warning border-adu-warning/30" }
}
