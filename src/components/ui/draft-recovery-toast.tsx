import { toast } from "sonner"

interface DraftRecoveryOptions {
  type: "booking" | "sale"
  summary: string
  onResume: () => void
  onDiscard: () => void
}

export function showDraftRecoveryToast({ type, summary, onResume, onDiscard }: DraftRecoveryOptions) {
  toast(`Resume ${type === "booking" ? "booking" : "sale"}?`, {
    description: summary,
    action: { 
      label: "Resume", 
      onClick: () => {
        onResume()
        toast.dismiss()
      } 
    },
    cancel: { 
      label: "Discard", 
      onClick: () => {
        onDiscard()
        toast.dismiss()
      } 
    },
    duration: 8000,
    onAutoClose: () => {
      // If ignored, just start fresh. Draft remains in storage for 2 hours if they reopen
    },
    onDismiss: () => {
      // If manually dismissed with X, don't clear the draft, just start fresh
    }
  })
}
