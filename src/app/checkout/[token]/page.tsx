"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { getSelfCheckoutDetailsAction, processSelfCheckoutAction } from "@/domains/revenue/actions/self-checkout.actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CheckCircle2, Loader2, QrCode, CreditCard, ChevronRight } from "lucide-react"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"

export default function CheckoutPage() {
  const params = useParams()
  const router = useRouter()
  const token = params.token as string

  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState("")

  const [selectedTip, setSelectedTip] = useState<number | null>(null)
  const [customTip, setCustomTip] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card">("upi")

  useEffect(() => {
    if (!token) return
    getSelfCheckoutDetailsAction(token).then((res) => {
      if (res.success) {
        setData(res.data)
      } else {
        setError(res.error || "Invalid link")
      }
      setLoading(false)
    })
  }, [token])

  const calculateTipAmount = () => {
    if (selectedTip !== null) {
      return data.total * (selectedTip / 100)
    }
    return Number(customTip) || 0
  }

  const finalTotal = data ? data.total + calculateTipAmount() : 0

  const handlePay = async () => {
    setProcessing(true)
    // In a real app, this is where we'd open the Razorpay/Stripe modal or UPI intent
    // For this prototype, we simulate a successful payment after 1.5s
    setTimeout(async () => {
      const res = await processSelfCheckoutAction(token, {
        method: paymentMethod,
        tipAmount: calculateTipAmount(),
        amount: finalTotal
      })
      if (res.success) {
        setData({ ...data, status: "paid" })
      } else {
        setError(res.error || "Payment failed")
      }
      setProcessing(false)
    }, 1500)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-adu-periwinkle" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-2xl font-medium text-[#0A0A0A] mb-2">Checkout Error</h1>
        <p className="text-[#0A0A0A]/60 max-w-sm">{error}</p>
      </div>
    )
  }

  if (data.status === "paid" || data.status === "completed") {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </div>
        <h1 className="text-3xl font-medium text-[#0A0A0A] mb-2 tracking-tight">Payment Successful</h1>
        <p className="text-[#0A0A0A]/60 max-w-md mb-8 leading-relaxed">
          Thank you! Your payment of <CurrencyDisplay amount={finalTotal} /> was received successfully.
        </p>
        
        <div className="bg-white border border-[#E5E5E5] rounded-[24px] p-6 shadow-sm w-full max-w-md text-left">
           <h3 className="text-sm font-semibold text-[#0A0A0A]/50 uppercase tracking-widest mb-4">Receipt Sent</h3>
           <p className="text-[#0A0A0A]/60 text-sm">
             A copy of your receipt has been sent to your registered email address.
           </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center py-12 px-6">
      
      <div className="w-full max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-sm font-bold tracking-widest text-[#0A0A0A]/40 uppercase mb-4">
            {data.workspace?.name || "AdoreU"}
          </h2>
          <h1 className="text-4xl font-medium text-[#0A0A0A] tracking-tight mb-3">
            Checkout
          </h1>
          <p className="text-[#0A0A0A]/60 text-lg">
            Invoice #{data.invoiceNumber}
          </p>
        </div>

        {/* Invoice Summary */}
        <div className="bg-white border border-[#E5E5E5] rounded-[24px] overflow-hidden shadow-sm mb-6">
          <div className="p-6 border-b border-[#E5E5E5] bg-[#FDFDFD]">
             {data.staff && (
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[#E5E5E5]/50">
                  <Avatar className="w-12 h-12 shadow-sm">
                    <AvatarImage src={data.staff.avatarUrl} />
                    <AvatarFallback className="bg-adu-periwinkle/20 text-adu-periwinkle">
                      {data.staff.fullName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-[#0A0A0A]">Service by {data.staff.fullName}</p>
                  </div>
                </div>
             )}
            
            <div className="space-y-4">
              {data.items.map((i: any, idx: number) => (
                <div key={idx} className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-[#0A0A0A]">{i.name}</p>
                    <p className="text-sm text-[#0A0A0A]/60">Qty: {i.quantity}</p>
                  </div>
                  <p className="font-medium text-[#0A0A0A]"><CurrencyDisplay amount={i.totalPrice} /></p>
                </div>
              ))}
            </div>
          </div>
          <div className="p-5 bg-white flex justify-between items-center border-b border-[#E5E5E5]">
             <span className="font-medium text-[#0A0A0A]/60">Subtotal</span>
             <span className="font-medium text-[#0A0A0A]"><CurrencyDisplay amount={data.total} /></span>
          </div>
          
          {/* Tip Section */}
          <div className="p-6 bg-[#FDFDFD]">
             <h3 className="font-medium text-[#0A0A0A] mb-4">Add a tip?</h3>
             <div className="grid grid-cols-4 gap-2 mb-4">
               {[10, 15, 20].map(pct => (
                 <button
                   key={pct}
                   onClick={() => { setSelectedTip(pct); setCustomTip("") }}
                   className={`py-3 rounded-[12px] font-medium border transition-colors ${selectedTip === pct ? "bg-[#0A0A0A] text-white border-[#0A0A0A]" : "bg-white border-[#E5E5E5] text-[#0A0A0A] hover:border-[#0A0A0A]/30"}`}
                 >
                   {pct}%
                 </button>
               ))}
               <button
                   onClick={() => { setSelectedTip(null); setCustomTip("") }}
                   className={`py-3 rounded-[12px] font-medium border transition-colors ${selectedTip === null && !customTip ? "bg-[#0A0A0A] text-white border-[#0A0A0A]" : "bg-white border-[#E5E5E5] text-[#0A0A0A] hover:border-[#0A0A0A]/30"}`}
                 >
                   No tip
                 </button>
             </div>
             {selectedTip !== null && (
               <p className="text-sm text-[#0A0A0A]/60 text-center mt-2">
                 <CurrencyDisplay amount={calculateTipAmount()} /> tip will be added
               </p>
             )}
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-white border border-[#E5E5E5] rounded-[24px] p-2 shadow-sm mb-8 space-y-1">
           <button 
             onClick={() => setPaymentMethod("upi")}
             className={`w-full flex items-center justify-between p-4 rounded-[16px] transition-colors ${paymentMethod === "upi" ? "bg-[#F9F9F9]" : "hover:bg-[#F9F9F9]"}`}
           >
             <div className="flex items-center gap-4">
               <div className={`w-10 h-10 rounded-full flex items-center justify-center ${paymentMethod === "upi" ? "bg-[#0A0A0A] text-white" : "bg-[#E5E5E5] text-[#0A0A0A]"}`}>
                 <QrCode className="w-5 h-5" />
               </div>
               <div className="text-left">
                 <p className="font-medium text-[#0A0A0A]">UPI Payment</p>
                 <p className="text-sm text-[#0A0A0A]/60">GPay, PhonePe, Paytm</p>
               </div>
             </div>
             {paymentMethod === "upi" && <CheckCircle2 className="w-5 h-5 text-[#0A0A0A]" />}
           </button>

           <button 
             onClick={() => setPaymentMethod("card")}
             className={`w-full flex items-center justify-between p-4 rounded-[16px] transition-colors ${paymentMethod === "card" ? "bg-[#F9F9F9]" : "hover:bg-[#F9F9F9]"}`}
           >
             <div className="flex items-center gap-4">
               <div className={`w-10 h-10 rounded-full flex items-center justify-center ${paymentMethod === "card" ? "bg-[#0A0A0A] text-white" : "bg-[#E5E5E5] text-[#0A0A0A]"}`}>
                 <CreditCard className="w-5 h-5" />
               </div>
               <div className="text-left">
                 <p className="font-medium text-[#0A0A0A]">Credit / Debit Card</p>
                 <p className="text-sm text-[#0A0A0A]/60">Visa, Mastercard, RuPay</p>
               </div>
             </div>
             {paymentMethod === "card" && <CheckCircle2 className="w-5 h-5 text-[#0A0A0A]" />}
           </button>
        </div>

        {/* Sticky Action Button */}
        <Button 
          disabled={processing}
          onClick={handlePay}
          className="w-full h-14 rounded-[16px] bg-[#0A0A0A] text-white hover:bg-[#0A0A0A]/90 text-lg font-medium shadow-xl transition-all"
        >
          {processing ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : (
            <div className="flex items-center gap-2">
              Pay <CurrencyDisplay amount={finalTotal} />
            </div>
          )}
        </Button>
      </div>
      
    </div>
  )
}
