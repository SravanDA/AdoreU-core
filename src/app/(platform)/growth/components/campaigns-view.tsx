"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Mail, MessageSquare, ArrowUpRight, TrendingUp, Users } from "lucide-react"

const METRICS = [
  { label: "Active Campaigns", value: "4", icon: Mail, trend: "+2 this month" },
  { label: "Messages Dispatched", value: "12,450", icon: MessageSquare, trend: "+15% vs last month" },
  { label: "Revenue Attributed", value: "₹45,200", icon: TrendingUp, trend: "+8% vs last month" },
  { label: "New Clients Acquired", value: "142", icon: Users, trend: "+24% vs last month" },
]

const CAMPAIGNS = [
  { id: 1, name: "Summer Refresh Promotion", type: "WhatsApp", status: "Active", sent: 4500, opens: "45%", clicks: "12%", revenue: "₹12,400" },
  { id: 2, name: "Re-engagement: Lapsed Clients", type: "SMS", status: "Active", sent: 1200, opens: "98%", clicks: "24%", revenue: "₹8,900" },
  { id: 3, name: "VIP Early Access", type: "WhatsApp", status: "Scheduled", sent: 0, opens: "-", clicks: "-", revenue: "-" },
  { id: 4, name: "Festive Gift Cards Special", type: "Email", status: "Completed", sent: 6800, opens: "52%", clicks: "18%", revenue: "₹24,500" },
]

export function CampaignsView() {
  return (
    <div className="flex flex-col gap-6 max-w-6xl p-8 md:p-12 pb-20 animate-in fade-in">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-xl font-medium text-foreground tracking-tight">Campaigns & Outreach</h1>
          <p className="text-xs text-muted-foreground mt-1 max-w-lg">Manage automated client re-engagement, seasonal promotions, and revenue attribution.</p>
        </div>
        <Button className="bg-foreground text-background hover:bg-foreground/90 text-xs h-8 px-3 rounded-md transition-colors">
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          New Campaign
        </Button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {METRICS.map(metric => (
          <Card key={metric.label} className="bg-card border-border/50 rounded-lg">
            <CardContent className="p-4 flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div className="p-1.5 bg-muted/60 rounded-md text-muted-foreground border border-border/40">
                  <metric.icon className="w-3.5 h-3.5" />
                </div>
                <span className="text-[10px] font-mono text-emerald-400 font-medium">{metric.trend}</span>
              </div>
              <div>
                <p className="text-lg font-medium text-foreground tracking-tight font-mono">{metric.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{metric.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Campaigns List */}
      <div className="bg-card border border-border/50 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border/40 flex justify-between items-center">
          <h3 className="text-xs font-mono font-medium text-muted-foreground uppercase tracking-wider">All Campaigns</h3>
          <button className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
            Export <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
        
        <div className="divide-y divide-border/40">
          {CAMPAIGNS.map(campaign => (
            <div key={campaign.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3.5 min-w-[260px]">
                <div className={`w-2 h-2 rounded-full ${
                  campaign.status === 'Active' ? 'bg-emerald-400' : 
                  campaign.status === 'Scheduled' ? 'bg-amber-400' : 'bg-muted-foreground/40'
                }`} />
                <div>
                  <p className="text-xs font-medium text-foreground group-hover:text-foreground transition-colors">{campaign.name}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{campaign.type} · {campaign.status}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-8 md:gap-12 text-xs font-mono">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] text-muted-foreground/70 uppercase">Sent</span>
                  <span className="text-foreground font-medium">{campaign.sent.toLocaleString()}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] text-muted-foreground/70 uppercase">Opens</span>
                  <span className="text-foreground font-medium">{campaign.opens}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] text-muted-foreground/70 uppercase">Clicks</span>
                  <span className="text-foreground font-medium">{campaign.clicks}</span>
                </div>
                <div className="flex flex-col items-end min-w-[80px]">
                  <span className="text-[10px] text-muted-foreground/70 uppercase">Revenue</span>
                  <span className="text-emerald-400 font-medium">{campaign.revenue}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
