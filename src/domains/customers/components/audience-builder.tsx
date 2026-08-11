"use client"

import { useState } from "react"
import { AudienceRuleGroup, AudienceRuleOperator, AudienceRule } from "../services/segmentation.service"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Plus, Trash2 } from "lucide-react"

interface AudienceBuilderProps {
  value: AudienceRuleGroup
  onChange: (value: AudienceRuleGroup) => void
}

const FIELD_OPTIONS = [
  { value: "totalVisits", label: "Total Visits", type: "number" },
  { value: "lifetimeValue", label: "Lifetime Value ($)", type: "number" },
  { value: "status", label: "Customer Status", type: "string" },
  { value: "isVip", label: "Is VIP", type: "boolean" },
]

export function AudienceBuilder({ value, onChange }: AudienceBuilderProps) {
  
  const updateRule = (index: number, rule: Partial<AudienceRule>) => {
    const newRules = [...value.rules]
    newRules[index] = { ...newRules[index], ...rule } as AudienceRule
    onChange({ ...value, rules: newRules })
  }

  const addRule = () => {
    const newRules = [...value.rules, { field: "totalVisits", operator: "gte" as AudienceRuleOperator, value: 1 }]
    onChange({ ...value, rules: newRules })
  }

  const removeRule = (index: number) => {
    const newRules = value.rules.filter((_, i) => i !== index)
    onChange({ ...value, rules: newRules })
  }

  return (
    <div className="space-y-4 bg-adu-surface border border-adu-border p-4 rounded-xl">
      <div className="flex items-center gap-4 border-b border-adu-border pb-4">
        <Select 
          value={value.type} 
          onValueChange={(val) => {
            if (val) onChange({ ...value, type: val as "AND" | "OR" })
          }}
        >
          <SelectTrigger className="w-24">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="AND">AND</SelectItem>
            <SelectItem value="OR">OR</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-body text-adu-text-secondary">Matches {value.type === "AND" ? "all" : "any"} of the following rules:</span>
      </div>

      <div className="space-y-3">
        {value.rules.map((ruleNode, i) => {
          if ("type" in ruleNode) return null // Nesting not supported in this simple UI yet
          const rule = ruleNode as AudienceRule
          
          return (
            <div key={i} className="flex flex-col sm:flex-row gap-3 items-center">
              <Select 
                value={rule.field} 
                onValueChange={(val) => val && updateRule(i, { field: val, value: "" })}
              >
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FIELD_OPTIONS.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select 
                value={rule.operator} 
                onValueChange={(val) => val && updateRule(i, { operator: val as AudienceRuleOperator })}
              >
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="eq">Equals</SelectItem>
                  <SelectItem value="neq">Does not equal</SelectItem>
                  <SelectItem value="gt">Greater than</SelectItem>
                  <SelectItem value="gte">Greater or eq</SelectItem>
                  <SelectItem value="lt">Less than</SelectItem>
                  <SelectItem value="lte">Less or eq</SelectItem>
                  <SelectItem value="is_true">Is True</SelectItem>
                  <SelectItem value="is_false">Is False</SelectItem>
                </SelectContent>
              </Select>

              {!["is_true", "is_false", "is_null", "is_not_null"].includes(rule.operator) && (
                <Input 
                  value={rule.value || ""} 
                  onChange={(e) => updateRule(i, { 
                    value: isNaN(Number(e.target.value)) ? e.target.value : Number(e.target.value) 
                  })}
                  className="flex-1"
                  placeholder="Value..."
                />
              )}

              <Button variant="ghost" size="icon" onClick={() => removeRule(i)} className="text-adu-critical hover:text-adu-critical hover:bg-adu-critical/10">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          )
        })}
      </div>

      <Button variant="outline" size="sm" onClick={addRule} className="mt-2 gap-2">
        <Plus className="w-4 h-4" />
        Add Rule
      </Button>
    </div>
  )
}
