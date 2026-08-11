"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { listCustomerReviewsAction } from "../actions/customer-reviews.actions"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { format } from "date-fns"
import { Star, MessageCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal } from "lucide-react"
import { EmptyState } from "@/components/ui/empty-state"

export function CustomerReviewsView() {
  const router = useRouter()
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchReviews = useCallback(async () => {
    setLoading(true)
    const result = await listCustomerReviewsAction()
    if (result.success) {
      setReviews(result.data)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchReviews()
  }, [fetchReviews])

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map(star => (
          <Star
            key={star}
            className={`w-3.5 h-3.5 ${star <= rating ? "fill-acid-lime text-acid-lime" : "text-adu-border"}`}
          />
        ))}
      </div>
    )
  }

  const columns: DataTableColumn<any>[] = useMemo(() => [
    {
      id: "rating",
      header: "Rating",
      accessorKey: "rating",
      cell: (row) => renderStars(row.rating)
    },
    {
      id: "client",
      header: "Client",
      accessorKey: "customer.fullName",
      cell: (row) => (
        <button 
          onClick={(e) => { e.stopPropagation(); router.push(`/customers/${row.customer.id}`); }}
          className="text-adu-text font-medium hover:underline text-left"
        >
          {row.customer.fullName}
        </button>
      )
    },
    {
      id: "review",
      header: "Review",
      accessorKey: "comment",
      cell: (row) => (
        <div className="max-w-[400px]">
          <p className="text-adu-text text-sm truncate">
            {row.comment || <span className="text-adu-text-muted italic">No written feedback</span>}
          </p>
        </div>
      )
    },
    {
      id: "service",
      header: "Service",
      accessorKey: "appointment",
      cell: (row) => {
        const services = row.appointment?.appointmentServices?.map((as: any) => as.service.name) || []
        return <span className="text-adu-text-secondary text-sm truncate max-w-[200px] block">{services.join(", ") || "—"}</span>
      }
    },
    {
      id: "status",
      header: "Status",
      accessorKey: "status",
      cell: (row) => {
        if (row.rating < 3 && row.status === "pending") {
          return <StatusBadge status="pending" label="Needs Attention" />
        }
        return <StatusBadge status={row.status === "resolved" ? "active" : "pending"} label={row.status === "resolved" ? "Resolved" : "Received"} />
      }
    },
    {
      id: "date",
      header: "Date",
      accessorKey: "createdAt",
      cell: (row) => <span className="text-adu-text-secondary text-sm">{format(new Date(row.createdAt), "MMM d, yyyy")}</span>
    },
    {
      id: "actions",
      header: "",
      accessorKey: "id",
      cell: (row) => (
        <div className="flex justify-end pr-4">
          <DropdownMenu>
            <DropdownMenuTrigger onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon" className="h-10 w-10">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem>
                <MessageCircle />
                <span>Reply</span>
              </DropdownMenuItem>
              {row.status !== "resolved" && (
                <DropdownMenuItem>
                  <AlertCircle />
                  <span>Mark Resolved</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    }
  ], [router])

  return (
    <div className="flex-1 flex flex-col p-8 md:p-12 h-full overflow-hidden">
      <div className="flex items-center justify-between mb-8 shrink-0">
        <div>
          <h1 className="text-xl tracking-tight font-light text-adu-text tracking-tight mb-2">Reviews</h1>
          <p className="text-sm text-adu-text-muted font-light">
            Monitor client feedback and address concerns.
          </p>
        </div>
        <Button variant="outline">
          Export CSV
        </Button>
      </div>

      <div className="flex-1 min-h-0 bg-adu-surface border border-adu-border rounded-[12px] overflow-hidden flex flex-col">
        {!loading && reviews.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <EmptyState
              heading="No reviews yet"
              body="Feedback from clients will automatically appear here."
            />
          </div>
        ) : (
          <div className="flex-1 overflow-auto">
            <DataTable
              columns={columns}
              data={reviews}
              loading={loading}
              keyAccessor={(row) => row.id}
              onRowClick={(row) => router.push(`/customers/${row.customer.id}`)}
            />
          </div>
        )}
      </div>
    </div>
  )
}
