"use client"

import { useState } from "react"
import { Search, Receipt, ArrowLeft, AlertCircle, CheckCircle2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { getInvoiceForRefundAction, processItemRefundAction, processFullRefundAction } from "@/domains/revenue/actions/refund.actions"

function Checkbox({ checked, onCheckedChange }: { checked: boolean, onCheckedChange: () => void }) {
  return (
    <button 
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onCheckedChange}
      className={cn(
        "peer h-6 w-6 shrink-0 rounded border border-adu-border ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center transition-colors",
        checked ? "bg-adu-neon text-white border-adu-neon" : "bg-transparent hover:bg-adu-surface0"
      )}
    >
      {checked && <CheckCircle2 className="h-4 w-4 text-white" />}
    </button>
  )
}

interface InvoiceItem {
  id: string
  name: string
  price: number
  quantity: number
}

interface InvoiceData {
  id: string
  invoiceNumber: string
  clientName: string
  date: string
  total: number
  items: InvoiceItem[]
}

export function SalesRefundView() {
  const [searchQuery, setSearchQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [invoice, setInvoice] = useState<InvoiceData | null>(null)
  
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [reason, setReason] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [refundResultTotal, setRefundResultTotal] = useState(0)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    setIsSearching(true)
    try {
      const res = await getInvoiceForRefundAction(searchQuery)
      if (res.success) {
        setInvoice(res.data)
        setSelectedItems(new Set(res.data.items.map(i => i.id)))
      } else {
        toast.error(res.error || "Invoice not found or cannot be refunded")
        setInvoice(null)
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to search invoice")
    } finally {
      setIsSearching(false)
    }
  }

  const toggleItem = (id: string) => {
    const next = new Set(selectedItems)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelectedItems(next)
  }

  const toggleAll = () => {
    if (selectedItems.size === invoice?.items.length) {
      setSelectedItems(new Set())
    } else {
      setSelectedItems(new Set(invoice?.items.map(i => i.id)))
    }
  }

  const handleProcessRefund = async () => {
    if (!invoice || selectedItems.size === 0) return
    setIsProcessing(true)

    try {
      const isAllItems = selectedItems.size === invoice.items.length
      const refundReason = reason.trim() || "Customer requested refund"
      
      let res
      if (isAllItems) {
        res = await processFullRefundAction({
          invoiceId: invoice.id,
          reason: refundReason
        })
      } else {
        const itemsToRefund = Array.from(selectedItems).map(id => {
          const item = invoice.items.find(i => i.id === id)!
          return {
            invoiceItemId: item.id,
            refundAmount: item.price * item.quantity
          }
        })
        res = await processItemRefundAction({
          invoiceId: invoice.id,
          itemsToRefund,
          reason: refundReason
        })
      }

      if (res.success) {
        setRefundResultTotal(refundTotal)
        setIsSuccess(true)
        toast.success("Refund processed successfully")
      } else {
        toast.error(res.error || "Failed to process refund")
      }
    } catch (err: any) {
      toast.error(err.message || "Error processing refund")
    } finally {
      setIsProcessing(false)
    }
  }

  const refundTotal = invoice?.items
    .filter(i => selectedItems.has(i.id))
    .reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0

  if (isSuccess) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-6 h-6 text-emerald-400" />
        </div>
        <h2 className="text-xl tracking-tight font-medium text-adu-text mb-2">Refund Processed</h2>
        <p className="text-adu-text-secondary text-center max-w-md mb-8">
          Successfully refunded <CurrencyDisplay amount={refundResultTotal} /> for {invoice?.clientName}. Inventory stock movements and staff commission ledger have been automatically adjusted.
        </p>
        <Button onClick={() => {
          setInvoice(null)
          setSearchQuery("")
          setSelectedItems(new Set())
          setReason("")
          setIsSuccess(false)
        }}>
          Process Another Refund
        </Button>
      </div>
    )
  }

  if (invoice) {
    return (
      <div className="flex-1 flex flex-col p-8 md:p-12 h-full overflow-hidden">
        <div className="max-w-3xl mx-auto w-full flex flex-col h-full">
          <div className="flex items-center gap-4 mb-8 shrink-0">
            <Button variant="ghost" size="icon" onClick={() => setInvoice(null)} className="h-8 w-8 shrink-0">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl tracking-tight font-medium text-adu-text">Refund Invoice {invoice.invoiceNumber}</h1>
              <p className="text-sm text-adu-text-secondary">Client: {invoice.clientName} · Total: <CurrencyDisplay amount={invoice.total} /></p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-8 min-h-0">
            {/* Items Selection */}
            <div className="bg-adu-surface border border-adu-border rounded-[16px] overflow-hidden">
              <div className="p-4 border-b border-adu-border bg-adu-surface0 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Checkbox 
                    checked={selectedItems.size === invoice.items.length && invoice.items.length > 0} 
                    onCheckedChange={toggleAll}
                  />
                  <span className="font-medium text-adu-text text-sm">Select Items to Refund</span>
                </div>
                <span className="text-xs text-adu-text-secondary">
                  {selectedItems.size} of {invoice.items.length} selected
                </span>
              </div>
              <div className="divide-y divide-adu-border">
                {invoice.items.map((item) => (
                  <div key={item.id} className="p-4 flex items-center justify-between hover:bg-adu-surface-hover transition-colors">
                    <div className="flex items-center gap-3">
                      <Checkbox 
                        checked={selectedItems.has(item.id)}
                        onCheckedChange={() => toggleItem(item.id)}
                      />
                      <div>
                        <p className="font-medium text-adu-text text-sm">{item.name}</p>
                        <p className="text-xs text-adu-text-secondary">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <div className="font-medium text-adu-text text-sm">
                      <CurrencyDisplay amount={item.price * item.quantity} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reason */}
            <div className="space-y-3">
              <Label className="text-adu-text text-sm">Reason for Refund</Label>
              <Textarea 
                placeholder="Note why this refund is being processed (e.g. Service redo, client dissatisfied, returned product)..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="min-h-[100px] resize-none"
              />
            </div>
          </div>

          {/* Footer Action */}
          <div className="pt-6 border-t border-adu-border mt-auto shrink-0 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs text-adu-text-secondary">Total Refund Amount</span>
              <span className="text-xl tracking-tight font-medium text-adu-text">
                <CurrencyDisplay amount={refundTotal} />
              </span>
            </div>
            <Button 
              size="lg" 
              variant="destructive"
              disabled={selectedItems.size === 0 || isProcessing}
              onClick={handleProcessRefund}
              className="min-w-[160px]"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                "Process Refund"
              )}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 h-full">
      <div className="w-12 h-12 bg-adu-surface border border-adu-border rounded-full flex items-center justify-center mb-6">
        <Receipt className="w-6 h-6 text-adu-text-secondary" />
      </div>
      <h1 className="text-xl tracking-tight font-medium text-adu-text mb-2">Issue a Refund</h1>
      <p className="text-adu-text-secondary text-center max-w-md mb-8 text-sm">
        Search for an invoice by number (e.g. INV-0001) or client name to process a full or itemized refund.
      </p>
      
      <form onSubmit={handleSearch} className="flex items-center gap-3 w-full max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted" />
          <Input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Enter invoice number or client name..." 
            className="pl-10 w-full"
          />
        </div>
        <Button type="submit" disabled={!searchQuery.trim() || isSearching}>
          {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
        </Button>
      </form>

      <div className="mt-8 flex items-start gap-3 p-4 bg-adu-surface border border-adu-border rounded-md max-w-md w-full">
        <AlertCircle className="w-5 h-5 text-adu-text-secondary mt-0.5 shrink-0" />
        <p className="text-xs text-adu-text-secondary leading-relaxed">
          Refunds create double-entry ledger reversals, restore item inventory back to stock, and update the client's financial history.
        </p>
      </div>
    </div>
  )
}
