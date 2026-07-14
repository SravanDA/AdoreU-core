"use client"

import { useState } from "react"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { addCustomerMemoryAction } from "../../actions/memory.actions"
import { toast } from "sonner"
import { Brain, AlertCircle, Heart, Star, Sparkles, MessageSquare, BriefcaseMedical } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Props {
  customerId: string
  onComplete?: () => void
  onCancel?: () => void
}

const CATEGORIES = [
  { value: "formula", label: "Formula", icon: Sparkles },
  { value: "preference", label: "Preference", icon: Heart },
  { value: "sensitivity", label: "Sensitivity", icon: BriefcaseMedical },
  { value: "appearance", label: "Appearance", icon: Star },
  { value: "hospitality", label: "Hospitality", icon: Heart },
  { value: "life_event", label: "Life Event", icon: Star },
  { value: "conversation", label: "Conversation", icon: MessageSquare },
  { value: "relationship", label: "Relationship", icon: Brain },
]

const IMPORTANCE_LEVELS = [
  { value: "critical", label: "Critical", desc: "Allergies, Medical, Major Risks", color: "text-adu-critical border-adu-critical/30 bg-adu-critical/10" },
  { value: "important", label: "Important", desc: "Formulas, Preferences, Core Traits", color: "text-adu-warning border-adu-warning/30 bg-adu-warning/10" },
  { value: "contextual", label: "Contextual", desc: "Events, Beverages, Conversations", color: "text-adu-periwinkle border-adu-periwinkle/30 bg-adu-periwinkle/10" },
]

export function MemoryCaptureForm({ customerId, onComplete, onCancel }: Props) {
  const [loading, setLoading] = useState(false)
  const [category, setCategory] = useState("preference")
  const [importance, setImportance] = useState("important")
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")

  async function handleSubmit() {
    if (!title || !content) {
      toast.error("Please provide both a title and content.")
      return
    }

    setLoading(true)
    const res = await addCustomerMemoryAction({
      customerId,
      category,
      importance,
      title,
      content,
    })

    if (res.success) {
      toast.success("Memory captured successfully")
      setTitle("")
      setContent("")
      onComplete?.()
    } else {
      toast.error(res.error || "Failed to save memory")
    }
    setLoading(false)
  }

  return (
    <div className="bg-adu-surface border border-adu-border rounded-[20px] overflow-hidden">
      <div className="bg-adu-background border-b border-adu-border p-4 shrink-0 flex items-center gap-3">
        <Brain className="w-5 h-5 text-adu-periwinkle" />
        <div>
          <h3 className="text-body font-semibold text-adu-text tracking-tight">Capture Memory</h3>
          <p className="text-micro text-adu-text-muted">Relationship Intelligence Layer</p>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Memory Quality Principle Reminder */}
        <div className="bg-adu-surface border border-adu-border p-3 rounded-[20px]">
          <div className="flex gap-2 items-start">
            <AlertCircle className="w-3.5 h-3.5 text-adu-text/30 shrink-0 mt-0.5" />
            <div>
              <p className="text-micro font-semibold uppercase tracking-wider text-adu-text-muted mb-1">Quality Principle</p>
              <p className="text-caption2 text-adu-text-secondary leading-relaxed">
                Does this memory help us: <span className="text-adu-text">Serve them better?</span> <span className="text-adu-text">Avoid a negative experience?</span> or <span className="text-adu-text">Make them feel remembered?</span> If no, do not capture it.
              </p>
            </div>
          </div>
        </div>

        {/* Category Selection */}
        <div>
          <label className="block text-micro font-semibold uppercase tracking-wider text-adu-text-muted mb-2">Category</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CATEGORIES.map(c => {
              const Icon = c.icon
              const isActive = category === c.value
              return (
                <Button
                  key={c.value}
                  onClick={() => setCategory(c.value)}
                  className={`flex items-center gap-2 px-3 py-2 border rounded-[20px] text-caption2 font-medium transition-colors ${isActive ? 'bg-adu-surface0 border-adu-border text-adu-text' : 'bg-transparent border-adu-border text-adu-text-secondary hover:bg-adu-surface-hover'}`}
                >
                  <Icon className="w-3.5 h-3.5" /> {c.label}
                </Button>
              )
            })}
          </div>
        </div>

        {/* Importance Selection */}
        <div>
          <label className="block text-micro font-semibold uppercase tracking-wider text-adu-text-muted mb-2">Importance</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {IMPORTANCE_LEVELS.map(i => {
              const isActive = importance === i.value
              return (
                <Button
                  key={i.value}
                  onClick={() => setImportance(i.value)}
                  className={`flex flex-col items-start px-3 py-2 border rounded-[20px] transition-all ${isActive ? i.color : 'bg-transparent border-adu-border text-adu-text-secondary hover:bg-adu-surface-hover'}`}
                >
                  <span className={`text-caption2 font-semibold uppercase tracking-wider ${isActive ? '' : 'text-adu-text-secondary'}`}>{i.label}</span>
                  <span className={`text-micro ${isActive ? 'opacity-80' : 'text-adu-text/30'} mt-0.5`}>{i.desc}</span>
                </Button>
              )
            })}
          </div>
        </div>

        {/* Inputs */}
        <div className="space-y-3">
          <div>
            <label className="block text-micro font-semibold uppercase tracking-wider text-adu-text-muted mb-1.5">Memory Title</label>
            <Input 
              placeholder="e.g. Preferred Beverage, Allergies, Upcoming Wedding"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-11 bg-adu-background border-adu-border rounded-[20px] text-caption placeholder:text-adu-text/20"
            />
          </div>
          <div>
            <label className="block text-micro font-semibold uppercase tracking-wider text-adu-text-muted mb-1.5">Content</label>
            <Textarea 
              placeholder="Detail the specific context..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[80px] bg-adu-background border-adu-border rounded-[20px] text-caption resize-y placeholder:text-adu-text/20 p-3"
            />
          </div>
        </div>
      </div>

      <div className="bg-adu-background border-t border-adu-border p-4 flex justify-end gap-3 shrink-0">
        {onCancel && (
          <Button 
            onClick={onCancel}
            className="text-caption2 font-medium /50 transition-colors"
          >
            Cancel
          </Button>
        )}
        <ActionButton 
          onClick={handleSubmit}
          disabled={loading || !title.trim() || !content.trim()}
          className="text-adu-background hover:bg-adu-surface-hover font-semibold text-caption disabled:opacity-50 disabled:cursor-not-allowed !"
        >
          {loading ? "Capturing..." : "Capture Memory"}
        </ActionButton>
      </div>
    </div>
  )
}
