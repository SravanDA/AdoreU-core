"use client"

import { useTheme } from "next-themes"
import { Monitor, Moon, Sun, Shield } from "lucide-react"
import { useEffect, useState, useTransition } from "react"
import { cn } from "@/lib/utils"
import { useWorkspace } from "@/lib/workspace-context"
import { updateWorkspacePreferencesAction } from "../actions/workspace.actions"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"

export function WorkspacePreferences() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const workspaceContext = useWorkspace()
  const [isPending, startTransition] = useTransition()
  const [autoLockTimeout, setAutoLockTimeout] = useState(workspaceContext.workspace.autoLockTimeout.toString())

  // Avoid hydration mismatch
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
          toast.success("Preferences updated successfully")
          // In a real app we might want to refresh the context here, but since the page is revalidated it might be fine, or we just trust the local state
        } else {
          toast.error(result.error || "Failed to update preferences")
        }
      } catch (e: any) {
        toast.error("Failed to update preferences")
      }
    })
  }

  if (!mounted) {
    return null
  }

  return (
    <div className="w-full">
      <div className="mb-8">
        <h2 className="text-base font-medium mb-2">Workspace Preferences</h2>
        <p className="text-adu-text-secondary text-sm">
          Manage appearance and display preferences for your workspace.
        </p>
      </div>

      <div className="space-y-12">
        <section>
          <h3 className="text-[15px] font-medium mb-4">Appearance</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Dark Mode Card */}
            <button
              onClick={() => setTheme("dark")}
              className={cn(
                "group relative flex items-start gap-4 p-4 rounded-[12px] text-left transition-all border outline-none",
                theme === "dark" 
                  ? "bg-adu-surface border-adu-border  ring-1 ring-white/10" 
                  : "bg-transparent border-transparent hover:bg-adu-tint/[0.06]"
              )}
            >
              <div className="w-5 h-5 shrink-0 rounded-full bg-adu-surface border border-adu-border flex items-center justify-center ">
                <Moon className="w-5 h-5 text-foreground" />
              </div>
              <div>
                <p className={cn("font-medium mb-1", theme === "dark" ? "text-foreground" : "text-adu-text")}>Dark Mode</p>
                <p className="text-sm text-adu-text-secondary">The original AdoreU aesthetic. High contrast, professional.</p>
              </div>
            </button>

            {/* Light Mode Card */}
            <button
              onClick={() => setTheme("light")}
              className={cn(
                "group relative flex items-start gap-4 p-4 rounded-[12px] text-left transition-all border outline-none",
                theme === "light" 
                  ? "bg-adu-surface border-adu-border  ring-1 ring-black/10" 
                  : "bg-transparent border-transparent hover:bg-adu-tint/[0.06]"
              )}
            >
              <div className="w-5 h-5 shrink-0 rounded-full bg-adu-surface border border-adu-border flex items-center justify-center ">
                <Sun className="w-5 h-5 text-foreground" />
              </div>
              <div>
                <p className={cn("font-medium mb-1", theme === "light" ? "text-foreground" : "text-adu-text")}>Light Mode</p>
                <p className="text-sm text-adu-text-secondary">Crisp off-white canvas with dark accents. Clean, bright.</p>
              </div>
            </button>

          </div>
        </section>

      </div>
    </div>
  )
}
