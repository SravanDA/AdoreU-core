"use client"

import { useEffect, useState } from "react"
import { getAudiencesAction } from "@/domains/customers/actions/segmentation.actions"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Users, Plus, ArrowRight } from "lucide-react"
import { format } from "date-fns"

export default function AudiencesPage() {
  const params = useParams()
  const workspaceSlug = params.workspaceSlug as string
  const [audiences, setAudiences] = useState<any[]>([])

  useEffect(() => {
    getAudiencesAction().then(res => {
      if (res.success && res.data) {
        setAudiences(res.data)
      }
    })
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-h4 text-adu-text">Audiences</h1>
          <p className="text-body text-adu-text-secondary">Segment your clients for targeted marketing campaigns.</p>
        </div>
        <Link href={`/admin/${workspaceSlug}/marketing/audiences/new`}>
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            New Audience
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {audiences.map(audience => (
          <Link key={audience.id} href={`/admin/${workspaceSlug}/marketing/audiences/${audience.id}`}>
            <div className="bg-adu-surface border border-adu-border rounded-xl p-6 hover:border-adu-text/20 transition-colors group cursor-pointer h-full flex flex-col">
              <div className="w-6 h-6 rounded-full bg-adu-accent/10 flex items-center justify-center mb-4">
                <Users className="w-5 h-5 text-adu-accent dark:text-adu-accent/70" />
              </div>
              <h3 className="text-subtitle1 font-medium text-adu-text mb-1">{audience.name}</h3>
              <p className="text-body text-adu-text-secondary mb-4 flex-1 line-clamp-2">
                {audience.description || "No description provided."}
              </p>
              
              <div className="pt-4 border-t border-adu-border flex justify-between items-center text-caption1 text-adu-text-secondary">
                <span>Created {format(new Date(audience.createdAt), "MMM d, yyyy")}</span>
                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </Link>
        ))}

        {audiences.length === 0 && (
          <div className="col-span-full border border-dashed border-adu-border rounded-xl p-12 text-center flex flex-col items-center">
            <Users className="w-5 h-5 text-adu-text-muted mb-4" />
            <h3 className="text-subtitle1 text-adu-text mb-2">No audiences yet</h3>
            <p className="text-body text-adu-text-secondary mb-6 max-w-sm">
              Create your first audience to segment your clients based on their visit history, spending, and more.
            </p>
            <Link href={`/admin/${workspaceSlug}/marketing/audiences/new`}>
              <Button>Create Audience</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
