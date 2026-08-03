"use client"

import { useEffect, useState, useTransition } from "react"
import { Shield, Lock } from "lucide-react"
import { useWorkspace } from "@/lib/workspace-context"
import { updateWorkspacePreferencesAction } from "../actions/workspace.actions"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"

export function SystemSettings() {
  const [mounted, setMounted] = useState(false)
  const workspaceContext = useWorkspace()
  const [isPending, startTransition] = useTransition()
  const [autoLockTimeout, setAutoLockTimeout] = useState(workspaceContext.workspace.autoLockTimeout.toString())

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleTimeoutChange = (value: string | null) => {
    if (!value) return
    setAutoLockTimeout(value)
    startTransition(async () => {
      try {
        const result = await updateWorkspacePreferencesAction({ autoLockTimeout: parseInt(value, 10) })
        if (result.success) {
          toast.success("System settings updated successfully")
        } else {
          toast.error(result.error || "Failed to update system settings")
        }
      } catch (e: any) {
        toast.error("Failed to update system settings")
      }
    })
  }

  if (!mounted) {
    return null
  }

  return (
    <div className="w-full">
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">System Settings</h2>
        <p className="text-adu-text-secondary text-sm">
          Security, privacy, and app-level configurations.
        </p>
      </div>

      <div className="space-y-12">
        <section>
          <h3 className="text-[15px] font-medium mb-4">Security & Privacy</h3>
          <div className="max-w-xl">
            <div className="flex items-center justify-between p-4 rounded-[20px] border border-adu-border bg-adu-surface/30">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 shrink-0 rounded-full bg-adu-surface border border-adu-border flex items-center justify-center">
                  <Lock className="w-4 h-4 text-adu-text" />
                </div>
                <div>
                  <p className="font-medium mb-1 text-adu-text">Sleep Lock Timer</p>
                  <p className="text-sm text-adu-text-secondary">Require a PIN to unlock the screen after a period of inactivity.</p>
                </div>
              </div>
              <div className="shrink-0 w-32">
                <Select value={autoLockTimeout} onValueChange={handleTimeoutChange} disabled={isPending}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 minute</SelectItem>
                    <SelectItem value="5">5 minutes</SelectItem>
                    <SelectItem value="10">10 minutes</SelectItem>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
