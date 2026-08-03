import { cn } from "@/lib/utils"

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-adu-border/40", className)}
      {...props}
    />
  )
}

// ─── Client Profile Card Skeleton ─────────────────────────────────────────────
export function ClientProfileCardSkeleton() {
  return (
    <div className="flex flex-col space-y-4 p-6 border border-adu-border rounded-[24px] bg-adu-background">
      <div className="flex items-center space-x-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-5 w-[140px]" />
          <Skeleton className="h-4 w-[100px]" />
        </div>
      </div>
      <div className="pt-4 border-t border-adu-border/50 flex items-center justify-between">
        <div className="space-y-1">
          <Skeleton className="h-3 w-[80px]" />
          <Skeleton className="h-4 w-[60px]" />
        </div>
        <div className="space-y-1">
          <Skeleton className="h-3 w-[80px]" />
          <Skeleton className="h-4 w-[60px]" />
        </div>
        <div className="space-y-1">
          <Skeleton className="h-3 w-[80px]" />
          <Skeleton className="h-4 w-[60px]" />
        </div>
      </div>
    </div>
  )
}

// ─── Appointment Detail Drawer Skeleton ───────────────────────────────────────
export function AppointmentDetailDrawerSkeleton() {
  return (
    <div className="p-6 h-full flex flex-col space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-[200px]" />
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
      
      <div className="flex items-center space-x-4 mt-6">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-5 w-[160px]" />
          <Skeleton className="h-4 w-[120px]" />
        </div>
      </div>

      <div className="space-y-3 mt-8">
        <Skeleton className="h-4 w-[80px]" />
        <Skeleton className="h-12 w-full rounded-[12px]" />
      </div>

      <div className="space-y-3 mt-6">
        <Skeleton className="h-4 w-[80px]" />
        <Skeleton className="h-16 w-full rounded-[12px]" />
      </div>

      <div className="mt-auto space-y-3 pb-6">
        <Skeleton className="h-12 w-full rounded-full" />
        <Skeleton className="h-12 w-full rounded-full" />
      </div>
    </div>
  )
}

// ─── Table Row Skeleton ───────────────────────────────────────────────────────
export function TableRowSkeleton({ columns = 4 }: { columns?: number }) {
  return (
    <div className="flex items-center w-full py-4 px-4 border-b border-adu-border/40">
      {Array.from({ length: columns }).map((_, i) => (
        <div key={i} className="flex-1 px-2">
          <Skeleton className="h-4 w-3/4" />
        </div>
      ))}
      <div className="w-10">
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
    </div>
  )
}

// ─── Timeline Event Card Skeleton ─────────────────────────────────────────────
export function TimelineEventCardSkeleton() {
  return (
    <div className="relative pl-8 py-4">
      <div className="absolute left-[-5px] top-5 h-3 w-3 rounded-full bg-adu-border/50 animate-pulse" />
      <div className="p-4 border border-adu-border rounded-[16px] bg-adu-surface space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Skeleton className="h-6 w-6 rounded-md" />
            <Skeleton className="h-4 w-[120px]" />
          </div>
          <Skeleton className="h-3 w-[60px]" />
        </div>
        <Skeleton className="h-10 w-full rounded-md" />
      </div>
    </div>
  )
}
