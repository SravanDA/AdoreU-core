"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CalendarPlus, Sparkles } from "lucide-react"
import { RebookPrediction } from "../services/rebook-prediction.service"

interface PredictedRebookCardProps {
  predictions: RebookPrediction[]
  customerName: string
  onBookNow?: (prediction: RebookPrediction) => void
}

export function PredictedRebookCard({ predictions, customerName, onBookNow }: PredictedRebookCardProps) {
  if (!predictions || predictions.length === 0) return null

  return (
    <Card className="border-border/40 shadow-sm bg-adu-surface">
      <CardHeader className="pb-3 border-b border-indigo-100/50">
        <div className="flex items-center justify-between">
          <CardTitle className="text-subheading leading-relaxed font-medium flex items-center gap-2 text-indigo-900">
            <Sparkles className="h-4 w-4 text-indigo-500" />
            AI Rebook Prediction
          </CardTitle>
        </div>
        <p className="text-micro uppercase tracking-widest text-indigo-700/80 mt-1">
          Based on {customerName}&apos;s visit history, here is when they should return.
        </p>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        {predictions.map((prediction, i) => (
          <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-adu-surface-hover0 p-3 rounded-[20px] border border-indigo-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-indigo-950">{prediction.serviceName}</span>
                <Badge variant="secondary" className={`text-micro uppercase tracking-wider ${ prediction.confidence === "high" ? "bg-green-900 text-green-100" : prediction.confidence === "medium" ? "bg-amber-900 text-amber-100" : "bg-slate-800 text-adu-text" }`}>
                  {prediction.confidence} confidence
                </Badge>
              </div>
              <p className="text-caption font-medium tracking-wide font-semibold text-indigo-700 mt-1">
                Target Date: {prediction.predictedDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
              </p>
                <span className="text-micro uppercase tracking-wider font-semibold text-green-950 bg-green-100 px-2 py-0.5 rounded-[12px]">
                {prediction.reasoning}
              </span>
            </div>
            <Button 
              size="sm" 
              className="bg-indigo-600 hover:bg-indigo-700 shrink-0" onClick={() => onBookNow?.(prediction)} > <CalendarPlus className="h-4 w-4 mr-2" />
              Book Now
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
