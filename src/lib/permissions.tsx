"use client"

import { useWorkspace } from "./workspace-context"
import { ReactNode } from "react"

export function usePermissions() {
  const { membership } = useWorkspace()
  
  // Is the user a system owner? Primary owners might bypass rules, but let's stick to capabilities strictly for now, 
  // or grant all if primary owner.
  const hasPermission = (capabilityCode: string | string[], requireAll = false) => {
    if (membership.isPrimaryOwner) return true
    if (membership.capabilities.includes("*")) return true
    
    if (Array.isArray(capabilityCode)) {
      if (requireAll) {
        return capabilityCode.every(code => membership.capabilities.includes(code))
      }
      return capabilityCode.some(code => membership.capabilities.includes(code))
    }
    
    return membership.capabilities.includes(capabilityCode)
  }

  return { hasPermission }
}

interface RequirePermissionProps {
  code: string | string[]
  requireAll?: boolean
  children: ReactNode
  fallback?: ReactNode
}

export function RequirePermission({ code, requireAll = false, children, fallback = null }: RequirePermissionProps) {
  const { hasPermission } = usePermissions()
  
  if (!hasPermission(code, requireAll)) {
    return <>{fallback}</>
  }
  
  return <>{children}</>
}
