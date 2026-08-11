"use client"


import { Banknote } from "lucide-react"

interface PosProcessingOverlayProps {
  open: boolean
}

export function PosProcessingOverlay({ open }: PosProcessingOverlayProps) {
  return (
    <>
      {open && (
        <div 
          className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 animate-in fade-in duration-300"
        >
          <div className="relative flex flex-col items-center justify-center">
            
            {/* Glowing Orbs Behind */}
            <div 
              className="absolute w-48 h-48 rounded-full bg-adu-accent/50 blur-3xl animate-pulse"
            />
            <div 
              className="absolute w-40 h-40 rounded-full bg-adu-accent/60 blur-2xl animate-pulse"
              style={{ animationDelay: "500ms" }}
            />

            {/* Central Icon */}
            <div className="relative z-10 w-32 h-32 rounded-full bg-gradient-to-br from-fuchsia-500 to-violet-600 flex items-center justify-center -[0_0_40px_var(--surface)]">
              <Banknote className="w-5 h-5 text-adu-text" />
            </div>

            {/* Text */}
            <h2 className="relative z-10 mt-10 text-xl tracking-tight font-medium text-adu-text tracking-tight">
              Processing payment
            </h2>
            
          </div>
        </div>
      )}
    </>
  )
}
