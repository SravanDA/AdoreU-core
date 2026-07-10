export const dynamic = "force-dynamic";
import { Suspense } from "react"
import { CommandCenter } from "@/domains/intelligence/components/command-center"
import { getCommandCenterData } from "@/domains/intelligence/actions/intelligence-v3.actions"

export const metadata = {
  title: "Intelligence | AdoreU",
}

async function IntelligenceData() {
  const data = await getCommandCenterData()
  return <CommandCenter data={data} />
}

export default function IntelligencePage() {
  return (
    <div className="w-full min-h-screen bg-[#030303]">
      <Suspense
        fallback={
          <div className="w-full min-h-screen bg-[#030303] flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full border-2 border-white/[0.06] relative">
                <div className="absolute inset-0 rounded-full border-t-2 border-white/20 animate-spin" />
              </div>
              <p className="text-[11px] text-white/20 uppercase tracking-[0.2em]">
                Loading
              </p>
            </div>
          </div>
        }
      >
        <IntelligenceData />
      </Suspense>
    </div>
  )
}
