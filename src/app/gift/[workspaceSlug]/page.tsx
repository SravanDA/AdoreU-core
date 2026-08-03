"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Sparkles, Gift, Send, CreditCard, ChevronLeft } from "lucide-react"

export default function GiftCardPurchasePage() {
  const params = useParams()
  const workspaceSlug = params.workspaceSlug as string

  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    amount: 1000,
    recipientName: "",
    recipientPhone: "",
    senderName: "",
    message: "",
    design: "/assets/templates/heart-dark.png"
  })

  const [isProcessing, setIsProcessing] = useState(false)

  const handleNext = () => setStep(step + 1)
  const handleBack = () => setStep(step - 1)

  const handlePurchase = async () => {
    setIsProcessing(true)
    // Simulate a short processing delay
    setTimeout(() => {
      setIsProcessing(false)
      setStep(3)
    }, 1500)
  }

  if (step === 3) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <Gift className="w-10 h-10 text-green-600" />
        </div>
        <h1 className="text-3xl font-medium text-[#0A0A0A] mb-2 tracking-tight">Gift Card Sent!</h1>
        <p className="text-[#0A0A0A]/60 max-w-sm mb-8 text-lg">
          We've successfully processed your payment and sent the digital gift card to {formData.recipientName} via WhatsApp.
        </p>
        <Button className="bg-[#0A0A0A] text-white rounded-full px-8 h-12">Return Home</Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Header */}
      <div className="bg-[#0A0A0A] text-white pt-12 pb-16 px-6 rounded-b-[40px] shadow-lg relative">
        {step > 1 && (
          <button onClick={handleBack} className="absolute top-12 left-6 text-white/60 hover:text-white">
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}
        <div className="max-w-xl mx-auto text-center mt-6">
          <h2 className="text-sm font-bold tracking-widest text-white/40 uppercase mb-2">
            AdoreU Spa & Salon
          </h2>
          <h1 className="text-3xl font-medium tracking-tight">
            Send a Digital Gift Card
          </h1>
        </div>
      </div>

      <div className="max-w-xl mx-auto px-6 -mt-8 space-y-6">
        
        {step === 1 && (
          <div className="bg-white rounded-[24px] p-6 shadow-sm border border-[#E5E5E5] space-y-8">
            <div className="space-y-4">
              <Label className="text-[#0A0A0A] text-lg font-medium">Select Amount</Label>
              <div className="grid grid-cols-3 gap-3">
                {[500, 1000, 2000, 5000].map(amt => (
                  <Button 
                    key={amt}
                    variant="outline"
                    className={`h-14 rounded-xl border-2 ${formData.amount === amt ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white' : 'border-[#E5E5E5] text-[#0A0A0A] hover:border-[#0A0A0A]/30'}`}
                    onClick={() => setFormData({ ...formData, amount: amt })}
                  >
                    ₹{amt}
                  </Button>
                ))}
              </div>
              <div className="pt-2">
                <Label className="text-sm text-[#0A0A0A]/60">Custom Amount (₹)</Label>
                <Input 
                  type="number" 
                  value={formData.amount}
                  onChange={e => setFormData({ ...formData, amount: Number(e.target.value) })}
                  className="mt-1 bg-[#F9F9F9] h-12 rounded-xl border-[#E5E5E5]"
                />
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[#0A0A0A] text-lg font-medium">Who is this for?</Label>
              <div className="space-y-3">
                <Input 
                  placeholder="Recipient's Name" 
                  value={formData.recipientName}
                  onChange={e => setFormData({ ...formData, recipientName: e.target.value })}
                  className="bg-[#F9F9F9] h-12 rounded-xl border-[#E5E5E5]"
                />
                <Input 
                  placeholder="Recipient's WhatsApp Phone" 
                  value={formData.recipientPhone}
                  onChange={e => setFormData({ ...formData, recipientPhone: e.target.value })}
                  className="bg-[#F9F9F9] h-12 rounded-xl border-[#E5E5E5]"
                />
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[#0A0A0A] text-lg font-medium">Personalize it</Label>
              <div className="space-y-3">
                <Input 
                  placeholder="Your Name (Sender)" 
                  value={formData.senderName}
                  onChange={e => setFormData({ ...formData, senderName: e.target.value })}
                  className="bg-[#F9F9F9] h-12 rounded-xl border-[#E5E5E5]"
                />
                <Textarea 
                  placeholder="Add a personal message..." 
                  value={formData.message}
                  onChange={e => setFormData({ ...formData, message: e.target.value })}
                  className="bg-[#F9F9F9] min-h-[100px] rounded-xl border-[#E5E5E5]"
                />
              </div>
            </div>

            <Button 
              onClick={handleNext} 
              disabled={!formData.amount || !formData.recipientName || !formData.recipientPhone}
              className="w-full bg-[#0A0A0A] hover:bg-[#0A0A0A]/80 text-white rounded-xl h-14 text-lg font-medium"
            >
              Continue to Payment
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="bg-[#0A0A0A] text-white p-6 rounded-[24px] shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-[40px] rounded-full" />
               <h3 className="text-white/60 text-sm font-semibold tracking-widest uppercase mb-1">AdoreU Gift Card</h3>
               <div className="text-4xl font-medium tracking-tight mb-8">₹{formData.amount}</div>
               <div className="flex justify-between items-end">
                 <div>
                   <p className="text-white/60 text-sm">To: <span className="text-white">{formData.recipientName}</span></p>
                   <p className="text-white/60 text-sm">From: <span className="text-white">{formData.senderName || "Someone special"}</span></p>
                 </div>
                 <Gift className="w-8 h-8 text-white/40" />
               </div>
            </div>

            <div className="bg-white rounded-[24px] p-6 shadow-sm border border-[#E5E5E5]">
              <h3 className="text-lg font-medium text-[#0A0A0A] mb-4">Payment Summary</h3>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-[#0A0A0A]/60">Gift Card Value</span>
                  <span className="text-[#0A0A0A] font-medium">₹{formData.amount}</span>
                </div>
                <div className="flex justify-between border-t border-[#E5E5E5] pt-3">
                  <span className="text-[#0A0A0A] font-medium">Total to Pay</span>
                  <span className="text-[#0A0A0A] font-bold text-lg">₹{formData.amount}</span>
                </div>
              </div>

              <Button 
                onClick={handlePurchase} 
                disabled={isProcessing}
                className="w-full bg-[#0A0A0A] hover:bg-[#0A0A0A]/80 text-white rounded-xl h-14 text-lg font-medium flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <span className="animate-pulse">Processing...</span>
                ) : (
                  <>Pay ₹{formData.amount} securely</>
                )}
              </Button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
