"use client"

import { useState } from "react"
import { submitFeedbackAction } from "@/domains/guest/actions/feedback.actions"
import { Star } from "lucide-react"
import { Button } from "@/components/ui/button"

export function FeedbackClient({ appointmentId, customerName }: { appointmentId: string, customerName: string }) {
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit() {
    if (rating === 0) return
    setSubmitting(true)
    setError("")
    
    const res = await submitFeedbackAction(appointmentId, { rating, comment })
    
    setSubmitting(false)
    if (res.success) {
      setSubmitted(true)
    } else {
      setError(res.error || "Failed to submit feedback. Please try again.")
    }
  }

  if (submitted) {
    return (
      <div className="bg-white/[0.02] border border-white/15 p-8 text-center animate-in fade-in zoom-in duration-500">
        <p className="text-heading font-light text-white mb-2">Thank you, {customerName.split(" ")[0]}!</p>
        <p className="text-body text-white/50">Your feedback helps us continue to provide exceptional experiences.</p>
      </div>
    )
  }

  return (
    <div className="bg-white/[0.02] border border-white/15 p-8 space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <p className="text-subtitle1 font-light text-white">How was your experience today?</p>
        <p className="text-caption2 text-white/40 uppercase tracking-widest font-bold">Tap to rate</p>
      </div>

      <div className="flex justify-center gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <Button
            key={star}
            type="button"
            className="p-2 transition-transform hover:scale-110" onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)} onClick={() => setRating(star)} > <Star className={`w-10 h-10 transition-colors ${
                star <= (hoverRating || rating) ? "fill-white text-white" : "text-white/20"
              }`} 
              strokeWidth={1}
            />
          </Button>
        ))}
      </div>

      {rating > 0 && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
          <textarea 
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us what you loved, or how we can improve..."
            className="w-full bg-black/50 border border-white/15 text-white p-4 h-32 text-body font-light placeholder:text-white/20 focus:outline-none focus:border-white/20 transition-colors resize-none"
          />
          
          {error && <p className="text-caption2 text-adu-critical font-medium text-center">{error}</p>}
          
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full h-12 bg-white font-bold uppercase tracking-wider text-caption2 hover:bg-gray-200 transition-colors disabled:opacity-50 !"
          >
            {submitting ? "Submitting..." : "Submit Feedback"}
          </Button>
        </div>
      )}
    </div>
  )
}
