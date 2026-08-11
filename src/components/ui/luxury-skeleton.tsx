import { cn } from "@/lib/utils"

export function LuxurySkeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[12px] bg-transparent border border-adu-border relative",
        className
      )}
      {...props}
    />
  )
}
