import { motion } from "framer-motion"
import { Sparkles, Plus } from "lucide-react"

interface UpsellRecommendation {
  id: string
  name: string
  price: number
  type: string
  reason: string
}

interface SmartCartUpsellProps {
  recommendation: UpsellRecommendation
  onAdd: (recommendation: UpsellRecommendation) => void
}

export function SmartCartUpsell({ recommendation, onAdd }: SmartCartUpsellProps) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0, overflow: "hidden" }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="mb-4 mx-4"
    >
      <div className="relative rounded-xl border border-primary/30 bg-primary/5 p-4 overflow-hidden">
        {/* Subtle glowing animated background effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-violet-500/10 translate-x-[-100%] animate-[shimmer_3s_infinite]" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-widest">Smart Cart Suggests</span>
          </div>
          
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h4 className="text-sm font-medium text-adu-text">{recommendation.name}</h4>
              <p className="text-[13px] text-adu-text-secondary mt-1">{recommendation.reason}</p>
            </div>
            
            <button
              onClick={() => onAdd(recommendation)}
              className="flex items-center gap-1.5 shrink-0 bg-primary/10 hover:bg-primary/20 border border-primary/20 hover:border-primary/40 text-primary text-xs font-medium px-3 py-1.5 rounded-full transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add ${(recommendation.price).toFixed(2)}</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
