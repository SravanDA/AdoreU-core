"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle2, XCircle } from "lucide-react"

interface WaitlistEntry {
  id: string
  customer: { fullName: string; phone: string | null }
  service: { name: string } | null
  staff: { fullName: string } | null
  preferredDate: Date | null
  preferredTime: string | null
  notes: string | null
  status: string
}

export function WaitlistCard({ entries }: { entries: WaitlistEntry[] }) {
  if (entries.length === 0) {
    return null
  }

  return (
    <Card className="border-border/40 shadow-sm">
      <CardHeader className="pb-3 border-b border-border/40">
        <div className="flex items-center justify-between">
          <CardTitle className="text-[15px] leading-relaxed font-medium flex items-center gap-2">
            Waitlist
            <Badge variant="secondary" className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-none">
              {entries.length} Waiting
            </Badge>
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border/40">
          {entries.map((entry) => (
            <div key={entry.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
              <div>
                <p className="font-medium text-[13px] tracking-wide">{entry.customer.fullName}</p>
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-muted-foreground mt-1">
                  <span>{entry.service?.name || "Any Service"}</span>
                  <span>•</span>
                  <span>{entry.staff?.fullName || "Any Staff"}</span>
                </div>
                {entry.preferredDate && (
                  <p className="text-[11px] uppercase tracking-widest text-muted-foreground mt-1">
                    Prefers: {new Date(entry.preferredDate).toLocaleDateString()} {entry.preferredTime && `(${entry.preferredTime})`}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <Button size="icon" variant="ghost" className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50">
                  <CheckCircle2 className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50">
                  <XCircle className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
