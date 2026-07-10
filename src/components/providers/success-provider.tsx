"use client"

import React, { createContext, useContext, useState, ReactNode } from "react"
import { SuccessSheet, SuccessConfig } from "../ui/success-sheet"

interface SuccessContextValue {
  showSuccess: (config: SuccessConfig) => void
  hideSuccess: () => void
}

const SuccessContext = createContext<SuccessContextValue | undefined>(undefined)

export function SuccessProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [config, setConfig] = useState<SuccessConfig | null>(null)

  const showSuccess = (newConfig: SuccessConfig) => {
    setConfig(newConfig)
    setOpen(true)
  }

  const hideSuccess = () => {
    setOpen(false)
  }

  return (
    <SuccessContext.Provider value={{ showSuccess, hideSuccess }}>
      {children}
      <SuccessSheet 
        open={open} 
        onOpenChange={setOpen}
        config={config} 
      />
    </SuccessContext.Provider>
  )
}

export function useSuccess() {
  const context = useContext(SuccessContext)
  if (!context) {
    throw new Error("useSuccess must be used within a SuccessProvider")
  }
  return context
}
