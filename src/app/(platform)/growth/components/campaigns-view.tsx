"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { ActionButton } from "@/components/ui/action-button"
import { Plus, Mail, MessageSquare, ArrowUpRight, TrendingUp, Users } from "lucide-react"

const METRICS = [
  { label: "Active Campaigns", value: "4", icon: Mail, trend: "+2 this month" },
  { label: "Emails Sent", value: "12,450", icon: MessageSquare, trend: "+15% vs last month" },
  { label: "Total Revenue Generated", value: "₹45,200", icon: TrendingUp, trend: "+8% vs last month" },
  { label: "New Clients Acquired", value: "142", icon: Users, trend: "+24% vs last month" },
]

const CAMPAIGNS = [
  { id: 1, name: "Summer Special Promotion", type: "Email", status: "Active", sent: 4500, opens: "45%", clicks: "12%", revenue: "₹12,400" },
  { id: 2, name: "Re-engagement: Lost Clients", type: "SMS", status: "Active", sent: 1200, opens: "98%", clicks: "24%", revenue: "₹8,900" },
  { id: 3, name: "VIP Early Access", type: "Email", status: "Scheduled", sent: 0, opens: "-", clicks: "-", revenue: "-" },
  { id: 4, name: "Mother's Day Gift Cards", type: "Email", status: "Completed", sent: 6800, opens: "52%", clicks: "18%", revenue: "₹24,500" },
]

export function CampaignsView() {
  return (
    <div className="flex flex-col gap-8 max-w-6xl p-8 md:p-12 pb-20 animate-in fade-in slide-in-from-bottom-4">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-xl tracking-tight font-medium text-adu-text mb-2 tracking-tight">Campaigns</h1>
          <p className="text-[13px] text-adu-text-secondary max-w-lg">Manage your marketing initiatives, track performance, and drive revenue.</p>
        </div>
        <ActionButton className="text-adu-text-inverse hover:bg-adu-surface-hover rounded-xl">
          <Plus className="w-4 h-4 mr-2" />
          New Campaign
        </ActionButton>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {METRICS.map(metric => (
          <Card key={metric.label} className="bg-adu-surface border-adu-border rounded-xl">
            <CardContent className="p-6 flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div className="p-2 bg-adu-surface rounded-full">
                  <metric.icon className="w-4 h-4 text-adu-text-secondary" />
                </div>
              </div>
              <div>
                <p className="text-lg tracking-tight font-medium text-adu-text tracking-tight">{metric.value}</p>
                <p className="text-[13px] text-adu-text-secondary font-medium">{metric.label}</p>
              </div>
              <p className="text-[11px] text-pulse-green font-medium tracking-tight">{metric.trend}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Campaigns List */}
      <div className="bg-adu-surface border border-adu-border rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-adu-border flex justify-between items-center">
          <h3 className="text-[15px] font-medium text-adu-text">All Campaigns</h3>
          <button className="text-[13px] text-adu-text-secondary hover:text-adu-text transition-colors flex items-center gap-1">
            View all <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
        
        <div className="divide-y divide-white/10">
          {CAMPAIGNS.map(campaign => (
            <div key={campaign.id} className="px-6 py-4 flex items-center justify-between hover:bg-adu-surface-hover transition-colors cursor-pointer group">
              <div className="flex items-center gap-4 min-w-[300px]">
                <div className={`w-2 h-2 rounded-full ${
                  campaign.status === 'Active' ? 'bg-pulse-green' : 
                  campaign.status === 'Scheduled' ? 'bg-acid-lime' : 'bg-adu-surface0'
                }`} />
                <div>
                  <p className="text-[14px] font-medium text-adu-text group-hover:text-adu-text transition-colors">{campaign.name}</p>
                  <p className="text-[12px] text-adu-text-secondary">{campaign.type} · {campaign.status}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-12 text-[13px]">
                <div className="flex flex-col items-end">
                  <span className="text-adu-text-muted mb-1">Sent</span>
                  <span className="text-adu-text font-medium">{campaign.sent.toLocaleString()}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-adu-text-muted mb-1">Opens</span>
                  <span className="text-adu-text font-medium">{campaign.opens}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-adu-text-muted mb-1">Clicks</span>
                  <span className="text-adu-text font-medium">{campaign.clicks}</span>
                </div>
                <div className="flex flex-col items-end min-w-[80px]">
                  <span className="text-adu-text-muted mb-1">Revenue</span>
                  <span className="text-pulse-green font-medium">{campaign.revenue}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
