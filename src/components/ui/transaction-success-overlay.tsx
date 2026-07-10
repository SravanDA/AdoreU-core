"use client"

// AdoreU — Transaction Success Overlay
// Inspiration: Razorpay success animation, Stripe receipt reveal
// A cinematic full-screen success moment that celebrates the transaction.
// Sequence: backdrop fade → ring draw → checkmark stroke → pulse burst → text cascade → actions slide

import { useEffect, useState, useRef } from "react"
import { motion, AnimatePresence, Variants } from "framer-motion"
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
function ParticleBurst() {
  const particles = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2
    const distance = 60 + Math.random() * 40
    const size = 2 + Math.random() * 3
    const delay = Math.random() * 0.15
    return { angle, distance, size, delay, id: i }
  })

  return (
    <div className="absolute inset-0 pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute left-1/2 top-1/2 rounded-full bg-white"
          style={{ width: p.size, height: p.size }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{
            x: Math.cos(p.angle) * p.distance,
            y: Math.sin(p.angle) * p.distance,
            opacity: 0,
            scale: 0,
          }}
          transition={{
            duration: 0.8,
            delay: 0.6 + p.delay,
            ease: [0.16, 1, 0.3, 1],
          }}
        />
      ))}
    </div>
  )
}

// Animated checkmark SVG with stroke drawing
function AnimatedCheckmark() {
  return (
    <div className="relative w-24 h-24 flex items-center justify-center">
      {/* Outer ring */}
      <svg className="absolute inset-0 w-24 h-24" viewBox="0 0 96 96">
        <motion.circle
          cx="48"
          cy="48"
          r="44"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.65, 0, 0.35, 1] }}
        />
        <motion.circle
          cx="48"
          cy="48"
          r="44"
          fill="none"
          stroke="white"
          strokeWidth="1.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.65, 0, 0.35, 1] }}
        />
      </svg>

      {/* Inner glow pulse */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)",
        }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1.8, 1], opacity: [0, 0.6, 0] }}
        transition={{ duration: 1.2, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Checkmark */}
      <svg className="relative z-10 w-10 h-10" viewBox="0 0 40 40">
        <motion.path
          d="M10 20 L17 27 L30 14"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, delay: 0.7, ease: [0.65, 0, 0.35, 1] }}
        />
      </svg>

      <ParticleBurst />
    </div>
  )
}

// Stagger container for text cascade
const textCascade: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 1.0 },
  },
}

const textItem: Variants = {
  hidden: { opacity: 0, y: 16, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as any },
  },
}

const actionSlide: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: 1.6, ease: [0.16, 1, 0.3, 1] as any },
  },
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
  const [showContent, setShowContent] = useState(false)

  useEffect(() => {
    if (show) {
      // Small delay to let backdrop settle
      const timer = setTimeout(() => setShowContent(true), 100)
      return () => clearTimeout(timer)
    } else {
      setShowContent(false)
    }
  }, [show])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="absolute inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
        >
          {/* Backdrop: dark with subtle gradient */}
          <motion.div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.03) 0%, #0A0A0A 70%)",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          />

          {/* Ambient light sweep — cinematic */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(135deg, transparent 0%, rgba(255,255,255,0.02) 50%, transparent 100%)",
            }}
            initial={{ x: "-100%", opacity: 0 }}
            animate={{ x: "100%", opacity: 1 }}
            transition={{ duration: 1.5, delay: 0.3, ease: "easeInOut" }}
          />

          {/* Content */}
          {showContent && (
            <div className="relative z-10 flex flex-col items-center max-w-lg w-full px-8">
              {/* Animated Checkmark */}
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <AnimatedCheckmark />
              </motion.div>

              {/* Text cascade */}
              <motion.div
                className="flex flex-col items-center text-center mt-8 space-y-3"
                variants={textCascade}
                initial="hidden"
                animate="visible"
              >
                {/* Headline */}
                <motion.p
                  variants={textItem}
                  className="text-[10px] uppercase tracking-[0.35em] font-bold text-white/60"
                >
                  Transaction Complete
                </motion.p>

                {/* Amount — the hero */}
                <motion.div variants={textItem} className="mt-1">
                  <CurrencyDisplay
                    amount={amount}
                    className="text-[2.8rem] font-extralight text-white tracking-tight leading-none"
                  />
                </motion.div>

                {/* Context line */}
                <motion.p
                  variants={textItem}
                  className="text-[13px] text-white/40 font-light"
                >
                  {customerName ? `${customerName}` : "Walk-in Guest"}
                  {paymentMethod && (
                    <span className="text-white/25"> · {paymentMethod}</span>
                  )}
                </motion.p>

                {/* Invoice number */}
                {invoiceNumber && (
                  <motion.p
                    variants={textItem}
                    className="text-[11px] text-white/20 font-mono tracking-wider mt-1"
                  >
                    {invoiceNumber}
                  </motion.p>
                )}
              </motion.div>

              {/* Divider */}
              <motion.div
                className="w-12 h-px bg-white/10 mt-8"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.6, delay: 1.4, ease: [0.65, 0, 0.35, 1] }}
              />

              {/* Action buttons */}
              <motion.div
                className="flex flex-col items-center gap-3 mt-8 w-full max-w-sm"
                variants={actionSlide}
                initial="hidden"
                animate="visible"
              >
                {/* Receipt actions row */}
                <div className="flex gap-2 w-full">
                  {onPrintReceipt && (
                    <button
                      onClick={onPrintReceipt}
                      className="flex-1 h-11 border border-white/15 text-[10px] uppercase tracking-widest font-bold /70 hover: hover:bg-white/[0.04] transition-all rounded-[20px] !"
                    >
                      Print
                    </button>
                  )}
                  {onDownloadReceipt && (
                    <button
                      onClick={onDownloadReceipt}
                      className="flex-1 h-11 border border-white/15 text-[10px] uppercase tracking-widest font-bold /70 hover: hover:bg-white/[0.04] transition-all rounded-[20px] !"
                    >
                      Download
                    </button>
                  )}
                  {onShareReceipt && (
                    <button
                      onClick={onShareReceipt}
                      className="flex-1 h-11 border border-white/15 text-[10px] uppercase tracking-widest font-bold /70 hover: hover:bg-white/[0.04] transition-all rounded-[20px] !"
                    >
                      Share
                    </button>
                  )}
                </div>

                {/* Primary CTA */}
                {hasRebooking && onBookNext ? (
                  <button
                    onClick={onBookNext}
                    className="w-full h-12 bg-white text-[10px] uppercase tracking-[0.25em] font-bold hover:bg-gray-200 transition-colors rounded-[20px] mt-1 !"
                  >
                    Book Next Visit
                  </button>
                ) : null}

                {/* Complete / close */}
                <button
                  onClick={onComplete}
                  className="w-full h-12 /40 hover:/70 text-[10px] uppercase tracking-[0.25em] font-bold transition-colors rounded-[20px]"
                >
                  {hasRebooking ? "Skip & Close" : "Done"}
                </button>
              </motion.div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
