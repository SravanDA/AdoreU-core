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
          className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in duration-300"
        >
          <div className="relative flex flex-col items-center justify-center">
            
            {/* Glowing Orbs Behind */}
            <div 
              className="absolute w-48 h-48 rounded-full bg-fuchsia-600/50 blur-3xl animate-pulse"
            />
            <div 
              className="absolute w-40 h-40 rounded-full bg-violet-600/60 blur-2xl animate-pulse"
              style={{ animationDelay: "500ms" }}
            />

            {/* Central Icon */}
            <div className="relative z-10 w-32 h-32 rounded-full bg-gradient-to-br from-fuchsia-500 to-violet-600 flex items-center justify-center shadow-[0_0_40px_rgba(139,92,246,0.6)]">
              <Banknote className="w-14 h-14 text-adu-text" />
            </div>

            {/* Text */}
            <h2 className="relative z-10 mt-10 text-3xl font-semibold text-adu-text tracking-tight">
              Processing payment
            </h2>
            
          </div>
        </div>
      )}
    </>
  )
}
