export type DisplayResourceType = 
  | "suite"
  | "chair"
  | "laser_room"
  | "wash_station"
  | "nail_station"
  | "consultation_room"
  | "machine"
  | "bed"
  | "equipment"
  | "room"
  | "custom"

export interface ResourceWithAnalytics {
  id: string
  name: string
  type: string // From DB enum
  displayType: DisplayResourceType // UI representation
  status: string
  location?: string
  capacity?: number
  revenueTier?: string
  description?: string | null
  
  // Analytics
  utilizationPct: number      // Bookings vs Available hours
  revenueGenerated: number    // Sum of revenue from appointments
  yieldScore: number          // Revenue / Available hours
  idleHours: number
  appointmentCount: number
  isBottleneck: boolean       // utilization > 90%
  isUnderutilized: boolean    // utilization < 20%
}

export interface ResourceHeatmapData {
  resourceId: string
  resourceName: string
  displayType: DisplayResourceType
  // For daily heatmap: array of 12 hours (e.g. 9am to 8pm)
  // Value is utilization percentage 0-100 for that hour
  hourlyUtilization: { hour: number, utilizationPct: number }[]
  
  // For weekly heatmap: array of 7 days
  dailyUtilization: { date: string, utilizationPct: number }[]
  
  revenue: number
}

export interface ResourceOpportunity {
  id: string
  resourceId: string
  resourceName: string
  type: "underutilized" | "bottleneck" | "maintenance"
  title: string
  description: string
  potentialRevenueGain: number
  cta: string
}
