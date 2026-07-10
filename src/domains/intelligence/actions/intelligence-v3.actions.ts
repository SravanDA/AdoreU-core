"use server"

// AdoreU — Intelligence OS V3: Command Center Data Layer
// Purpose: Single parallel fetch for the entire Executive Command Center.
// Rule: No AI terminology. No engine names. Business language only.

import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { getBusinessPulse } from "./business.actions"
import { intelligencePipelineService } from "../core/intelligence-pipeline.service"
import { db } from "@/lib/db"
import { subDays, startOfDay, endOfDay, format } from "date-fns"
import type { BusinessOSState } from "../types/business.types"
import type { IntelligenceRecommendation, BusinessSignal, IntelligenceContext } from "../types/pipeline.types"

// ─── Command Center Data Contract ─────────────────────────────

export interface SalesDay {
  date: string
  label: string
  sales: number
  appointments: number
}

export interface CommandCenterData {
  pulse: BusinessOSState
  pipeline: {
    signals: BusinessSignal[]
    context: IntelligenceContext
    recommendations: IntelligenceRecommendation[]
  }
  salesChart: {
    days: SalesDay[]
    totalSales: number
    totalAppointments: number
  }
}

// ─── Unified Fetch ────────────────────────────────────────────

export async function getCommandCenterData(): Promise<CommandCenterData> {
  const { workspace, user } = await loadSession()
  await requireCapability({
    workspaceId: workspace.id,
    userId: user.id,
    capabilityCode: "intel:business_pulse.view",
  })

  const [pulse, pipelineRaw, salesChart] = await Promise.all([
    getBusinessPulse(),
    intelligencePipelineService.runPipeline(workspace.id),
    fetchSalesChart(workspace.id),
  ])

  return {
    pulse,
    pipeline: {
      signals: pipelineRaw.signals,
      context: pipelineRaw.context,
      recommendations: pipelineRaw.recommendations,
    },
    salesChart,
  }
}

// ─── Internal Sales Chart (inlined to avoid double-auth) ──────

async function fetchSalesChart(workspaceId: string) {
  const today = new Date()
  const days: SalesDay[] = []

  for (let i = 6; i >= 0; i--) {
    const date = subDays(today, i)
    const dayStart = startOfDay(date)
    const dayEnd = endOfDay(date)

    const [invoices, appointmentCount] = await Promise.all([
      db.invoice.findMany({
        where: {
          workspaceId,
          createdAt: { gte: dayStart, lte: dayEnd },
          status: { in: ["paid", "partially_paid", "finalized"] },
        },
        include: { payments: true },
      }),
      db.appointment.count({
        where: {
          workspaceId,
          startsAt: { gte: dayStart, lte: dayEnd },
        },
      }),
    ])

    let dailySales = 0
    invoices.forEach((inv) => {
      inv.payments.forEach((p) => {
        dailySales += Number(p.amount)
      })
    })

    days.push({
      date: dayStart.toISOString(),
      label: format(date, "d EEE"),
      sales: dailySales,
      appointments: appointmentCount,
    })
  }

  return {
    days,
    totalSales: days.reduce((s, d) => s + d.sales, 0),
    totalAppointments: days.reduce((s, d) => s + d.appointments, 0),
  }
}
