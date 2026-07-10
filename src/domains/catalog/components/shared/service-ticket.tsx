import { motion } from "framer-motion"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { cn } from "@/lib/utils"

interface ServiceTicketProps {
  id: string
  name: string
  durationMinutes: number
  price: number
  imageUrl?: string | null
  themeColor?: string | null
  onClick?: () => void
  selected?: boolean
  className?: string
  layout?: boolean
}

export function ServiceTicket({
  name,
  durationMinutes,
  price,
  imageUrl,
  themeColor = "#2ED9C3",
  onClick,
  selected,
  className,
  layout
}: ServiceTicketProps) {
  
  // Format duration nicely
  const durationText = durationMinutes >= 60 
    ? `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60 ? durationMinutes % 60 + 'm' : ''}`
    : `${durationMinutes}m`

  const bgHex = themeColor || "#2ED9C3"

  return (
    <motion.button
      layout={layout}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "relative flex flex-col w-full text-left transition-all outline-none rounded-2xl overflow-hidden shadow-lg",
        selected ? "ring-2 ring-white ring-offset-2 ring-offset-black" : "hover:brightness-110",
        className
      )}
      style={{
        // Webkit mask to cut out circles on left and right at exactly the 120px mark (where the divide is)
        WebkitMaskImage: `radial-gradient(circle at 0 120px, transparent 10px, black 11px), radial-gradient(circle at 100% 120px, transparent 10px, black 11px)`,
        WebkitMaskComposite: "source-in",
        maskImage: `radial-gradient(circle at 0 120px, transparent 10px, black 11px), radial-gradient(circle at 100% 120px, transparent 10px, black 11px)`,
        maskComposite: "intersect",
      }}
    >
      {/* Top Section: Image or Gradient */}
      <div className="h-[120px] w-full relative bg-black">
        {imageUrl ? (
          <img src={imageUrl} alt={name} className="w-full h-full object-cover opacity-90" />
        ) : (
          <div 
            className="w-full h-full"
            style={{ 
              background: `linear-gradient(135deg, ${bgHex}80 0%, ${bgHex}20 100%)`,
            }}
          />
        )}
        
      </div>

      {/* Perforated Line */}
      <div className="absolute top-[120px] left-3 right-3 h-0 border-t-2 border-dashed border-black/30 z-10 pointer-events-none" />

      {/* Bottom Section: Details with Theme Color */}
      <div 
        className="flex-1 w-full flex flex-col justify-between p-4 min-h-[110px]"
        style={{ backgroundColor: bgHex }}
      >
        <div className="flex flex-col">
          <h4 className="text-caption font-bold text-black leading-snug uppercase tracking-wide">
            {name}
          </h4>
        </div>
        
        <div className="flex items-end justify-between mt-3">
          <div className="flex flex-col">
            <span className="text-micro font-black text-black/60 uppercase tracking-widest mb-0.5">Duration</span>
            <span className="text-xs font-bold text-black">{durationText}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-micro font-black text-black/60 uppercase tracking-widest mb-0.5">Price</span>
            <CurrencyDisplay amount={price} className="text-xs font-bold text-black" />
          </div>
        </div>
      </div>
    </motion.button>
  )
}
