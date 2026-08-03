"use server"

import { logger } from "@/lib/logger"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { formatError } from "@/lib/errors"

import { formatCurrencyServer } from "@/lib/currency.server"

import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { serializeClient } from "@/lib/serialize"

type SearchResultItem = {
  type: "customer" | "appointment" | "invoice" | "staff" | "service" | "membership" | "package"
  id: string
  title: string
  subtitle?: string
  href: string
  isVip?: boolean
  hasplan?: boolean
  appointmentStatus?: string
  appointmentCustomerId?: string
}

export async function globalSearchAction(query: string): Promise<ActionResult<SearchResultItem[]>> {
  if (!query || query.length < 2) return { success: true, data: [] }
  
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    
    const results: SearchResultItem[] = []

    const startTime = performance.now()
    const formattedQuery = query.trim().split(/\s+/).join(' & ') + ':*'

    // Parallel searches
    const [customers, staff, services, invoices, memberships, packages, appointments] = await Promise.all([
      db.$queryRaw<any[]>`
        SELECT id, "full_name" as "fullName", phone, is_vip as "isVip",
               (SELECT json_agg(json_build_object('id', m.id, 'plan_id', m.plan_id))
                FROM customer_memberships m
                WHERE m.customer_id = customers.id AND m.status = 'active'
                LIMIT 1) as memberships
        FROM customers
        WHERE workspace_id = ${workspaceId}
          AND to_tsvector('english', "full_name" || ' ' || coalesce(phone, '') || ' ' || coalesce(email, '') || ' ' || coalesce(notes, '')) @@ to_tsquery('english', ${formattedQuery})
        LIMIT 5
      `,
      db.$queryRaw<any[]>`
        SELECT id, "full_name" as "fullName", role
        FROM team_members
        WHERE workspace_id = ${workspaceId}
          AND to_tsvector('english', "full_name") @@ to_tsquery('english', ${formattedQuery})
        LIMIT 3
      `,
      db.$queryRaw<any[]>`
        SELECT id, name, price
        FROM services
        WHERE workspace_id = ${workspaceId}
          AND to_tsvector('english', name || ' ' || coalesce(description, '')) @@ to_tsquery('english', ${formattedQuery})
        LIMIT 3
      `,
      db.invoice.findMany({
        where: {
          workspaceId,
          OR: [
            { invoiceNumber: { contains: query, mode: "insensitive" } },
            { customer: { fullName: { contains: query, mode: "insensitive" } } }
          ]
        },
        include: { customer: true },
        take: 3
      }),
      db.$queryRaw<any[]>`
        SELECT id, name, price
        FROM entitlement_blueprints
        WHERE workspace_id = ${workspaceId}
          AND type = 'membership'
          AND to_tsvector('english', name || ' ' || coalesce(description, '')) @@ to_tsquery('english', ${formattedQuery})
        LIMIT 3
      `,
      db.$queryRaw<any[]>`
        SELECT id, name, price
        FROM entitlement_blueprints
        WHERE workspace_id = ${workspaceId}
          AND type = 'package'
          AND to_tsvector('english', name || ' ' || coalesce(description, '')) @@ to_tsquery('english', ${formattedQuery})
        LIMIT 3
      `,
      db.appointment.findMany({
        where: {
          workspaceId,
          OR: [
            { notes: { contains: query, mode: "insensitive" } },
            { customer: { fullName: { contains: query, mode: "insensitive" } } }
          ]
        },
        include: { customer: true },
        take: 3
      })
    ])
    
    const duration = performance.now() - startTime
    logger.info(`[PERFORMANCE] Global Search for "${query}" completed in ${duration.toFixed(2)}ms`)

    // Format Customers
    for (const c of customers) {
      results.push({
        type: "customer",
        id: c.id,
        title: c.fullName,
        subtitle: c.phone,
        href: `/customers/${c.id}`,
        isVip: c.isVip,
        hasplan: c.memberships && c.memberships.length > 0
      })
    }

    // Format Staff
    for (const s of staff) {
      results.push({
        type: "staff",
        id: s.id,
        title: s.fullName,
        subtitle: s.role,
        href: `/operations/team/${s.id}`
      })
    }

    // Format Services
    for (const s of services) {
      results.push({
        type: "service",
        id: s.id,
        title: s.name,
        subtitle: `$${await formatCurrencyServer(Number(s.price).toLocaleString())}`,
        href: `/catalog?tab=services` // Services manage view
      })
    }

    // Format Invoices
    for (const i of invoices) {
      results.push({
        type: "invoice",
        id: i.id,
        title: i.invoiceNumber,
        subtitle: i.customer.fullName,
        href: `/sales` // Need to open invoice modal in sales
      })
    }

    // Format plans
    for (const m of memberships) {
      results.push({
        type: "membership",
        id: m.id,
        title: m.name,
        subtitle: await formatCurrencyServer(Number(m.price)),
        href: `/catalog?tab=memberships`
      })
    }

    // Format Packages
    for (const p of packages) {
      results.push({
        type: "package",
        id: p.id,
        title: p.name,
        subtitle: await formatCurrencyServer(Number(p.price)),
        href: `/catalog?tab=packages`
      })
    }

    // Format Appointments
    for (const a of appointments) {
      if (a.customer) {
        results.push({
          type: "appointment",
          id: a.id,
          title: `Appointment: ${a.customer.fullName}`,
          subtitle: a.startsAt.toLocaleDateString("en-IN", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
          href: `/calendar`,
          appointmentStatus: a.status,
          appointmentCustomerId: a.customerId || undefined
        })
      }
    }

    return { success: true, data: results }

  } catch (e) {
    return { success: false, error: formatError(e).message }
  }
}

import { SmartQueryService } from "../services/smart-query.service"

export async function smartQueryAction(queryType: "attention" | "expiring" | "stalled" | "priorities"): Promise<ActionResult<any>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id

    let data;
    switch (queryType) {
      case "attention":
        data = await SmartQueryService.guestsNeedingAttention(workspaceId)
        break;
      case "expiring":
        data = await SmartQueryService.expiringMemberships(workspaceId)
        break;
      case "stalled":
        data = await SmartQueryService.stalledJourneys(workspaceId)
        break;
      case "priorities":
        data = await SmartQueryService.todaysPriorities(workspaceId)
        break;
      default:
        throw new Error("Unknown query type")
    }

    return { success: true, data: serializeClient(data) }
  } catch (e) {
    return { success: false, error: formatError(e).message }
  }
}
