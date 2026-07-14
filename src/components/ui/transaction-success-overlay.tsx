"use client"

// AdoreU — Transaction Success Overlay
// Inspiration: Razorpay success animation, Stripe receipt reveal
// A cinematic full-screen success moment that celebrates the transaction.
// Sequence: backdrop fade → ring draw → checkmark stroke → pulse burst → text cascade → actions slide

import { useEffect, useState, useRef } from "react"
import { gsap } from "gsap"
import { CurrencyDisplay } from "@/components/ui/currency-display"

interface TransactionSuccessOverlayProps {
  show: boolean
  amount: number
  customerName?: string
  paymentMethod?: string
  invoiceNumber?: string
  onPrintReceipt?: () => void
  onDownloadReceipt?: () => void
  onShareReceipt?: () => void
  onBookNext?: () => void
  onComplete: () => void
  /** If provided, shows rebooking prompt instead of simple close */
  hasRebooking?: boolean
}

// Particle burst component
function ParticleBurst({ play }: { play: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    if (play && containerRef.current) {
      const particles = containerRef.current.children
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i] as HTMLElement
        const angle = (i / 24) * Math.PI * 2
        const distance = 60 + Math.random() * 40
        const delay = Math.random() * 0.15
        
        gsap.fromTo(p, 
          { x: 0, y: 0, opacity: 1, scale: 1 },
          { 
            x: Math.cos(angle) * distance,
            y: Math.sin(angle) * distance,
            opacity: 0,
            scale: 0,
            duration: 0.8,
            delay: 0.6 + delay,
            ease: "power2.out"
          }
        )
      }
    }
  }, [play])

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none">
      {Array.from({ length: 24 }).map((_, i) => {
        // Use deterministic pseudo-randomness for SSR hydration match
        const size = 2 + ((i * 1.618) % 1) * 3
        return (
          <div
            key={i}
            className="absolute left-1/2 top-1/2 rounded-full bg-white opacity-0"
            style={{ width: size, height: size }}
          />
        )
      })}
    </div>
  )
}

// Animated checkmark SVG with stroke drawing
function AnimatedCheckmark({ play }: { play: boolean }) {
  const outerRingRef = useRef<SVGCircleElement>(null)
  const innerRingRef = useRef<SVGCircleElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const checkRef = useRef<SVGPathElement>(null)

  useEffect(() => {
    if (play) {
      if (outerRingRef.current) {
        outerRingRef.current.style.strokeDasharray = "276"
        gsap.fromTo(outerRingRef.current, { strokeDashoffset: 276 }, { strokeDashoffset: 0, duration: 0.6, delay: 0.1, ease: "power2.inOut" })
      }
      if (innerRingRef.current) {
        innerRingRef.current.style.strokeDasharray = "276"
        gsap.fromTo(innerRingRef.current, { strokeDashoffset: 276 }, { strokeDashoffset: 0, duration: 0.8, delay: 0.2, ease: "power2.inOut" })
      }
      if (glowRef.current) {
        gsap.fromTo(glowRef.current, { scale: 0, opacity: 0 }, { scale: 1, opacity: 0, duration: 1.2, delay: 0.5, ease: "power2.out", keyframes: {
          "50%": { scale: 1.8, opacity: 0.6 }
        }})
      }
      if (checkRef.current) {
        checkRef.current.style.strokeDasharray = "100"
        gsap.fromTo(checkRef.current, { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 0.5, delay: 0.7, ease: "power2.inOut" })
      }
    }
  }, [play])

  return (
    <div className="relative w-24 h-24 flex items-center justify-center">
      {/* Outer ring */}
      <svg className="absolute inset-0 w-24 h-24" viewBox="0 0 96 96">
        <circle
          ref={outerRingRef}
          cx="48"
          cy="48"
          r="44"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.5"
        />
        <circle
          ref={innerRingRef}
          cx="48"
          cy="48"
          r="44"
          fill="none"
          stroke="white"
          strokeWidth="1.5"
        />
      </svg>

      {/* Inner glow pulse */}
      <div
        ref={glowRef}
        className="absolute inset-0 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)",
          opacity: 0,
          transform: "scale(0)"
        }}
      />

      {/* Checkmark */}
      <svg className="relative z-10 w-10 h-10" viewBox="0 0 40 40">
        <path
          ref={checkRef}
          d="M10 20 L17 27 L30 14"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <ParticleBurst play={play} />
    </div>
  )
}

export function TransactionSuccessOverlay({
  show,
  amount,
  customerName,
  paymentMethod,
  invoiceNumber,
  onPrintReceipt,
  onDownloadReceipt,
  onShareReceipt,
  onBookNext,
  onComplete,
  hasRebooking,
}: TransactionSuccessOverlayProps) {
  const [isRendered, setIsRendered] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const sweepRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  
  const textContainerRef = useRef<HTMLDivElement>(null)
  const actionContainerRef = useRef<HTMLDivElement>(null)
  const dividerRef = useRef<HTMLDivElement>(null)
  const checkmarkContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (show) setIsRendered(true)
  }, [show])

  useEffect(() => {
    if (show && isRendered) {
      const tl = gsap.timeline()
      if (containerRef.current) tl.fromTo(containerRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0)
      if (backdropRef.current) tl.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0)
      if (sweepRef.current) tl.fromTo(sweepRef.current, { x: "-100%", opacity: 0 }, { x: "100%", opacity: 1, duration: 1.5, ease: "power2.inOut" }, 0.3)
      if (checkmarkContainerRef.current) tl.fromTo(checkmarkContainerRef.current, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: "power2.out" }, 0.1)
      
      if (textContainerRef.current) {
        const children = textContainerRef.current.children
        for (let i = 0; i < children.length; i++) {
          tl.fromTo(children[i], { opacity: 0, y: 16, filter: "blur(4px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.5, ease: "power2.out" }, 1.0 + (i * 0.12))
        }
      }

      if (dividerRef.current) tl.fromTo(dividerRef.current, { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "power2.inOut" }, 1.4)
      if (actionContainerRef.current) tl.fromTo(actionContainerRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, 1.6)
    } else if (!show && isRendered) {
      if (containerRef.current) {
        gsap.to(containerRef.current, { opacity: 0, duration: 0.3, onComplete: () => setIsRendered(false) })
      } else {
        setIsRendered(false)
      }
    }
  }, [show, isRendered])

  if (!isRendered) return null

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden"
      style={{ opacity: 0 }}
    >
      {/* Backdrop: dark with subtle gradient */}
      <div
        ref={backdropRef}
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.03) 0%, #0A0A0A 70%)",
          opacity: 0
        }}
      />

      {/* Ambient light sweep — cinematic */}
      <div
        ref={sweepRef}
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(135deg, transparent 0%, rgba(255,255,255,0.02) 50%, transparent 100%)",
          opacity: 0,
          transform: "translateX(-100%)"
        }}
      />

      {/* Content */}
      <div ref={contentRef} className="relative z-10 flex flex-col items-center max-w-lg w-full px-8">
        {/* Animated Checkmark */}
        <div ref={checkmarkContainerRef} style={{ opacity: 0, transform: "scale(0.5)" }}>
          <AnimatedCheckmark play={show} />
        </div>

        {/* Text cascade */}
        <div ref={textContainerRef} className="flex flex-col items-center text-center mt-8 space-y-3">
          {/* Headline */}
          <p className="text-[10px] uppercase tracking-[0.35em] font-semibold text-adu-text-secondary" style={{ opacity: 0, transform: "translateY(16px)" }}>
            Transaction Complete
          </p>

          {/* Amount — the hero */}
          <div className="mt-1" style={{ opacity: 0, transform: "translateY(16px)" }}>
            <CurrencyDisplay
              amount={amount}
              className="text-[2.8rem] font-extralight text-adu-text tracking-tight leading-none"
            />
          </div>

          {/* Context line */}
          <p className="text-[13px] text-adu-text-muted font-light" style={{ opacity: 0, transform: "translateY(16px)" }}>
            {customerName ? `${customerName}` : "Walk-in Guest"}
            {paymentMethod && (
              <span className="text-adu-text/25"> · {paymentMethod}</span>
            )}
          </p>

          {/* Invoice number */}
          {invoiceNumber && (
            <p className="text-[11px] text-adu-text/20 font-mono tracking-wider mt-1" style={{ opacity: 0, transform: "translateY(16px)" }}>
              {invoiceNumber}
            </p>
          )}
        </div>

        {/* Divider */}
        <div
          ref={dividerRef}
          className="w-12 h-px bg-adu-surface0 mt-8"
          style={{ transform: "scaleX(0)" }}
        />

        {/* Action buttons */}
        <div
          ref={actionContainerRef}
          className="flex flex-col items-center gap-3 mt-8 w-full max-w-sm"
          style={{ opacity: 0, transform: "translateY(20px)" }}
        >
          {/* Receipt actions row */}
          <div className="flex gap-2 w-full">
            {onPrintReceipt && (
              <button
                onClick={onPrintReceipt}
                className="flex-1 h-11 border border-adu-border text-[10px] uppercase tracking-widest font-semibold text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover transition-all rounded-[20px] !"
              >
                Print
              </button>
            )}
            {onDownloadReceipt && (
              <button
                onClick={onDownloadReceipt}
                className="flex-1 h-11 border border-adu-border text-[10px] uppercase tracking-widest font-semibold text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover transition-all rounded-[20px] !"
              >
                Download
              </button>
            )}
            {onShareReceipt && (
              <button
                onClick={onShareReceipt}
                className="flex-1 h-11 border border-adu-border text-[10px] uppercase tracking-widest font-semibold text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover transition-all rounded-[20px] !"
              >
                Share
              </button>
            )}
          </div>

          {/* Primary CTA */}
          {hasRebooking && onBookNext ? (
            <button
              onClick={onBookNext}
              className="w-full h-12 bg-white text-[10px] uppercase tracking-[0.25em] font-semibold text-adu-text-inverse hover:bg-gray-200 transition-colors rounded-[20px] mt-1 !"
            >
              Book Next Visit
            </button>
          ) : null}

          {/* Complete / close */}
          <button
            onClick={onComplete}
            className="w-full h-12 text-adu-text-muted hover:text-adu-text-secondary text-[10px] uppercase tracking-[0.25em] font-semibold transition-colors rounded-[20px]"
          >
            {hasRebooking ? "Skip & Close" : "Done"}
          </button>
        </div>
      </div>
    </div>
  )
}
