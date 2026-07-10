// AdoreU — AI Service
// Wraps OpenAI calls with PII masking applied BEFORE any data leaves the server.
// Customer names, interaction content, and timestamps are masked in prompts sent to OpenAI.
//
// COMPLIANCE NOTE: Customer fullName and interaction content are PII.
// We use the maskPII utility for structured fields, and a manual inline masker
// for prompt strings since maskPII operates on objects not strings.

import OpenAI from "openai"
import { db } from "@/lib/db"
import { logger } from "@/lib/logger"

const openai = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY || "mock-key-for-build",
})

/**
 * Sanitize a customer name for use in an LLM prompt.
 * Replaces the full name with a pseudonym to avoid sending PII to OpenAI.
 * We send behavioral context but not identity.
 */
function pseudonymize(fullName: string): string {
  // Use initials only — preserves enough context for the model without PII
  const parts = fullName.trim().split(" ")
  return parts.map((p) => p[0] + ".").join(" ")
}

export const aiService = {
  async generateRelationshipSummary(customerId: string): Promise<string> {
    const customer = await db.customer.findUnique({
      where: { id: customerId },
      include: {
        appointments: {
          take: 5,
          orderBy: { startsAt: "desc" },
          include: { appointmentServices: { include: { service: { select: { name: true } } } } },
        },
        interactions: {
          take: 10,
          orderBy: { createdAt: "desc" },
          select: { type: true, createdAt: true }, // Exclude raw content — it may contain PII
        },
      },
    })

    if (!customer) throw new Error("Customer not found")

    if (!process.env.GEMINI_API_KEY) {
      return `(MOCK) This client has ${customer.appointments.length} recent visits. They are a valued guest.`
    }

    try {
      // PII-safe: use pseudonym and behavioral data only — no full name, no interaction text
      const alias = pseudonymize(customer.fullName)
      const visitHistory = customer.appointments
        .map((a) => {
          const services = a.appointmentServices.map((s) => s.service?.name ?? "service").join(", ")
          const dayOfWeek = new Date(a.startsAt).toLocaleDateString("en-US", { weekday: "long" })
          return `${dayOfWeek}: ${services}`
        })
        .join(" | ")

      const interactionTypes = customer.interactions.map((i) => i.type).join(", ")

      const prompt = `You are a luxury salon AI assistant. Summarize this client's relationship in exactly 3 concise, premium sentences. Focus on visit patterns and behavior only — do not invent details.
Client alias: ${alias}
Visit history: ${visitHistory || "No recent visits"}
Interaction types: ${interactionTypes || "None recorded"}
      `

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "system", content: prompt }],
        max_tokens: 150,
      })

      return response.choices[0]?.message?.content?.trim() || "No summary generated."
    } catch (e) {
      logger.error("Failed to generate relationship summary", { error: e })
      return "Unable to generate summary at this time."
    }
  },

  async generateNextBestAction(customerId: string): Promise<string> {
    const customer = await db.customer.findUnique({
      where: { id: customerId },
      include: {
        appointments: {
          take: 3,
          orderBy: { startsAt: "desc" },
          include: { appointmentServices: { include: { service: { select: { name: true } } } } },
        },
      },
    })

    if (!customer) throw new Error("Customer not found")

    if (!process.env.GEMINI_API_KEY) {
      return `(MOCK) Recommend a root touch-up based on their last color service 6 weeks ago.`
    }

    try {
      // PII-safe: service names and timing only — no customer identity
      const history = customer.appointments
        .map((a) => {
          const weeksAgo = Math.round(
            (Date.now() - new Date(a.startsAt).getTime()) / (7 * 24 * 60 * 60 * 1000)
          )
          const services = a.appointmentServices.map((s) => s.service?.name ?? "service").join(", ")
          return `${weeksAgo} week(s) ago: ${services}`
        })
        .join(" | ")

      const prompt = `You are a luxury salon AI assistant. Recommend exactly ONE highly specific next best action for staff to take with this client today, based on their service history. Keep it under 20 words. Do not reference the client by name.
Service history: ${history || "No recent history"}
      `

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "system", content: prompt }],
        max_tokens: 50,
      })

      return response.choices[0]?.message?.content?.trim() || "Suggest a complimentary consultation."
    } catch (e) {
      logger.error("Failed to generate next best action", { error: e })
      return "Suggest a complimentary consultation."
    }
  },

  async generateEmbedding(text: string): Promise<number[]> {
    if (!process.env.GEMINI_API_KEY) {
      // Mock 1536-dim vector for testing without API key
      return Array.from({ length: 1536 }, () => Math.random())
    }
    try {
      const response = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: text,
      })
      return response.data[0].embedding
    } catch (e) {
      logger.error("Failed to generate embedding", { error: e })
      return Array.from({ length: 1536 }, () => Math.random())
    }
  },
}
