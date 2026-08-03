"use client"

import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { ActionButton } from "@/components/ui/action-button"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { motion, AnimatePresence } from "framer-motion"
import { ExperienceTemplate } from "@prisma/client"
import { updateRoleAction, createRoleAction } from "../../actions/role.actions"
import { X, Shield, LayoutTemplate } from "lucide-react"
import { PermissionMatrix, Capability } from "./permission-matrix"

export interface CapabilityGroup {
  domain: string;
  capabilities: {
    code: string;
    displayName: string;
    description: string | null;
  }[];
}

interface RoleEditorProps {
  role?: any; // If null, it's a new role
  capabilitiesGrouped: Record<string, any[]>;
  capabilitiesList: Capability[];
  onClose: () => void;
  onSave: () => void;
}

export function RoleEditor({ role, capabilitiesGrouped, capabilitiesList, onClose, onSave }: RoleEditorProps) {
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState(role?.displayName || "")
  const [template, setTemplate] = useState<ExperienceTemplate>(role?.experienceTemplate || "professional_experience")
  const [selectedCaps, setSelectedCaps] = useState<Set<string>>(
    new Set(role?.capabilities?.map((c: any) => c.capabilityCode) || [])
  )

  const toggleCap = (code: string) => {
    const next = new Set(selectedCaps)
    if (next.has(code)) next.delete(code)
    else next.add(code)
    setSelectedCaps(next)
  }

  const toggleMultipleCaps = (codes: string[], select: boolean) => {
    const next = new Set(selectedCaps)
    codes.forEach(code => {
      if (select) next.add(code)
      else next.delete(code)
    })
    setSelectedCaps(next)
  }

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Role name is required")
      return
    }

    setLoading(true)
    try {
      const capsArray = Array.from(selectedCaps)
      let res;
      if (role) {
        res = await updateRoleAction(role.id, {
          displayName: name,
          experienceTemplate: template,
          capabilities: capsArray
        })
      } else {
        res = await createRoleAction({
          name: name.toLowerCase().replace(/\s+/g, "_"),
          displayName: name,
          experienceTemplate: template,
          capabilities: capsArray
        })
      }

      if (res.success) {
        toast.success(`Role ${role ? "updated" : "created"} successfully`)
        onSave()
      } else {
        toast.error(res.error || "Failed to save role")
      }
    } catch (err: any) {
      toast.error("An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const content = (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-sm text-adu-text">
      <motion.div 
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="w-full max-w-2xl bg-adu-background h-full flex flex-col border-l border-adu-border shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-adu-border">
          <div>
            <h2 className="text-xl font-semibold text-adu-text">{role ? "Edit Custom Role" : "Create Custom Role"}</h2>
            <p className="text-sm text-adu-text-secondary mt-1">Define capabilities and access levels.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-adu-surface rounded-full transition-colors">
            <X className="w-5 h-5 text-adu-text-secondary" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Basics */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-adu-text-secondary uppercase tracking-wider">Role Details</h3>
            
            <div className="space-y-3">
              <label className="text-sm font-medium block text-adu-text">Role Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Senior Stylist, Front Desk"
                className="w-full bg-adu-surface border border-adu-border rounded-[12px] px-4 py-2.5 text-sm text-adu-text outline-none focus:border-adu-neon transition-colors"
              />
            </div>

            <div className="space-y-3 pt-4">
              <label className="text-sm font-medium flex items-center gap-2 text-adu-text">
                <LayoutTemplate className="w-4 h-4 text-adu-text-secondary" />
                Base Experience Template
              </label>
              <p className="text-[13px] text-adu-text-secondary mb-2">This determines the default UI layout for users with this role.</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: "professional_experience", label: "Professional", desc: "Focused on daily calendar" },
                  { id: "reception_experience", label: "Reception", desc: "Focused on checkout & guests" },
                  { id: "manager_experience", label: "Manager", desc: "Focused on operations & team" },
                  { id: "owner_experience", label: "Owner", desc: "Full access to all metrics" },
                ].map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => setTemplate(tpl.id as ExperienceTemplate)}
                    className={`flex flex-col text-left p-3 rounded-[12px] border transition-all ${
                      template === tpl.id 
                        ? "border-adu-neon bg-adu-neon/10" 
                        : "border-adu-border bg-adu-surface hover:border-adu-text-secondary/30"
                    }`}
                  >
                    <span className={`text-sm font-medium ${template === tpl.id ? "text-adu-neon" : "text-adu-text"}`}>
                      {tpl.label}
                    </span>
                    <span className="text-[11px] text-adu-text-secondary mt-1">{tpl.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="h-px bg-adu-border w-full" />

          {/* Capabilities */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-adu-neon" />
              <h3 className="text-sm font-medium text-adu-text-secondary uppercase tracking-wider">Capabilities</h3>
            </div>
            
            <PermissionMatrix 
              capabilities={capabilitiesList} 
              selectedCodes={selectedCaps} 
              onToggle={toggleCap}
              onToggleMultiple={toggleMultipleCaps}
              readOnly={role?.isSystem}
            />
          </div>

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-adu-border bg-adu-background flex justify-end gap-3 shrink-0">
          <ActionButton onClick={onClose} className="bg-adu-surface text-adu-text hover:bg-adu-surface-hover">
            Cancel
          </ActionButton>
          <ActionButton 
            onClick={handleSave} 
            className={`bg-adu-neon text-white border-transparent hover:opacity-90 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {loading ? "Saving..." : "Save Role"}
          </ActionButton>
        </div>
      </motion.div>
    </div>
  )

  if (!mounted) return null;
  return createPortal(content, document.body)
}
