"use client"

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-full w-full adu-reveal">
      {children}
    </div>
  )
}
