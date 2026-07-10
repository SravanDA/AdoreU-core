"use client"

import { useState, useEffect } from "react"
import { getCustomerMemoriesAction } from "@/domains/guest/actions/memory.actions"
import { MemoryCaptureForm } from "@/domains/guest/components/memory/memory-capture-form"
import { Brain, AlertTriangle, Sparkles, MessageSquare, Plus, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Props {
  customerId: string | null
}

const IMPORTANCE_COLORS: Record<string, string> = {
  critical: "border-adu-critical text-adu-critical bg-adu-critical/5",
  important: "border-adu-warning/50 text-adu-warning bg-adu-warning/5",
  contextual: "border-adu-periwinkle/30 text-adu-periwinkle bg-adu-periwinkle/5",
}

export function MemoryPanel({ customerId }: Props) {
  const [memories, setMemories] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showCapture, setShowCapture] = useState(false)

  useEffect(() => {
    if (customerId) {
      loadMemories()
    }
  }, [customerId])

  async function loadMemories() {
    if (!customerId) return
    setLoading(true)
    const res = await getCustomerMemoriesAction(customerId)
    if (res.success) {
      // Sort by importance internally
      const sorted = (res.data as any[]).sort((a, b) => {
        const order: Record<string, number> = { critical: 1, important: 2, contextual: 3 }
        return (order[a.importance] || 99) - (order[b.importance] || 99)
      })
      setMemories(sorted)
    }
    setLoading(false)
  }

  if (!customerId) return null

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-body font-semibold text-white flex items-center gap-2 tracking-tight">
          <Brain className="w-4 h-4 text-white/50" />Guest</h3>
        <Button 
          onClick={() => setShowCapture(!showCapture)}
          className="text-caption2 text-white/50 hover:text-white flex items-center gap-1.5 transition-colors"
        >
          {showCapture ? "Cancel" : <><Plus className="w-3.5 h-3.5" /> Capture Memory</>}
        </Button>
      </div>

      {showCapture && (
        <div className="mb-6 animate-in slide-in-from-top-2 fade-in duration-200">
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
        <div className="h-20 flex items-center justify-center">
          <div className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white/60 animate-spin" />
        </div>
      ) : memories.length === 0 ? (
        <div className="border border-dashed border-white/15 p-6 flex flex-col items-center justify-center text-center">
          <Brain className="w-8 h-8 text-white/10 mb-2" />
          <p className="text-caption text-white/40">No active memories.</p>
          <p className="text-micro text-white/30 mt-1">Capture formulas, preferences, and conversations.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {memories.map(memory => {
            const isCritical = memory.importance === "critical"
            const isImportant = memory.importance === "important"
            
            return (
              <div 
                key={memory.id} 
                className={`p-4 border rounded-[20px] ${IMPORTANCE_COLORS[memory.importance] || "border-white/15 bg-white/[0.02]"}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {isCritical && <AlertTriangle className="w-4 h-4" />}
                    {memory.category === "formula" && <Sparkles className="w-3.5 h-3.5" />}
                    {memory.category === "conversation" && <MessageSquare className="w-3.5 h-3.5" />}
                    
                    <h4 className={`text-caption font-bold uppercase tracking-wider ${isCritical ? "" : isImportant ? "text-white/90" : "text-white/70"}`}>
                      {memory.title}
                    </h4>
                  </div>
                  <span className="text-micro font-semibold uppercase tracking-widest opacity-50 px-2 py-0.5 border border-current rounded-[20px]">
                    {memory.category}
                  </span>
                </div>
                
                <p className={`text-caption leading-relaxed ${isCritical ? "opacity-90 font-medium" : "opacity-70"}`}>
                  {memory.content}
                </p>

                {memory.expiresAt && (
                  <div className="mt-3 flex items-center gap-1.5 opacity-50">
                    <Clock className="w-3 h-3" />
                    <span className="text-micro uppercase tracking-wider font-medium">
                      Expires {new Date(memory.expiresAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
