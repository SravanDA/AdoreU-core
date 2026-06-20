"use client"

interface DailyBriefProps {
  text: string
}

export function DailyBrief({ text }: DailyBriefProps) {
  return (
    <div className="py-6 md:py-8">
      <h2 className="text-[11px] font-semibold text-adu-text-muted mb-4 uppercase tracking-widest">
        Daily Brief
      </h2>
      <p className="text-2xl md:text-2xl font-medium tracking-tight lg:text-4xl text-white leading-[1.3] max-w-4xl">
        {text}
      </p>
    </div>
  )
}
