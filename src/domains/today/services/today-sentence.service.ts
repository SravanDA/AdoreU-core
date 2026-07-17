// AdoreU — Today Domain: Sentence Composition Service
// Owner: today domain
// Rule: Composes the single pre-interpreted operational sentence. Pure function.

import type { PulseData, FloorData, DayArcData } from "../types/owner-today.types"

export const todaySentenceService = {
  /**
   * Transforms raw operational data into a single human-readable sentence.
   */
  compose(pulse: PulseData, floor: FloorData, dayArc: DayArcData): string {
    const activeChairs = floor.inService.length
    const totalStaff = floor.staff.filter(s => s.status !== "off_duty" && s.status !== "absent").length
    const idleChairs = Math.max(0, totalStaff - activeChairs)

    // 1. Day Closing Phase
    if (dayArc.phase === "closing") {
      const remaining = dayArc.remaining > 0 ? `${dayArc.remaining} checkouts remaining` : "all checkouts complete"
      return `Winding down · ${remaining}`
    }

    // 2. Setup Segment 1: Floor State
    let segment1 = ""
    if (activeChairs === 0) {
      if (dayArc.phase === "morning") segment1 = "Quiet morning"
      else segment1 = "Quiet afternoon"
    } else if (totalStaff > 0 && activeChairs >= totalStaff) {
      segment1 = `All ${totalStaff} chairs occupied`
    } else {
      segment1 = `${activeChairs} guests being served`
      if (idleChairs > 2) {
        segment1 = `Quiet ${dayArc.phase === "morning" ? "morning" : "afternoon"} · ${activeChairs} guests in service · ${idleChairs} chairs available`
      }
    }

    // 3. Setup Segment 2: Attention Signal
    let segment2 = ""
    const longWait = floor.waiting.find(w => w.waitingMinutes > 15)
    
    if (longWait) {
      segment2 = "one guest has been waiting longer than expected"
    } else if (pulse.status === "attention" || pulse.status === "at_risk") {
      // Use the computed reason (e.g. staff running late)
      if (pulse.statusReason && !pulse.statusReason.includes("waiting")) {
        segment2 = pulse.statusReason.toLowerCase()
      }
    }

    // 4. Setup Segment 3: Horizon
    let segment3 = ""
    if (pulse.nextGap) {
      segment3 = `next gap at ${pulse.nextGap.time}`
    } else if (dayArc.remaining === 0 && activeChairs > 0) {
      segment3 = "no more appointments today"
    }

    // Combine segments
    const parts = []
    if (segment1) parts.push(segment1)
    if (segment2) parts.push(segment2)
    if (segment3) parts.push(segment3)

    let sentence = parts.filter(Boolean).join(" · ")
    // Ensure lowercase for middle parts, keep first letter capitalized
    if (sentence.length > 0) {
      sentence = sentence.charAt(0).toUpperCase() + sentence.slice(1)
    }

    return sentence
  }
}
