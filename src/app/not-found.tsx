// AdoreU — Hospitality-Grade 404
// Even when lost, the experience should feel premium.

import Link from "next/link"

export default function NotFound() {
  return (
    <div className="flex-1 flex items-center justify-center bg-black min-h-screen">
      <div className="text-center max-w-sm px-8">
        <p className="text-white/15 text-[72px] font-bold tracking-tighter mb-4">
          404
        </p>
        <p className="text-white text-heading font-semibold tracking-tight mb-3">
          This page doesn't exist.
        </p>
        <p className="text-white/40 text-body font-normal leading-relaxed mb-8">
          The page you're looking for may have moved, or the link might be outdated.
          Let's get you back on track.
        </p>
        <Link
          href="/today"
          className="inline-block px-6 py-3 bg-[#FFFB56] text-black text-caption font-semibold tracking-wide rounded-[16px] hover:bg-[#FFFB56]/90 transition-colors"
        >
          Go to Today
        </Link>
      </div>
    </div>
  )
}
