"use client"

import { Button } from "@/components/ui/button"
import { AlertCircle, RefreshCw } from "lucide-react"

interface TodayErrorProps {
  widgetName: string
  retry?: () => void
}

export function TodayWidgetError({ widgetName, retry }: TodayErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center p-6 border border-adu-border rounded-2xl bg-adu-surface text-center space-y-3">
      <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
        <AlertCircle className="w-5 h-5 text-red-500" />
      </div>
      <div>
        <p className="text-sm font-medium text-[#ededed]">Failed to load {widgetName}</p>
        <p className="text-xs text-[#888888] mt-1 max-w-[250px]">
          We couldn't reach the server. Your other modules are unaffected.
        </p>
      </div>
      {retry && (
        <Button 
          variant="outline" 
          size="sm" 
          onClick={retry}
          className="mt-2 bg-transparent border-adu-border hover:bg-[#222]"
        >
          <RefreshCw className="w-3 h-3 mr-2" />
          Try again
        </Button>
      )}
    </div>
  )
}
