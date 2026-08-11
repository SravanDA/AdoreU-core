"use client"

import { useEffect, useRef, useState } from "react"
import { gsap } from "gsap"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export function MagicClient({ businessName }: { businessName: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const pillsRef = useRef<HTMLDivElement>(null)
  
  const [showButton, setShowButton] = useState(false)

  useEffect(() => {
    // 1. Initial logo spin and scale
    gsap.fromTo(logoRef.current, 
      { rotate: -90, scale: 0.8, opacity: 0 }, 
      { rotate: 0, scale: 1, opacity: 1, duration: 1.2, ease: "power3.out" }
    )

    // 2. Content fade in
    gsap.fromTo(contentRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, delay: 0.8, ease: "power2.out" }
    )

    // 3. Staggered pills
    if (pillsRef.current) {
      gsap.fromTo(pillsRef.current.children,
        { opacity: 0, x: -10 },
        { opacity: 1, x: 0, duration: 0.5, stagger: 0.15, delay: 1.2, ease: "power2.out" }
      )
    }

    // 4. Show CTA
    setTimeout(() => {
      setShowButton(true)
    }, 2000)

  }, [])

  return (
    <div className="min-h-screen bg-black flex justify-center selection:bg-adu-surface0">
      <div 
        ref={containerRef}
        className="w-full max-w-[600px] border-l border-r border-adu-border min-h-screen flex flex-col justify-center px-12 lg:px-16 relative"
      >
        
        <div ref={logoRef} className="mb-12 flex justify-start">
          <Image 
            src="/logo-aU.png" 
            alt="AdoreU Logo" 
            width={64} 
            height={64} 
            priority
            className="opacity-90 mix-blend-screen"
          />
        </div>

        <div ref={contentRef} className="mb-12">
          <h1 className="text-[32px] tracking-tight text-white font-medium mb-3" style={{ textWrap: "balance" }}>
            Welcome to AdoreU, {businessName}.
          </h1>
          <p className="text-[16px] text-adu-text-secondary tracking-tight font-light">
            Your workspace is ready. Let&apos;s make today great.
          </p>
        </div>

        <div ref={pillsRef} className="space-y-4 mb-16">
          <div className="flex items-center gap-4 text-[14px] text-adu-text-secondary">
            <div className="w-8 h-8 rounded-full bg-adu-surface flex items-center justify-center text-adu-text">📅</div>
            Smart booking calendar
          </div>
          <div className="flex items-center gap-4 text-[14px] text-adu-text-secondary">
            <div className="w-8 h-8 rounded-full bg-adu-surface flex items-center justify-center text-adu-text">👥</div>
            Team management
          </div>
          <div className="flex items-center gap-4 text-[14px] text-adu-text-secondary">
            <div className="w-8 h-8 rounded-full bg-adu-surface flex items-center justify-center text-adu-text">💳</div>
            Instant checkout
          </div>
        </div>

        <div className={`transition-all duration-700 ease-out ${showButton ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <Link
            href="/calendar"
            className="flex items-center justify-center w-full text-[13px] uppercase tracking-tight font-medium bg-adu-neon text-white hover:bg-adu-neon/90 h-[56px] rounded-xl"
          >
            Open my calendar →
          </Link>
        </div>
        
      </div>
    </div>
  )
}
