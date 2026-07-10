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
      case "PREFERENCE": return { icon: User, color: "text-white/40", border: "border-white/20" }
      case "DEVELOPMENT": return { icon: Lightbulb, color: "text-adu-sky", border: "border-adu-sky" }
      case "CERTIFICATION": return { icon: GraduationCap, color: "text-emerald-400", border: "border-emerald-400" }
      case "INCIDENT": return { icon: ShieldAlert, color: "text-red-400", border: "border-red-400" }
      default: return { icon: AlertCircle, color: "text-white/40", border: "border-white/20" }
    }
  }

  return (
    <div className="bg-white/[0.01] rounded-[20px] border border-white/15 p-10">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-micro font-bold text-white/30 uppercase tracking-widest">Institutional Memory</h2>
        <Button className="text-micro font-bold /50 hover: uppercase tracking-widest flex items-center gap-2"> <Plus className="w-3 h-3" /> Add Memory
        </Button>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-white/40 text-sm">Loading memories...</div>
        ) : memories.length === 0 ? (
          <div className="text-white/40 text-sm">No memories recorded for this Team Member member yet.</div>
        ) : memories.map(memory => {
          const config = getCategoryConfig(memory.category)
          const Icon = config.icon

          return (
            <div key={memory.id} className={`p-4 border-l-2 ${config.border} bg-white/[0.02]`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className={`text-micro font-bold ${config.color} uppercase tracking-widest mb-1 flex items-center gap-1.5`}>
                    <Icon className="w-3 h-3" /> {memory.category} • {memory.importance}
                  </p>
                  <p className="text-body text-white font-medium mb-1">{memory.title}</p>
                  <p className="text-caption text-white/60">{memory.content}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
