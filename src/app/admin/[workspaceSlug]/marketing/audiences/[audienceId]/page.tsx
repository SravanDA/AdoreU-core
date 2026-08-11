"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { getAudienceByIdAction } from "@/domains/customers/actions/segmentation.actions"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, Users, Download } from "lucide-react"

export default function AudienceDetailPage() {
  const params = useParams()
  const workspaceSlug = params.workspaceSlug as string
  const audienceId = params.audienceId as string

  const [audience, setAudience] = useState<any>(null)
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAudienceByIdAction(audienceId).then(res => {
      if (res.success && res.data) {
        setAudience(res.data.audience)
        setCustomers(res.data.customers)
      }
      setLoading(false)
    })
  }, [audienceId])

  if (loading) return <div className="p-8 animate-pulse text-adu-text-secondary">Loading...</div>
  if (!audience) return <div className="p-8 text-adu-text">Audience not found.</div>

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center gap-4 border-b border-adu-border pb-6">
        <Link href={`/admin/${workspaceSlug}/marketing/audiences`}>
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="w-5 h-5 text-adu-text-secondary" />
          </Button>
        </Link>
        <div>
          <h1 className="text-h4 text-adu-text">{audience.name}</h1>
          <p className="text-body text-adu-text-secondary">{audience.description || "No description"}</p>
        </div>
        <div className="ml-auto">
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-adu-surface border border-adu-border rounded-xl p-6 flex flex-col items-start">
          <div className="w-5 h-5 rounded-full bg-adu-accent/10 flex items-center justify-center mb-4">
            <Users className="w-6 h-6 text-adu-accent dark:text-adu-accent/70" />
          </div>
          <p className="text-body text-adu-text-secondary mb-1">Total Matched</p>
          <span className="text-h3 font-medium text-adu-text">{customers.length}</span>
        </div>
        {/* Additional stats could go here */}
      </div>

      <div className="bg-adu-surface border border-adu-border rounded-xl overflow-hidden">
        <div className="p-6 border-b border-adu-border flex justify-between items-center bg-adu-background/50">
          <h2 className="text-subtitle1 font-medium text-adu-text">Customer List</h2>
        </div>
        <div className="divide-y divide-adu-border">
          {customers.length === 0 ? (
            <div className="p-8 text-center text-adu-text-secondary">No customers match this audience.</div>
          ) : (
            customers.map(c => (
              <div key={c.id} className="p-4 px-6 flex justify-between items-center hover:bg-adu-surface-hover transition-colors">
                <div>
                  <p className="font-medium text-adu-text">{c.fullName}</p>
                  <p className="text-caption1 text-adu-text-secondary">{c.email || c.phone}</p>
                </div>
                <div className="text-right">
                  <p className="text-body text-adu-text">Visits: {c.totalVisits}</p>
                  <p className="text-caption1 text-adu-success dark:text-adu-success/70">LTV: ${c.lifetimeValue?.toString()}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
