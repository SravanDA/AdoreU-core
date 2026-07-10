import { cn } from "@/lib/utils"

export function LuxurySkeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[20px] bg-transparent border border-white/15 relative",
        className
      )}
      {...props}
    />
  )
}
