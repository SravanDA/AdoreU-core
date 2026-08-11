"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Sparkles, RefreshCcw, Loader2 } from "lucide-react"
import { getAIInsightsAction } from "../actions/reporting.actions"
import ReactMarkdown from 'react-markdown'
import { format } from "date-fns"

interface AIInsightsPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  reportType: string
  reportData: any
}

export function AIInsightsPanel({ open, onOpenChange, reportType, reportData }: AIInsightsPanelProps) {
  const [insights, setInsights] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [generatedAt, setGeneratedAt] = useState<Date | null>(null)

  const generateInsights = async () => {
    if (!reportData || reportData.rows?.length === 0) {
      setError("Not enough data to generate insights for this period.")
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const result = await getAIInsightsAction(reportType, reportData)
      if (result.success) {
        setInsights(result.data)
        setGeneratedAt(new Date())
      } else {
        setError(result.error)
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.")
    } finally {
      setLoading(false)
    }
  }

  // Generate on first open if we don't have insights yet
  useEffect(() => {
    if (open && !insights && !loading && !error) {
      generateInsights()
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md bg-adu-background border-l border-adu-border overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2 text-adu-text">
            <Sparkles className="w-5 h-5 text-adu-neon" />
            AI Insights
          </SheetTitle>
          <SheetDescription className="text-adu-text-secondary">
            Deep analysis of your {reportType} report data.
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col h-full pb-20">
          {loading ? (
            <div className="flex flex-col items-center justify-center flex-1 py-12 text-adu-text-secondary space-y-4">
              <Loader2 className="w-5 h-5 animate-spin text-adu-neon" />
              <p>Analyzing {reportType} data...</p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-md bg-adu-surface border border-adu-border text-adu-warning text-sm">
              {error}
              <Button 
                variant="outline" 
                size="sm" 
                onClick={generateInsights}
                className="mt-3 w-full border-adu-border text-adu-text"
              >
                Try Again
              </Button>
            </div>
          ) : insights ? (
            <div className="flex-1 space-y-6">
              <div className="prose prose-invert prose-p:text-adu-text-secondary prose-li:text-adu-text-secondary prose-strong:text-adu-text max-w-none">
                <ReactMarkdown>{insights}</ReactMarkdown>
              </div>
              
              <div className="pt-6 mt-6 border-t border-adu-border flex flex-col gap-4">
                {generatedAt && (
                  <p className="text-xs text-adu-text-muted text-center">
                    Generated at {format(generatedAt, 'h:mm a')}
                  </p>
                )}
                <Button 
                  variant="outline" 
                  onClick={generateInsights}
                  className="w-full border-adu-border text-adu-text hover:bg-adu-surface-hover gap-2"
                >
                  <RefreshCcw className="w-4 h-4" />
                  Regenerate Insights
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}
