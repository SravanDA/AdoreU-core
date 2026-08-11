"use client"

import { Switch } from "@/components/ui/switch"
import { ShieldAlert, ShieldCheck, Shield } from "lucide-react"

export interface Capability {
  code: string
  domain: string
  moduleSlug: string | null
  subHeading: string | null
  displayName: string
  description: string | null
  tier: "LOW" | "MID" | "HIGH"
  area: string | null
}

interface Props {
  capabilities: Capability[]
  selectedCodes: Set<string>
  onToggle: (code: string) => void
  onToggleMultiple?: (codes: string[], select: boolean) => void
  readOnly?: boolean
}

export function PermissionMatrix({ capabilities, selectedCodes, onToggle, onToggleMultiple, readOnly = false }: Props) {
  // Group by area
  const modules = capabilities.reduce((acc, cap) => {
    const mod = cap.area || cap.moduleSlug || cap.domain
    if (!acc[mod]) acc[mod] = []
    acc[mod].push(cap)
    return acc
  }, {} as Record<string, Capability[]>)

  const renderTierBadge = (tier: string) => {
    switch (tier) {
      case "HIGH":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-adu-critical/10 text-adu-critical"><ShieldAlert className="w-3 h-3"/> HIGH RISK</span>
      case "MID":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-adu-warning/10 text-adu-warning"><Shield className="w-3 h-3"/> MID RISK</span>
      default:
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-adu-success/10 text-adu-success"><ShieldCheck className="w-3 h-3"/> LOW RISK</span>
    }
  }

  return (
    <div className="space-y-8">
      {Object.entries(modules).map(([moduleName, moduleCaps]) => {
        // Group by subHeading within module
        const subGroups = moduleCaps.reduce((acc, cap) => {
          const sub = cap.subHeading || "General"
          if (!acc[sub]) acc[sub] = []
          acc[sub].push(cap)
          return acc
        }, {} as Record<string, Capability[]>)

        const allCodesInArea = moduleCaps.map(c => c.code)
        const allSelected = allCodesInArea.every(code => selectedCodes.has(code))
        const someSelected = allCodesInArea.some(code => selectedCodes.has(code))

        return (
          <div key={moduleName} className="border border-adu-border rounded-[16px] overflow-hidden bg-adu-surface">
            {/* Module Header */}
            <div className="bg-adu-background/50 px-5 py-4 border-b border-adu-border flex justify-between items-center">
              <h3 className="text-sm font-medium tracking-tight text-adu-text uppercase">{moduleName}</h3>
              {onToggleMultiple && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-adu-text-secondary">{allSelected ? "All access" : someSelected ? "Partial access" : "No access"}</span>
                  <Switch 
                    disabled={readOnly}
                    checked={allSelected}
                    onCheckedChange={(checked) => onToggleMultiple(allCodesInArea, checked)}
                  />
                </div>
              )}
            </div>

            {/* Sub-groups */}
            <div className="divide-y divide-adu-border/50">
              {Object.entries(subGroups).map(([subHeading, caps]) => (
                <div key={subHeading} className="p-5">
                  <h4 className="text-[13px] font-medium text-adu-text-secondary mb-4">{subHeading}</h4>
                  <div className="space-y-1 bg-adu-background/30 rounded-xl p-2 border border-adu-border/30">
                    {caps.map(cap => (
                      <div key={cap.code} className="flex items-start justify-between p-3 hover:bg-adu-background/50 rounded-md transition-colors">
                        <div className="pr-8">
                          <div className="flex items-center gap-3 mb-1">
                            <p className="text-sm font-medium text-adu-text">{cap.displayName}</p>
                            {renderTierBadge(cap.tier)}
                          </div>
                          {cap.description && (
                            <p className="text-[13px] text-adu-text-secondary">{cap.description}</p>
                          )}
                        </div>
                        <div className="pt-1">
                          <Switch
                            disabled={readOnly}
                            checked={selectedCodes.has(cap.code)}
                            onCheckedChange={() => onToggle(cap.code)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
