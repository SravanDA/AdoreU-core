"use client"

import { useState, useEffect } from "react"
import { AlertCircle, Plus, Sparkles, User, Lightbulb, ShieldAlert, GraduationCap } from "lucide-react"
import { listStaffMemoriesAction } from "../actions/team.actions"
import { Button } from "@/components/ui/button"

interface Props {
  staffId: string
}

export function StaffMemoryPanel({ staffId }: Props) {
  const [memories, setMemories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const res = await listStaffMemoriesAction(staffId)
      if (res.success) {
        setMemories(res.data)
      }
      setLoading(false)
    }
    load()
  }, [staffId])

  const getCategoryConfig = (category: string) => {
    switch (category) {
      case "STRENGTH": return { icon: Sparkles, color: "text-adu-periwinkle", border: "border-adu-periwinkle" }
      case "PREFERENCE": return { icon: User, color: "text-adu-text-muted", border: "border-adu-border" }
      case "DEVELOPMENT": return { icon: Lightbulb, color: "text-adu-sky", border: "border-adu-sky" }
      case "CERTIFICATION": return { icon: GraduationCap, color: "text-adu-success/70", border: "border-adu-success" }
      case "INCIDENT": return { icon: ShieldAlert, color: "text-adu-critical/70", border: "border-adu-critical" }
      default: return { icon: AlertCircle, color: "text-adu-text-muted", border: "border-adu-border" }
    }
  }

  return (
    <div className="bg-adu-surface rounded-[12px] border border-adu-border p-10">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-micro font-medium text-adu-text/30 uppercase tracking-tight">Institutional Memory</h2>
        <Button className="text-micro font-medium /50 hover: uppercase tracking-tight flex items-center gap-2"> <Plus className="w-3 h-3" /> Add Memory
        </Button>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-adu-text-muted text-sm">Loading memories...</div>
        ) : memories.length === 0 ? (
          <div className="text-adu-text-muted text-sm">No memories recorded for this Team Member member yet.</div>
        ) : memories.map(memory => {
          const config = getCategoryConfig(memory.category)
          const Icon = config.icon

          return (
            <div key={memory.id} className={`p-4 border-l-2 ${config.border} bg-adu-surface`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className={`text-micro font-medium ${config.color} uppercase tracking-tight mb-1 flex items-center gap-1.5`}>
                    <Icon className="w-3 h-3" /> {memory.category} • {memory.importance}
                  </p>
                  <p className="text-body text-adu-text font-medium mb-1">{memory.title}</p>
                  <p className="text-caption text-adu-text-secondary">{memory.content}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
