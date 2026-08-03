import { db } from "@/lib/db"

export type AudienceRuleOperator = 
  | "eq" | "neq" | "gt" | "gte" | "lt" | "lte" 
  | "in" | "not_in" | "contains" | "not_contains" 
  | "is_true" | "is_false" | "is_null" | "is_not_null"

export interface AudienceRule {
  field: string
  operator: AudienceRuleOperator
  value?: any
}

export interface AudienceRuleGroup {
  type: "AND" | "OR"
  rules: (AudienceRule | AudienceRuleGroup)[]
}

export async function evaluateAudience(workspaceId: string, ruleGroup: AudienceRuleGroup) {
  // Convert our JSON AST into a Prisma where clause
  const whereClause = buildPrismaWhere(ruleGroup)

  return db.customer.findMany({
    where: {
      workspaceId,
      ...whereClause
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      lastVisitDate: true,
      totalVisits: true,
      lifetimeValue: true,
      status: true,
      relationshipHealth: true
    }
  })
}

function buildPrismaWhere(group: AudienceRuleGroup): any {
  if (!group.rules || group.rules.length === 0) return {}

  const conditions = group.rules.map(rule => {
    if ("type" in rule) {
      return buildPrismaWhere(rule as AudienceRuleGroup)
    }
    return buildRuleCondition(rule as AudienceRule)
  })

  return {
    [group.type]: conditions
  }
}

function buildRuleCondition(rule: AudienceRule): any {
  const { field, operator, value } = rule

  switch (operator) {
    case "eq": return { [field]: value }
    case "neq": return { [field]: { not: value } }
    case "gt": return { [field]: { gt: value } }
    case "gte": return { [field]: { gte: value } }
    case "lt": return { [field]: { lt: value } }
    case "lte": return { [field]: { lte: value } }
    case "in": return { [field]: { in: value } }
    case "not_in": return { [field]: { notIn: value } }
    case "contains": return { [field]: { contains: value, mode: 'insensitive' } }
    case "not_contains": return { [field]: { not: { contains: value, mode: 'insensitive' } } }
    case "is_true": return { [field]: true }
    case "is_false": return { [field]: false }
    case "is_null": return { [field]: null }
    case "is_not_null": return { [field]: { not: null } }
    default: return {}
  }
}
