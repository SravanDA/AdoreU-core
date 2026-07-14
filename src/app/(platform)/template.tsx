"use client"

import { useRef, useEffect } from "react"
import { gsap } from "gsap"
import { luxuryEase, luxuryDuration } from "@/lib/motion"

export default function Template({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(ref.current, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: luxuryDuration.fluid, ease: luxuryEase.fluid, overwrite: true })
  }, [])

  return (
    <div ref={ref} className="flex flex-col h-full w-full" style={{ opacity: 0 }}>
      {children}
    </div>
  )
}
