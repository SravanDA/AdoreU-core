import { db } from "@/lib/db"
import { notFound } from "next/navigation"
import { FeedbackClient } from "./feedback-client"

export default async function FeedbackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  const appointment = await db.appointment.findUnique({
    where: { id },
    include: {
      workspace: { select: { name: true, logoUrl: true } },
      customer: { select: { fullName: true } }
    }
  })

  if (!appointment) return notFound()

  // Check if feedback already exists
  const existing = await db.feedback.findFirst({
    where: { appointmentId: id }
  })

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center p-6 text-white font-sans">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-light tracking-tight">{appointment.workspace.name}</h1>
        </div>
        
        {existing ? (
          <div className="bg-white/[0.02] border border-white/15 p-8 text-center">
            <p className="text-body1 font-light text-white/60 mb-2">Thank you!</p>
            <p className="text-body text-white/40">We've already received your feedback for this visit.</p>
          </div>
        ) : (
          <FeedbackClient appointmentId={id} customerName={appointment.customer?.fullName || "Guest"} />
        )}
      </div>
    </div>
  )
}
