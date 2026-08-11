"use client"

// AdoreU — Today Environment
// Linear-grade deep obsidian canvas with ambient top glow beam.

import { createContext, useContext, type ReactNode } from "react"
import type { DayPhase } from "../../types/owner-today.types"

interface TodayEnvironmentCtx {
  dayPhase: DayPhase
}

const Ctx = createContext<TodayEnvironmentCtx>({ dayPhase: "active" })
export const useTodayEnvironment = () => useContext(Ctx)

interface Props {
  dayPhase: DayPhase
  children: ReactNode
}

export function TodayEnvironment({ dayPhase, children }: Props) {
  return (
    <Ctx.Provider value={{ dayPhase }}>
      <div className="relative min-h-screen bg-[#08090b] text-zinc-100 font-sans antialiased">
        <div className="relative z-10">{children}</div>
      </div>
    </Ctx.Provider>
  )
}

