export interface ReportFilters {
  dateFrom: Date
  dateTo: Date
  staffId?: string
  serviceId?: string
  categoryId?: string
  itemType?: 'service' | 'product' | 'membership' | 'package' | 'all'
  metric?: 'appointments' | 'completions' | 'rebooking' | 'revenue'
  groupBy?: 'day' | 'week' | 'month'
}

export interface ChartDataPoint {
  label: string
  value: number
  secondaryValue?: number
}

export interface ReportResult<T> {
  rows: T[]
  totals: Record<string, number>
  chartData: ChartDataPoint[]
  meta: {
    generatedAt: Date
    filters: ReportFilters
  }
}

export interface SalesRow {
  id: string
  date: Date
  invoiceNumber: string
  clientName: string | null
  staffName: string | null
  itemType: string
  itemName: string
  quantity: number
  price: number
  discount: number
  tax: number
  total: number
}

export interface StaffRow {
  id: string
  staffName: string
  totalAppointments: number
  completedAppointments: number
  completionRate: number
  cancellations: number
  noShows: number
  revenue: number
  averageTicket: number
}

export interface ServiceRow {
  id: string
  serviceName: string
  categoryName: string
  totalBookings: number
  completed: number
  revenue: number
  averagePrice: number
}

export interface RetentionRow {
  id: string
  period: string
  newClients: number
  returningClients: number
  totalActive: number
  retentionRate: number
}

export interface ForecastRow {
  id: string
  period: string
  realizedRevenue: number
  bookedRevenue: number
  projectedRevenue: number
}

export interface UtilizationRow {
  id: string
  staffName: string
  scheduledHours: number
  bookedHours: number
  utilizationRate: number
}
