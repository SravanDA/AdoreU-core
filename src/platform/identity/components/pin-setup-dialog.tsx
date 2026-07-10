"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { setupPinAction } from "../actions/pin.actions"
import { toast } from "sonner"
import { Loader2, KeyRound } from "lucide-react"

export function PinSetupDialog() {
  const [open, setOpen] = useState(false)
  const [pin, setPin] = useState("")
  const [confirmPin, setConfirmPin] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault()
    if (pin.length !== 4) {
      toast.error("Please enter a 4-digit PIN.")
      return
    }
    if (pin !== confirmPin) {
      toast.error("PINs do not match. Please try again.")
      return
    }

    setLoading(true)
    const result = await setupPinAction(pin)
    setLoading(false)

    if (result.success) {
      toast.success("PIN set successfully.")
      setOpen(false)
      setPin("")
      setConfirmPin("")
    } else {
      toast.error(result.error || "Unable to set PIN. Please try again.")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" className="rounded-full tracking-tight border-white/15 hover:bg-white/5"> <KeyRound className="w-4 h-4 mr-2" />
            Setup PIN
          </Button>
        }
      />
      <DialogContent className="sm:max-w-[400px] bg-adu-background border-white/15 text-white">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl font-normal">Secure your account</DialogTitle>
        </DialogHeader>
        <p className="text-white/60 text-sm">
          A 4-digit PIN allows you to quickly log in on shared devices in the salon.
        </p>
        <form onSubmit={handleSetup} className="space-y-6 pt-4">
          <div className="space-y-4">
            <div className="space-y-2 text-center">
              <label className="text-sm font-medium text-white/80">Enter 4-Digit PIN</label>
              <div className="flex justify-center">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  className="bg-white/5 border border-white/15 text-center text-2xl tracking-widest rounded-[16px] w-40 h-16 text-white focus:outline-none focus:border-white/40"
                  required
                />
              </div>
            </div>

            <div className="space-y-2 text-center">
              <label className="text-sm font-medium text-white/80">Confirm PIN</label>
              <div className="flex justify-center">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                  className="bg-white/5 border border-white/15 text-center text-2xl tracking-widest rounded-[16px] w-40 h-16 text-white focus:outline-none focus:border-white/40"
                  required
                />
              </div>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full rounded-full bg-white hover:bg-gray-200" disabled={loading || pin.length !== 4 || confirmPin.length !== 4} > {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Save PIN
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
