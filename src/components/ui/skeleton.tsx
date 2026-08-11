import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("adu-shimmer rounded-[12px] bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
