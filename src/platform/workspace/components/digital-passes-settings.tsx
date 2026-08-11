"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, Loader2, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet"
import { ImageUpload } from "@/components/ui/image-upload"
import { EmptyState } from "@/components/ui/empty-state"
import { listAssetTemplatesAction, createAssetTemplateAction, deleteAssetTemplateAction } from "@/platform/workspace/actions/asset-template.actions"
import { useWorkspace } from "@/lib/workspace-context"

type AssetType = "membership" | "gift_card" | "package"

const TABS: { id: AssetType, label: string }[] = [
  { id: "membership", label: "Memberships" },
  { id: "gift_card", label: "Gift Vouchers" },
  { id: "package", label: "Packages" },
]

export function DigitalPassesSettings() {
  const { workspace } = useWorkspace()
  const [activeTab, setActiveTab] = useState<AssetType>("membership")
  const [templates, setTemplates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const [newTemplateName, setNewTemplateName] = useState("")
  const [newTemplateUrl, setNewTemplateUrl] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    fetchTemplates(activeTab)
  }, [activeTab])

  const fetchTemplates = async (type: AssetType) => {
    setLoading(true)
    const res = await listAssetTemplatesAction(type)
    if (res.success && res.data) {
      setTemplates(res.data)
    }
    setLoading(false)
  }

  const handleAddTemplate = async () => {
    if (!newTemplateName.trim() || !newTemplateUrl) return
    
    setIsSubmitting(true)
    const res = await createAssetTemplateAction({
      assetType: activeTab,
      name: newTemplateName.trim(),
      artworkUrl: newTemplateUrl
    })
    
    if (res.success) {
      setIsAddModalOpen(false)
      setNewTemplateName("")
      setNewTemplateUrl("")
      fetchTemplates(activeTab)
    } else {
      alert("Failed to create template")
    }
    setIsSubmitting(false)
  }

  const handleDeleteTemplate = async (id: string) => {
    setDeletingId(id)
    const res = await deleteAssetTemplateAction(id)
    if (res.success) {
      setTemplates(prev => prev.filter(t => t.id !== id))
    } else {
      alert("Failed to delete template")
    }
    setDeletingId(null)
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-xl tracking-tight font-medium mb-2 tracking-tight">Digital Passes</h2>
        <p className="text-adu-text-secondary text-[15px]">Manage the visual designs for memberships, gift vouchers, and packages.</p>
      </div>

      <div className="flex bg-adu-surface p-1 rounded-full w-fit">
        {TABS.map(tab => {
          const isActive = activeTab === tab.id
          return (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-6 py-2 text-sm font-medium rounded-full transition-colors ${
                isActive ? "text-adu-text-inverse" : "text-adu-text-secondary hover:text-adu-text"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="passes-active-tab"
                  className="absolute inset-0 bg-adu-neon text-white rounded-full"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          )
        })}
      </div>

      <div className="bg-adu-background border border-adu-border rounded-[12px] overflow-hidden">
        <div className="p-6 border-b border-adu-border flex items-center justify-between">
          <h3 className="font-medium text-lg">{TABS.find(t => t.id === activeTab)?.label} Designs</h3>
          <Button onClick={() => setIsAddModalOpen(true)} className="rounded-full gap-2 px-6">
            <Plus className="w-4 h-4" /> Add Design
          </Button>
        </div>

        <div className="p-6 min-h-[400px]">
          {loading ? (
            <div className="flex items-center justify-center h-full min-h-[200px]">
              <Loader2 className="w-6 h-6 animate-spin text-adu-neon" />
            </div>
          ) : templates.length === 0 ? (
            <EmptyState 
              heading="No designs found" 
              body={`You don't have any custom ${TABS.find(t => t.id === activeTab)?.label.toLowerCase()} designs uploaded yet.`} 
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <AnimatePresence>
                {templates.map(template => (
                  <motion.div 
                    key={template.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col gap-3"
                  >
                    <div className="aspect-[860/540] relative rounded-[4%]/[6.5%] overflow-hidden border border-adu-border shadow-subtle group">
                      {/* Standard credit card aspect ratio from design is 860:540 */}
                      <img src={template.artworkUrl} alt={template.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                        <Button 
                          variant="destructive" 
                          size="icon"
                          className="rounded-full w-6 h-6"
                          disabled={deletingId === template.id}
                          onClick={() => handleDeleteTemplate(template.id)}
                        >
                          {deletingId === template.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                    <div className="px-1 flex items-center justify-center">
                      <h4 className="font-medium text-[15px] text-adu-text truncate">{template.name}</h4>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      <Sheet open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <SheetContent side="right" className="w-[400px] sm:w-[540px] bg-adu-background border-l border-adu-border p-6 flex flex-col">
          <SheetHeader className="mb-6">
            <SheetTitle className="text-lg tracking-tight font-medium">Upload New Design</SheetTitle>
          </SheetHeader>
          
          <div className="flex-1 overflow-y-auto space-y-6">
            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-tight font-medium text-adu-text-muted">Design Name</label>
              <Input 
                placeholder="e.g. Midnight Black VIP" 
                value={newTemplateName}
                onChange={e => setNewTemplateName(e.target.value)}
                className="bg-adu-surface border-adu-border"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-tight font-medium text-adu-text-muted">Artwork File</label>
              <div className="border border-dashed border-adu-border rounded-[4%]/[6.5%] p-6 flex flex-col items-center justify-center min-h-[160px] bg-adu-tint/[0.06]">
                {newTemplateUrl ? (
                  <div className="relative w-full aspect-[860/540] rounded-[4%]/[6.5%] overflow-hidden">
                    <img src={newTemplateUrl} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <ImageUpload 
                        onUploaded={setNewTemplateUrl}
                        storagePath={`templates/${workspace?.id}/${Date.now()}`}
                        bucket="avatars"
                        className="w-full h-full opacity-0 absolute inset-0 cursor-pointer"
                        size="xl"
                      />
                      <span className="text-white text-sm font-medium pointer-events-none">Change Image</span>
                    </div>
                  </div>
                ) : (
                  <div className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer group">
                    <div className="w-5 h-5 rounded-full bg-adu-surface flex items-center justify-center mb-3 group-hover:bg-adu-border transition-colors">
                      <ImageIcon className="w-5 h-5 text-adu-text-secondary" />
                    </div>
                    <p className="text-sm text-adu-text-secondary mb-1">Click to upload artwork</p>
                    <p className="text-[11px] text-adu-text-muted">Recommended: 860x540px (PNG or JPG)</p>
                    <ImageUpload 
                      onUploaded={setNewTemplateUrl}
                      storagePath={`templates/${workspace?.id}/${Date.now()}`}
                      bucket="avatars"
                      className="absolute inset-0 w-full h-full opacity-0"
                      size="xl"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <SheetFooter className="mt-8 border-t border-adu-border pt-6">
            <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button 
              disabled={!newTemplateName.trim() || !newTemplateUrl || isSubmitting} 
              onClick={handleAddTemplate}
              className="px-8 bg-adu-zoom hover:bg-adu-zoom/90 text-adu-background"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Save Design
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}
