"use client"

import { useState } from "react"
import { ActionButton } from "@/components/ui/action-button"
import { toast } from "sonner"
import { Switch } from "@/components/ui/switch"

export function TeamSettings() {
  const [loading, setLoading] = useState(false)
  
  // Settings state
  const [allowStaffLogin, setAllowStaffLogin] = useState(true)
  const [requireApproval, setRequireApproval] = useState(true)
  
  const handleSave = async () => {
    setLoading(true)
    await new Promise(r => setTimeout(r, 600))
    toast.success("Team settings saved")
    setLoading(false)
  }

  return (
    <div className="flex flex-col gap-10 max-w-4xl pb-20 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-light text-adu-text mb-2 tracking-tight">Team Settings</h2>
          <p className="text-[13px] text-adu-text-secondary max-w-lg">Manage global permissions and time-off policies for your team.</p>
        </div>
        <ActionButton onClick={handleSave} className={`bg-white text-adu-text-inverse hover:bg-adu-surface-hover ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}>
          {loading ? "Saving..." : "Save Settings"}
        </ActionButton>
      </div>

      <div className="bg-adu-surface border border-adu-border p-6 rounded-[20px] flex flex-col gap-6">
        <h3 className="text-lg font-medium text-adu-text tracking-tight">Permissions</h3>
        
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm text-adu-text font-medium">Allow Staff Logins</p>
            <p className="text-[13px] text-adu-text-secondary">Allow staff members to log in and view their schedules.</p>
          </div>
          <Switch checked={allowStaffLogin} onCheckedChange={setAllowStaffLogin} />
        </div>
        
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm text-adu-text font-medium">Require Time-Off Approval</p>
            <p className="text-[13px] text-adu-text-secondary">Managers must approve any time-off requests submitted by staff.</p>
          </div>
          <Switch checked={requireApproval} onCheckedChange={setRequireApproval} />
        </div>
      </div>
    </div>
  )
}
