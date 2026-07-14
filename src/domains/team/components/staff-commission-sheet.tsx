"use client"

import { useState } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { addCommissionRuleAction, removeCommissionRuleAction } from "../actions/team.actions"
import { CurrencyDisplay } from "@/components/ui/currency-display"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  staffId: string
  rules: any[]
  ledger: any[]
  onSaved: () => void
}

export function StaffCommissionSheet({ open, onOpenChange, staffId, rules, ledger, onSaved }: Props) {
  const [adding, setAdding] = useState(false)
  const [saving, setSaving] = useState(false)
  const [type, setType] = useState("percentage")
  const [rate, setRate] = useState("")

  async function handleAdd() {
    if (!rate) return
    setSaving(true)
    await addCommissionRuleAction(staffId, {
      commissionType: type,
      rate: parseFloat(rate),
      effectiveFrom: new Date()
    })
    setSaving(false)
    setAdding(false)
    setRate("")
    onSaved()
  }

  async function handleRemove(id: string) {
    await removeCommissionRuleAction(id)
    onSaved()
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false} className="fixed inset-0 flex flex-row gap-0 h-full outline-none bg-transparent p-0 justify-end !w-full">
        <div className="w-[500px] sm:max-w-[500px] h-full flex flex-col p-0 bg-adu-background shadow-2xl relative">
        <SheetHeader className="px-8 pt-8 pb-4 border-b border-adu-border">
          <SheetTitle className="text-[1.2rem] font-semibold text-adu-text">Commission Editor</SheetTitle>
          <p className="text-caption text-adu-text-muted mt-1">Manage earning rules and view ledger history.</p>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-8">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-micro text-adu-text/30 uppercase tracking-widest font-semibold">Active Rules</h3>
              {!adding && (
                <Button onClick={() => setAdding(true)} className="text-micro text-adu-periwinkle hover:underline">
                  + Add Rule
                </Button>
              )}
            </div>

            {adding && (
              <div className="bg-adu-surface border border-adu-border p-4 rounded-[20px] mb-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-micro text-adu-text-muted uppercase tracking-wider mb-1 block">Type</label>
                    <Select value={type} onValueChange={(val) => setType(val as any)}>
                      <SelectTrigger className="h-9 bg-adu-surface border-0 text-adu-text rounded-[20px] text-caption2"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-adu-surface border-adu-border">
                        <SelectItem value="percentage">Percentage (%)</SelectItem>
                        <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-micro text-adu-text-muted uppercase tracking-wider mb-1 block">Rate/Amount</label>
                    <Input 
                      type="number" 
                      value={rate} 
                      onChange={e => setRate(e.target.value)} 
                      placeholder={type === "percentage" ? "10" : "500"}
                      className="h-9 bg-adu-surface border-0 text-adu-text rounded-[20px] text-caption2" 
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button onClick={() => setAdding(false)} variant="outline" className="h-8 text-micro border-adu-border rounded-[20px]">Cancel</Button>
                  <ActionButton onClick={handleAdd} disabled={saving || !rate} className="text-micro bg-adu-periwinkle text-adu-text-inverse font-semibold">Save Rule</ActionButton> </div> </div> )} {rules.length === 0 && !adding ? ( <p className="text-caption /40 italic">No commission rules defined.</p> ) : ( <div className="space-y-2"> {rules.map(r => ( <div key={r.id} className="bg-adu-surface border border-adu-border p-3 rounded-[20px] flex items-center justify-between group"> <div> <p className="text-caption font-medium capitalize">{r.commissionType} Rule</p> <p className="text-micro text-adu-text-muted">Effective {new Date(r.effectiveFrom).toLocaleDateString()}</p> </div> <div className="flex items-center gap-4"> <span className="text-body font-medium">{r.commissionType === "percentage" ? `${r.rate}%` : `₹${r.rate}`}</span> <Button onClick={() => handleRemove(r.id)} className="text-micro text-adu-critical opacity-0 group-hover:opacity-100 transition-opacity">Remove</Button> </div> </div> ))} </div> )} </div> <div> <h3 className="text-micro /30 uppercase tracking-widest font-semibold mb-4">Ledger History</h3> {ledger.length === 0 ? ( <p className="text-caption /40 italic">No ledger entries yet.</p> ) : ( <div className="space-y-3"> {ledger.map(l => ( <div key={l.id} className="flex items-center justify-between border-b border-adu-border pb-3 last:border-0"> <div> <p className="text-caption ">Invoice #{l.invoice?.invoiceNumber || "Unknown"}</p> <p className="text-micro text-adu-text-muted">{new Date(l.createdAt).toLocaleString()}</p> </div> <div className="text-right"> <p className="text-body font-medium "><CurrencyDisplay amount={Number(l.amount).toLocaleString("en-IN")} /></p>
                      <p className={`text-micro uppercase tracking-wider font-semibold ${l.status === 'paid' ? 'text-adu-positive' : 'text-adu-warning'}`}>{l.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
