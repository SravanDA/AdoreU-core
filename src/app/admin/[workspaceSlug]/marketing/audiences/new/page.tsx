"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { createAudienceAction, evaluatePreviewAction } from "@/domains/customers/actions/segmentation.actions"
import { AudienceRuleGroup } from "@/domains/customers/services/segmentation.service"
import { AudienceBuilder } from "@/domains/customers/components/audience-builder"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { ArrowLeft, Save, Play } from "lucide-react"
import Link from "next/link"

export default function NewAudiencePage() {
  const router = useRouter()
  const params = useParams()
  const workspaceSlug = params.workspaceSlug as string

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [rules, setRules] = useState<AudienceRuleGroup>({
    type: "AND",
    rules: []
  })
  
  const [previewCustomers, setPreviewCustomers] = useState<any[]>([])
  const [isPreviewing, setIsPreviewing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const handlePreview = async () => {
    setIsPreviewing(true)
    const res = await evaluatePreviewAction(rules)
    setIsPreviewing(false)
    if (res.success && res.data) {
      setPreviewCustomers(res.data)
      toast.success(`Found ${res.data.length} customers matching criteria.`)
    } else {
      toast.error(res.error || "Failed to preview")
    }
  }

  const handleSave = async () => {
    if (!name) return toast.error("Please enter a name")
    
    setIsSaving(true)
    const res = await createAudienceAction(name, description, rules)
    setIsSaving(false)
    
    if (res.success) {
      toast.success("Audience created!")
      router.push(`/admin/${workspaceSlug}/marketing/audiences`)
    } else {
      toast.error(res.error || "Failed to create audience")
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center gap-4 border-b border-adu-border pb-6">
        <Link href={`/admin/${workspaceSlug}/marketing/audiences`}>
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="w-5 h-5 text-adu-text-secondary" />
          </Button>
        </Link>
        <div>
          <h1 className="text-h4 text-adu-text">Create Audience</h1>
          <p className="text-body text-adu-text-secondary">Define rules to segment your customers.</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <Button variant="outline" onClick={handlePreview} disabled={isPreviewing} className="gap-2">
            <Play className="w-4 h-4" />
            Preview Matches
          </Button>
          <Button onClick={handleSave} disabled={isSaving || !name} className="gap-2">
            <Save className="w-4 h-4" />
            Save Audience
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-adu-surface border border-adu-border rounded-xl p-6 space-y-4">
          <h2 className="text-subtitle1 font-semibold text-adu-text">Details</h2>
          <div className="space-y-2">
            <label className="text-subtitle2 text-adu-text">Audience Name</label>
            <Input 
              value={name} 
              onChange={e => setName(e.target.value)} 
              placeholder="e.g. VIP Customers, Sleeping Beauties, etc."
            />
          </div>
          <div className="space-y-2">
            <label className="text-subtitle2 text-adu-text">Description</label>
            <Textarea 
              value={description} 
              onChange={e => setDescription(e.target.value)} 
              placeholder="Internal note about this segment..."
            />
          </div>
        </div>

        <div className="bg-adu-surface border border-adu-border rounded-xl p-6 space-y-4">
          <h2 className="text-subtitle1 font-semibold text-adu-text">Rules</h2>
          <AudienceBuilder value={rules} onChange={setRules} />
        </div>

        {previewCustomers.length > 0 && (
          <div className="bg-adu-surface border border-adu-border rounded-xl p-6 space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-subtitle1 font-semibold text-adu-text">
              Preview Results ({previewCustomers.length})
            </h2>
            <div className="space-y-2">
              {previewCustomers.slice(0, 10).map(c => (
                <div key={c.id} className="flex justify-between items-center py-2 border-b border-adu-border/50 last:border-0">
                  <div className="font-medium text-adu-text">{c.fullName}</div>
                  <div className="text-caption1 text-adu-text-secondary flex gap-4">
                    <span>Visits: {c.totalVisits}</span>
                    <span>LTV: ${c.lifetimeValue?.toString() || "0"}</span>
                  </div>
                </div>
              ))}
              {previewCustomers.length > 10 && (
                <p className="text-caption1 text-adu-text-secondary text-center pt-2">
                  And {previewCustomers.length - 10} more...
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
