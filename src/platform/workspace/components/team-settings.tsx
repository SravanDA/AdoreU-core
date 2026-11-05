"use client"

import { useState } from "react"
import { ActionButton } from "@/components/ui/action-button"
import { toast } from "sonner"
import { Switch } from "@/components/ui/switch"
import { RoleList } from "./roles/role-list"
import { PayrollSettings } from "./payroll/payroll-settings"
import { motion } from "framer-motion"

import { updateWorkspacePreferencesAction } from "../actions/workspace.actions"

export function TeamSettings() {
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("general")
  
  // Settings state
  const [allowStaffLogin, setAllowStaffLogin] = useState(true)
  const [requireApproval, setRequireApproval] = useState(true)
  
  const handleSave = async () => {
    setLoading(true)
    try {
      const res = await updateWorkspacePreferencesAction({
        allowStaffLogin,
        requireApproval,
      })
      if (res.success) {
        toast.success("Team settings saved")
      } else {
        toast.error(res.error || "Failed to save settings")
      }
    } catch (e: any) {
      toast.error(e.message || "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col max-w-5xl pb-20 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-start mb-10">
        <div>
          <h2 className="text-xl tracking-tight font-light text-adu-text mb-2 tracking-tight">Team Settings</h2>
          <p className="text-[13px] text-adu-text-secondary max-w-lg">Manage global permissions, custom roles, and time-off policies for your team.</p>
        </div>
        {activeTab === "general" && (
          <ActionButton onClick={handleSave} className={`bg-adu-neon text-white border-transparent text-adu-text-inverse hover:opacity-90 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}>
            {loading ? "Saving..." : "Save Settings"}
          </ActionButton>
        )}
      </div>

      <div className="flex bg-adu-surface p-1 rounded-full w-fit mb-8 relative border border-adu-border">
        {["General", "Roles & Permissions", "Payroll & Commissions"].map(tab => {
          const tabId = tab.toLowerCase().replace(/ & /g, "-")
          const isActive = activeTab === tabId
          return (
            <button 
              key={tabId}
              onClick={() => setActiveTab(tabId)}
              className={`relative px-5 py-2 text-[13px] font-medium rounded-full transition-colors ${
                isActive ? "text-adu-text-inverse" : "text-adu-text-secondary hover:text-adu-text"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="team-settings-active-tab"
                  className="absolute inset-0 bg-adu-text text-white border-transparent rounded-full"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10">{tab}</span>
            </button>
          )
        })}
      </div>

      {activeTab === "general" && (
        <div className="bg-adu-surface border border-adu-border p-6 rounded-[12px] flex flex-col gap-6 max-w-4xl">
          <h3 className="text-lg font-medium text-adu-text tracking-tight">Global Permissions</h3>
          
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm text-adu-text font-medium">Allow Staff Logins</p>
              <p className="text-[13px] text-adu-text-secondary mt-1">Allow staff members to log in and view their schedules.</p>
            </div>
            <Switch checked={allowStaffLogin} onCheckedChange={setAllowStaffLogin} />
          </div>
          
          <div className="flex items-center justify-between py-2 border-t border-adu-border pt-6">
            <div>
              <p className="text-sm text-adu-text font-medium">Require Time-Off Approval</p>
              <p className="text-[13px] text-adu-text-secondary mt-1">Managers must approve any time-off requests submitted by staff.</p>
            </div>
            <Switch checked={requireApproval} onCheckedChange={setRequireApproval} />
          </div>
        </div>
      )}

      {activeTab === "roles-permissions" && (
        <RoleList />
      )}

      {activeTab === "payroll-commissions" && (
        <PayrollSettings />
      )}
    </div>
  )
}
