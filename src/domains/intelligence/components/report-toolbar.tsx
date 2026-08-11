"use client"

import { Button } from "@/components/ui/button"
import { Sparkles, Download, BarChart2, Calendar as CalendarIcon, Settings, ChevronDown } from "lucide-react"
import { ReportFilters } from "../types/reporting.types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format, subDays, startOfMonth, startOfYear, startOfWeek, endOfWeek, subMonths } from "date-fns"
import { useState } from "react"

interface ReportToolbarProps {
  filters: ReportFilters
  onFilterChange: (filters: ReportFilters) => void
  onDownload: () => void
  showChart: boolean
  onToggleChart: () => void
  onOpenAI: () => void
  reportType: 'sales' | 'staff' | 'services'
}

export function ReportToolbar({ 
  filters, 
  onFilterChange, 
  onDownload, 
  showChart, 
  onToggleChart, 
  onOpenAI,
  reportType
}: ReportToolbarProps) {
  
  // Basic date preset handling (in a real app you'd use a full DateRange picker here)
  const [datePreset, setDatePreset] = useState("this_month")
  
  const handleDatePresetChange = (preset: string) => {
    setDatePreset(preset)
    const today = new Date()
    let from = today, to = today

    switch (preset) {
      case "today":
        from = to = today; break;
      case "yesterday":
        from = to = subDays(today, 1); break;
      case "this_week":
        from = startOfWeek(today); to = endOfWeek(today); break;
      case "this_month":
        from = startOfMonth(today); to = today; break;
      case "last_month":
        from = startOfMonth(subMonths(today, 1)); to = subDays(startOfMonth(today), 1); break;
      case "this_year":
        from = startOfYear(today); to = today; break;
    }

    onFilterChange({ ...filters, dateFrom: from, dateTo: to })
  }

  const PRESET_LABELS: Record<string, string> = {
    today: "Today",
    yesterday: "Yesterday",
    this_week: "This Week",
    this_month: "This Month",
    last_month: "Last Month",
    this_year: "This Year"
  }

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
      
      {/* Filters Section */}
      <div className="flex flex-wrap items-center gap-1.5">
        {/* Date Picker */}
        <Select value={datePreset} onValueChange={(val: any) => handleDatePresetChange(val)}>
          <SelectTrigger className="h-10 px-3 rounded-full bg-transparent hover:bg-foreground/5 border-none text-foreground text-[13px] font-medium transition-colors focus:ring-0">
            <CalendarIcon className="w-4 h-4 mr-2 text-foreground/50" />
            <span>{PRESET_LABELS[datePreset] || "Select Date"}</span>
            <ChevronDown className="w-4 h-4 ml-2 opacity-50" />
          </SelectTrigger>
          <SelectContent className="bg-adu-surface border-adu-tint/[0.06] text-foreground">
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="yesterday">Yesterday</SelectItem>
            <SelectItem value="this_week">This Week</SelectItem>
            <SelectItem value="this_month">This Month</SelectItem>
            <SelectItem value="last_month">Last Month</SelectItem>
            <SelectItem value="this_year">This Year</SelectItem>
          </SelectContent>
        </Select>

        {/* Dynamic Filters based on report type */}
        {reportType === 'sales' && (
          <Select 
            value={filters.itemType || 'all'} 
            onValueChange={(val) => onFilterChange({ ...filters, itemType: val as any })}
          >
            <SelectTrigger className="h-10 px-3 rounded-full bg-transparent hover:bg-foreground/5 border-none text-foreground text-[13px] font-medium transition-colors focus:ring-0">
              <span>
                {filters.itemType === 'all' ? 'All Items' : 
                 filters.itemType === 'service' ? 'Services' :
                 filters.itemType === 'product' ? 'Products' :
                 filters.itemType === 'membership' ? 'Memberships' :
                 filters.itemType === 'package' ? 'Packages' : 'All Items'}
              </span>
              <ChevronDown className="w-4 h-4 ml-2 opacity-50" />
            </SelectTrigger>
            <SelectContent className="bg-adu-surface border-adu-tint/[0.06] text-foreground">
              <SelectItem value="all">All Items</SelectItem>
              <SelectItem value="service">Services</SelectItem>
              <SelectItem value="product">Products</SelectItem>
              <SelectItem value="membership">Memberships</SelectItem>
              <SelectItem value="package">Packages</SelectItem>
            </SelectContent>
          </Select>
        )}

        {reportType === 'staff' && (
          <Select 
            value={filters.metric || 'revenue'} 
            onValueChange={(val) => onFilterChange({ ...filters, metric: val as any })}
          >
            <SelectTrigger className="h-10 px-3 rounded-full bg-transparent hover:bg-foreground/5 border-none text-foreground text-[13px] font-medium transition-colors focus:ring-0">
              <span className="capitalize">{filters.metric || 'Revenue'}</span>
              <ChevronDown className="w-4 h-4 ml-2 opacity-50" />
            </SelectTrigger>
            <SelectContent className="bg-adu-surface border-adu-tint/[0.06] text-foreground">
              <SelectItem value="revenue">By Revenue</SelectItem>
              <SelectItem value="appointments">By Appointments</SelectItem>
            </SelectContent>
          </Select>
        )}
        
        {/* Placeholder for staff dropdown */}
        <Select disabled>
          <SelectTrigger className="w-[140px] h-10 bg-adu-surface border-adu-border text-adu-text opacity-50">
            <SelectValue placeholder="All Staff" />
          </SelectTrigger>
          <SelectContent><SelectItem value="all">All Staff</SelectItem></SelectContent>
        </Select>

      </div>

      {/* Actions Section */}
      <div className="flex items-center gap-1.5">
        <Button 
          variant="ghost" 
          className="h-10 rounded-full px-3 bg-transparent hover:bg-foreground/5 text-foreground border-none text-[13px]" 
          onClick={onToggleChart}
        >
          <BarChart2 className="w-[14px] h-[14px] mr-2 text-foreground/50" />
          <span className="hidden sm:inline">{showChart ? 'Hide Chart' : 'Show Chart'}</span>
        </Button>
        <Button 
          variant="ghost" 
          className="h-10 rounded-full px-3 bg-transparent hover:bg-foreground/5 text-foreground border-none text-[13px]" 
          onClick={onDownload}
        >
          <Download className="w-[14px] h-[14px] mr-2 text-foreground/50" />
          <span className="hidden sm:inline">Export</span>
        </Button>
        <div className="w-[1px] h-4 bg-foreground/10 mx-2" />
        <Button 
          variant="ghost" 
          className="h-10 rounded-full px-3 bg-transparent hover:bg-foreground/5 text-foreground border-none text-[13px] transition-colors" 
          onClick={onOpenAI}
        >
          <Sparkles className="w-[14px] h-[14px] mr-2 text-adu-accent/70" />
          <span>AI Insights</span>
        </Button>
      </div>

    </div>
  )
}
