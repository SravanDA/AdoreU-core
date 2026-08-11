import { db } from "@/lib/db"
import { notFound } from "next/navigation"
import { FeedbackClient } from "./feedback-client"

export default async function FeedbackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  const [appointment, existing] = await Promise.all([
    db.appointment.findUnique({
      where: { id },
      include: {
        workspace: { select: { name: true, logoUrl: true } },
        customer: { select: { fullName: true } }
      }
    }),
    db.feedback.findFirst({
      where: { appointmentId: id }
    })
  ])

  if (!appointment) return notFound()

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-adu-text font-sans">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-lg tracking-tight font-light tracking-tight">{appointment.workspace.name}</h1>
        </div>
        
        {existing ? (
          <div className="bg-adu-surface border border-adu-border p-8 text-center">
            <p className="text-body1 font-light text-adu-text-secondary mb-2">Thank you!</p>
            <p className="text-body text-adu-text-muted">We've already received your feedback for this visit.</p>
          </div>
        ) : (
          <FeedbackClient appointmentId={id} customerName={appointment.customer?.fullName || "Guest"} />
        )}
      </div>
    </div>
  )
}
