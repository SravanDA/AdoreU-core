import { motion, useMotionValue } from "framer-motion"
import { useEffect } from "react"

// A bulletproof draggable wrapper that instantly resets its transform when drag ends
export function DraggableWrapper({ id, appointment, onDragStart, onDragEnd, onClick, children }: any) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  return (
    <motion.div
      drag
      style={{ x, y }}
      dragMomentum={false}
      onDragStart={onDragStart}
      onDragEnd={(e, info) => {
        // Reset transform INSTANTLY before React re-renders
        x.set(0)
        y.set(0)
        onDragEnd(e, info)
      }}
      onClick={onClick}
      whileDrag={{ scale: 1.02, zIndex: 100, opacity: 0.9, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)" }}
      className="w-full h-full relative outline-none touch-none"
    >
      {children}
    </motion.div>
  )
}
