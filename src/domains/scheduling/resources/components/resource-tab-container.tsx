"use client"

import { useEffect, useState } from "react"
import { getResourceIntelligenceAction } from "../actions/resource.actions"
import { ResourceIntelligenceView } from "./resource-intelligence-view"
import type { ResourceWithAnalytics, ResourceHeatmapData, ResourceOpportunity } from "../types/resource.types"

export function ResourceTabContainer() {
  const [data, setData] = useState<{
    resources: ResourceWithAnalytics[]
    opportunities: ResourceOpportunity[]
    heatmap: ResourceHeatmapData[]
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        const result = await getResourceIntelligenceAction()
        if (result.success) {
          setData(result.data)
        } else {
          setError(result.error)
        }
      } catch (err: any) {
        setError(err.message || "Failed to load resource intelligence")
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  if (loading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center min-h-[500px]">
        <div className="animate-spin w-8 h-8 border-2 border-adu-border border-t-white rounded-full" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="w-full h-full flex items-center justify-center min-h-[500px] text-adu-warning">
        {error || "Unknown error"}
      </div>
    )
  }

  return (
    <ResourceIntelligenceView 
      resources={data.resources}
      heatmap={data.heatmap}
      opportunities={data.opportunities}
    />
  )
}
