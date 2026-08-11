"use client"

import { Button } from "@/components/ui/button"
import { AlertCircle, RefreshCw } from "lucide-react"

interface TodayErrorProps {
  widgetName: string
  retry?: () => void
}

export function TodayWidgetError({ widgetName, retry }: TodayErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center p-6 border border-adu-border rounded-xl bg-adu-surface text-center space-y-3">
      <div className="w-6 h-6 rounded-full bg-adu-critical/10 flex items-center justify-center">
        <AlertCircle className="w-5 h-5 text-adu-critical" />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">Failed to load {widgetName}</p>
        <p className="text-xs text-muted-foreground mt-1 max-w-[250px]">
          We couldn't reach the server. Your other modules are unaffected.
        </p>
      </div>
      {retry && (
        <Button 
          variant="outline" 
          size="sm" 
          onClick={retry}
          className="mt-2 bg-transparent border-adu-border hover:bg-adu-surface-active"
        >
          <RefreshCw className="w-3 h-3 mr-2" />
          Try again
        </Button>
      )}
    </div>
  )
}
