"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { EmptyState } from "@/components/ui/empty-state"
import { useState, useEffect, useCallback, useMemo } from "react"
import { ReportFilters, ReportResult } from "../types/reporting.types"
import { getSalesReportAction, getStaffReportAction, getServiceReportAction } from "../actions/reporting.actions"
import { ReportToolbar } from "./report-toolbar"
import { ReportSummaryCards, SummaryMetric } from "./report-summary-cards"
import dynamic from "next/dynamic"

const ReportChart = dynamic(() => import("./report-chart").then(mod => mod.ReportChart), { ssr: false })
const AIInsightsPanel = dynamic(() => import("./ai-insights-panel").then(mod => mod.AIInsightsPanel), { ssr: false })
import { exportToCsv } from "../utils/csv-export"
import { DataTable, DataTableColumn } from "@/components/ui/data-table"
import { formatCurrency, formatNumber } from "@/lib/utils/formatters"
import { format, startOfMonth } from "date-fns"
import { Receipt, Users, Sparkles, AlertCircle } from "lucide-react"

const TABS = [
  { id: "sales", label: "Sales Report", icon: Receipt },
  { id: "staff", label: "Staff Report", icon: Users },
  { id: "customer", label: "Customer Report", icon: Sparkles },
] as const

type Tab = typeof TABS[number]["id"]

export function InsightsHub() {
  const searchParams = useSearchParams()
  const router = useRouter()
  
  const queryTab = searchParams.get("tab") as Tab
  const activeTab = TABS.find(t => t.id === queryTab) ? queryTab : "sales"

  const [filters, setFilters] = useState<ReportFilters>({
    dateFrom: startOfMonth(new Date()),
    dateTo: new Date(),
    itemType: 'all',
    metric: 'revenue'
  })

  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<ReportResult<any> | null>(null)
  const [showChart, setShowChart] = useState(false)
  const [showAIPanel, setShowAIPanel] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Track previous tab to synchronously clear data when tab changes
  const [prevTab, setPrevTab] = useState<Tab>(activeTab)
  
  if (activeTab !== prevTab) {
    setPrevTab(activeTab)
    setData(null)
    setShowChart(false)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      let res;
      if (activeTab === 'sales') {
        res = await getSalesReportAction(filters)
      } else if (activeTab === 'staff') {
        res = await getStaffReportAction(filters)
      } else if (activeTab === 'customer') {
        res = await getServiceReportAction(filters)
      }

      if (res?.success) {
        setData(res.data)
      } else {
        setError(res?.error || "Failed to load report data")
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [activeTab, filters])

  useEffect(() => {
    fetchData()
  }, [fetchData])



  const handleDownload = () => {
    if (!data || !data.rows) return
    exportToCsv(data.rows, `${activeTab}-report-${format(new Date(), 'yyyy-MM-dd')}`)
  }

  // Define Columns and Metrics dynamically based on active tab
  const getColumns = (): DataTableColumn<any>[] => {
    if (activeTab === 'sales') {
      return [
        { id: 'date', header: 'Date', cell: (r) => format(r.date, 'MMM dd, yyyy') },
        { id: 'invoiceNumber', header: 'Invoice #', accessorKey: 'invoiceNumber' },
        { id: 'clientName', header: 'Client', accessorKey: 'clientName' },
        { id: 'staffName', header: 'Staff', accessorKey: 'staffName' },
        { id: 'itemType', header: 'Type', cell: (r) => <span className="capitalize">{r.itemType.toLowerCase()}</span> },
        { id: 'itemName', header: 'Item', accessorKey: 'itemName' },
        { id: 'quantity', header: 'Qty', accessorKey: 'quantity' },
        { id: 'price', header: 'Price', cell: (r) => formatCurrency(r.price) },
        { id: 'total', header: 'Total', cell: (r) => formatCurrency(r.total) },
      ]
    }
    if (activeTab === 'staff') {
      return [
        { id: 'staffName', header: 'Staff Member', accessorKey: 'staffName' },
        { id: 'totalAppointments', header: 'Total Appts', accessorKey: 'totalAppointments' },
        { id: 'completedAppointments', header: 'Completed', accessorKey: 'completedAppointments' },
        { id: 'completionRate', header: 'Completion %', cell: (r) => `${(r.completionRate || 0).toFixed(1)}%` },
        { id: 'cancellations', header: 'Cancellations', accessorKey: 'cancellations' },
        { id: 'revenue', header: 'Revenue', cell: (r) => formatCurrency(r.revenue || 0) },
        { id: 'averageTicket', header: 'Avg Ticket', cell: (r) => formatCurrency(r.averageTicket || 0) },
      ]
    }
    if (activeTab === 'customer') {
      return [
        { id: 'serviceName', header: 'Service', accessorKey: 'serviceName' },
        { id: 'categoryName', header: 'Category', accessorKey: 'categoryName' },
        { id: 'totalBookings', header: 'Total Bookings', accessorKey: 'totalBookings' },
        { id: 'completed', header: 'Completed', accessorKey: 'completed' },
        { id: 'revenue', header: 'Revenue', cell: (r) => formatCurrency(r.revenue || 0) },
        { id: 'averagePrice', header: 'Avg Price', cell: (r) => formatCurrency(r.averagePrice || 0) },
      ]
    }
    return []
  }

  const getMetrics = (): SummaryMetric[] => {
    if (!data?.totals) return []
    const t = data.totals

    if (activeTab === 'sales') {
      return [
        { label: 'Total Revenue', value: t.totalRevenue, type: 'currency' },
        { label: 'Items Sold', value: t.totalItems, type: 'number' },
        { label: 'Avg Ticket', value: t.averageTicket, type: 'currency' },
      ]
    }
    if (activeTab === 'staff') {
      return [
        { label: 'Total Revenue', value: t.totalRevenue, type: 'currency' },
        { label: 'Total Appts', value: t.totalAppointments, type: 'number' },
        { label: 'Avg Completion', value: t.averageCompletionRate, type: 'percentage' },
      ]
    }
    if (activeTab === 'customer') {
      return [
        { label: 'Total Revenue', value: t.totalRevenue, type: 'currency' },
        { label: 'Total Bookings', value: t.totalBookings, type: 'number' },
        { label: 'Unique Services', value: t.uniqueServices, type: 'number' },
      ]
    }
    return []
  }

  return (
    <div className="flex h-full bg-adu-background w-full overflow-hidden">
      {/* Content Area */}
      <div className="flex-1 overflow-y-auto animate-in fade-in slide-in-from-bottom-2 duration-300 min-h-0 px-10 py-12">
        <div className="max-w-7xl mx-auto flex flex-col min-h-full pb-20">
          
          <div className="mb-10">
            <h1 className="text-[32px] font-semibold text-white tracking-tight mb-2">
              {TABS.find(t => t.id === activeTab)?.label}
            </h1>
            <p className="text-[13px] text-adu-text-secondary/70 font-medium tracking-wide">
              Data for {format(filters.dateFrom, 'MMM d, yyyy')} — {format(filters.dateTo, 'MMM d, yyyy')}
            </p>
          </div>

          <ReportToolbar 
            filters={filters}
            onFilterChange={setFilters}
            onDownload={handleDownload}
            showChart={showChart}
            onToggleChart={() => setShowChart(p => !p)}
            onOpenAI={() => setShowAIPanel(true)}
            reportType={activeTab as any}
          />

          {error ? (
            <div className="p-6 rounded-lg bg-adu-surface border border-adu-border flex items-start gap-4">
              <AlertCircle className="w-5 h-5 text-adu-warning mt-0.5" />
              <div>
                <h3 className="font-semibold text-adu-text">Error loading report</h3>
                <p className="text-adu-text-secondary mt-1">{error}</p>
              </div>
            </div>
          ) : (
            <>
              {data && <ReportSummaryCards metrics={getMetrics()} />}
              
              {showChart && data?.chartData && (
                <div className="mb-6">
                  <ReportChart data={data.chartData} type={activeTab as any} />
                </div>
              )}

              <div className="mt-2 bg-adu-background">
                <DataTable 
                  columns={getColumns()}
                  data={data?.rows || []}
                  keyAccessor={(r) => r.id}
                  loading={loading}
                  emptyMessage="No data found for this period"
                />
              </div>
            </>
          )}

        </div>
      </div>

      <AIInsightsPanel 
        open={showAIPanel}
        onOpenChange={setShowAIPanel}
        reportType={TABS.find(t => t.id === activeTab)?.label || 'Report'}
        reportData={data}
      />
    </div>
  )
}
