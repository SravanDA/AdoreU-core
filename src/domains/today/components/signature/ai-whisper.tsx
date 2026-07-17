"use client"

import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"

interface AIWhisperProps {
  whispers: string[]
  className?: string
}

export function AIWhisper({ whispers, className }: AIWhisperProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFading, setIsFading] = useState(false)

  useEffect(() => {
    if (!whispers || whispers.length <= 1) return

    const rotationInterval = setInterval(() => {
      setIsFading(true)
      
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % whispers.length)
        setIsFading(false)
      }, 500) // 500ms fade duration
      
    }, 8000) // Rotate every 8 seconds

    return () => clearInterval(rotationInterval)
  }, [whispers])

  if (!whispers || whispers.length === 0) return null

  return (
    <div className={cn("relative h-6 flex items-center overflow-hidden", className)}>
      <p 
        className={cn(
          "text-[14px] text-adu-text-secondary italic font-light tracking-wide transition-opacity duration-500",
          isFading ? "opacity-0" : "opacity-100"
        )}
      >
        {whispers[currentIndex]}
      </p>
    </div>
  )
}
