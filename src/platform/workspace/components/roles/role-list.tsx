"use client"

import { useState, useEffect } from "react"
import { ActionButton } from "@/components/ui/action-button"
import { getRolesAction, getCapabilitiesAction } from "../../actions/role.actions"
import { RoleEditor } from "./role-editor"
import { Shield, Users, Settings2, Plus } from "lucide-react"
import { toast } from "sonner"
import { AnimatePresence } from "framer-motion"

export function RoleList() {
  const [roles, setRoles] = useState<any[]>([])
  const [capabilitiesList, setCapabilitiesList] = useState<any[]>([])
  const [capabilitiesGrouped, setCapabilitiesGrouped] = useState<Record<string, any[]>>({})
  const [loading, setLoading] = useState(true)
  
  const [editorRole, setEditorRole] = useState<any | null>(null)
  const [isEditorOpen, setIsEditorOpen] = useState(false)

  const loadData = async () => {
    setLoading(true)
    try {
      const [rolesRes, capsRes] = await Promise.all([
        getRolesAction(),
        getCapabilitiesAction()
      ])

      if (rolesRes.success) setRoles(rolesRes.data || [])
      if (capsRes.success && capsRes.data) {
        setCapabilitiesGrouped(capsRes.data.grouped)
        setCapabilitiesList(capsRes.data.list)
      }
    } catch (error) {
      toast.error("Failed to load roles")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleCreate = () => {
    setEditorRole(null)
    setIsEditorOpen(true)
  }

  const handleEdit = (role: any) => {
    setEditorRole(role)
    setIsEditorOpen(true)
  }

  const handleEditorClose = () => {
    setIsEditorOpen(false)
    setEditorRole(null)
  }

  const handleEditorSave = () => {
    handleEditorClose()
    loadData()
  }

  if (loading) {
    return <div className="py-10 text-sm text-adu-text-secondary animate-pulse">Loading roles...</div>
  }

  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="text-lg font-medium text-adu-text tracking-tight">Roles & Permissions</h3>
          <p className="text-[13px] text-adu-text-secondary mt-1 max-w-lg">
            Manage system roles and create custom roles to define granular access to AdoreU features for your staff.
          </p>
        </div>
        <ActionButton onClick={handleCreate} className="bg-adu-surface hover:bg-adu-surface-hover text-adu-text">
          <Plus className="w-4 h-4 mr-2" />
          Create Custom Role
        </ActionButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {roles.map(role => (
          <div 
            key={role.id} 
            className="bg-adu-surface border border-adu-border p-5 rounded-[20px] flex flex-col gap-4 relative group"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${role.isSystem ? 'bg-adu-neon/10 text-adu-neon' : 'bg-adu-background border border-adu-border text-adu-text'}`}>
                  {role.isSystem ? <Shield className="w-5 h-5" /> : <Settings2 className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-adu-text">{role.displayName}</h4>
                  <p className="text-[11px] text-adu-text-secondary capitalize mt-0.5">
                    {role.isSystem ? "System Role" : "Custom Role"}
                  </p>
                </div>
              </div>
              
              {!role.isSystem && (
                <button 
                  onClick={() => handleEdit(role)}
                  className="opacity-0 group-hover:opacity-100 text-[11px] font-medium text-adu-text-secondary hover:text-adu-text transition-opacity bg-adu-background px-2 py-1 rounded-md"
                >
                  Edit
                </button>
              )}
            </div>

            <div className="flex items-center gap-4 mt-2">
              <div className="flex flex-col">
                <span className="text-[11px] text-adu-text-secondary uppercase tracking-wider mb-1">Capabilities</span>
                <span className="text-sm font-medium">{role.capabilities?.length || 0}</span>
              </div>
              <div className="w-px h-8 bg-adu-border" />
              <div className="flex flex-col">
                <span className="text-[11px] text-adu-text-secondary uppercase tracking-wider mb-1">Team Members</span>
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-adu-text-secondary" />
                  <span className="text-sm font-medium">{role._count?.memberships || 0}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-2 pt-4 border-t border-adu-border/50">
               <p className="text-[11px] text-adu-text-secondary">
                 Base Template: <span className="font-medium text-adu-text">{role.experienceTemplate.replace('_experience', '')}</span>
               </p>
               <p className="text-[11px] text-adu-text-secondary mt-1 leading-relaxed">
                 {(() => {
                   if (role.isSystem && role.name === 'owner') return "Full access to all areas."
                   const roleCaps = role.capabilities?.map((c: any) => c.capabilityCode) || []
                   if (roleCaps.length === 0) return "No access configured."
                   return `${roleCaps.length} permissions configured across areas.`
                 })()}
               </p>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {isEditorOpen && (
          <RoleEditor 
            role={editorRole} 
            capabilitiesGrouped={capabilitiesGrouped} 
            capabilitiesList={capabilitiesList}
            onClose={handleEditorClose}
            onSave={handleEditorSave}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
