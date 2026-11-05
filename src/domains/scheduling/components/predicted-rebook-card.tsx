"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CalendarPlus, CalendarDays } from "lucide-react"
import { RebookPrediction } from "../services/rebook-prediction.service"

interface PredictedRebookCardProps {
  predictions: RebookPrediction[]
  customerName: string
  onBookNow?: (prediction: RebookPrediction) => void
}

export function PredictedRebookCard({ predictions, customerName, onBookNow }: PredictedRebookCardProps) {
  if (!predictions || predictions.length === 0) return null

  return (
    <Card className="border-border/50 bg-card rounded-lg">
      <CardHeader className="pb-3 border-b border-border/40">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
            Predicted Return Cycle
          </CardTitle>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Based on {customerName}&apos;s visit cadence, recommended return window.
        </p>
      </CardHeader>
      <CardContent className="p-4 space-y-3">
        {predictions.map((prediction, i) => (
          <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/30 p-3.5 rounded-md border border-border/40">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground">{prediction.serviceName}</span>
                <Badge variant="secondary" className={`text-[10px] font-mono uppercase ${
                  prediction.confidence === "high" 
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                    : prediction.confidence === "medium" 
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/20" 
                    : "bg-muted text-muted-foreground"
                }`}>
                  {prediction.confidence}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Target: {prediction.predictedDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
              </p>
              <span className="text-[11px] text-muted-foreground block mt-1">
                {prediction.reasoning}
              </span>
            </div>
            <Button 
              size="sm" 
              className="bg-foreground text-background hover:bg-foreground/90 shrink-0 text-xs h-8 px-3 rounded-md transition-colors" 
              onClick={() => onBookNow?.(prediction)}
            > 
              <CalendarPlus className="h-3.5 w-3.5 mr-1.5" />
              Book Now
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
