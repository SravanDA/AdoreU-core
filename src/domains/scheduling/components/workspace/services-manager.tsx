"use client"

import { useState } from "react"
import { Scissors, Plus, X } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ActionButton } from "@/components/ui/action-button"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"

interface Props {
  appointment: any
  serviceCatalog: any[]
  staffList: any[]
  onUpdateServices: (services: any[]) => Promise<void>
}

export function ServicesManager({ appointment, serviceCatalog, staffList, onUpdateServices }: Props) {
  const [editing, setEditing] = useState(false)
  const [services, setServices] = useState<any[]>(appointment.appointmentServices || [])
  const [adding, setAdding] = useState(false)

  const totalPrice = services.reduce((sum, s) => sum + Number(s.price), 0)
  const totalDuration = services.reduce((sum, s) => sum + s.durationMinutes, 0)

  async function handleSave() {
    setAdding(true)
    try {
      await onUpdateServices(services)
      setEditing(false)
    } finally {
      setAdding(false)
    }
  }

  function handleAdd(serviceId: string | null) {
    if (!serviceId) return
    const svc = serviceCatalog.find(s => s.id === serviceId)
    if (!svc) return
    setServices([...services, {
      serviceId: svc.id,
      service: { id: svc.id, name: svc.name },
      durationMinutes: svc.durationMinutes,
      price: svc.price,
      staffId: appointment.primaryStaff.id,
      staff: { staff: appointment.primaryStaff }
    }])
  }

  function handleRemove(index: number) {
    const newS = [...services]
    newS.splice(index, 1)
    setServices(newS)
  }

  return (
    <div className="bg-adu-surface border border-adu-border p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-body font-semibold text-adu-text flex items-center gap-2">
          <Scissors className="w-4 h-4 text-adu-text-muted" /> Services & Duration
        </h3>
        {!editing ? (
          <Button onClick={() => setEditing(true)} className="text-caption2 text-adu-periwinkle hover:underline">
            Manage Services
          </Button>
        ) : (
          <Button onClick={() => { setServices(appointment.appointmentServices || []); setEditing(false); }} className="text-caption2 text-adu-text-secondary hover:text-adu-text">
            Cancel
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {services.map((s, i) => (
          <div key={i} className={`flex items-start justify-between pb-3 ${i !== services.length - 1 ? 'border-b border-adu-border' : ''}`}>
            <div>
              <p className="text-body text-adu-text font-medium">{s.service?.name}</p>
              <p className="text-caption2 text-adu-text-secondary mt-0.5">
                {s.durationMinutes} min · {s.staff?.staff?.fullName || appointment.primaryStaff.fullName}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <p className="text-body font-medium text-adu-text"><CurrencyDisplay amount={Number(s.price).toLocaleString("en-IN")} /></p>
              {editing && (
                <Button onClick={() => handleRemove(i)} className="text-micro text-adu-critical flex items-center gap-1 hover:underline">
                  <X className="w-3 h-3" /> Remove
                </Button>
              )}
            </div>
          </div>
        ))}

        {services.length === 0 && (
          <p className="text-caption text-adu-text/30 text-center py-4 border border-dashed border-adu-border">No services attached.</p>
        )}
      </div>

      {editing && (
        <div className="mt-4 pt-4 border-t border-adu-border space-y-3">
          <div className="flex items-center gap-2">
            <Select onValueChange={handleAdd}>
              <SelectTrigger className="flex-1 h-9 bg-adu-surface border-adu-border text-adu-text text-caption rounded-[20px]">
                <div className="flex items-center gap-2">
                  <Plus className="w-3.5 h-3.5" /> <span>Add Service or Add-on</span>
                </div>
              </SelectTrigger>
              <SelectContent className="bg-adu-surface border-adu-border text-adu-text rounded-[20px] max-h-[300px]">
                {serviceCatalog.map(s => (
                  <SelectItem key={s.id} value={s.id}>
                    <div className="flex justify-between w-full min-w-[200px]">
                      <span>{s.name}</span>
                      <span className="text-adu-text-secondary pl-4"><CurrencyDisplay amount={s.price} /></span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <ActionButton onClick={handleSave} disabled={adding} className="w-full bg-adu-periwinkle text-adu-background text-caption font-semibold"> {adding ? "Saving..." : "Save Service Changes"} </ActionButton> </div> )} {!editing && ( <div className="flex items-center justify-between mt-4 pt-4 border-t border-adu-border bg-adu-surface -mx-5 -mb-5 px-5 py-3"> <div className="flex items-center gap-4"> <div> <p className="text-micro text-adu-text-muted uppercase tracking-wider mb-0.5">Est. Duration</p> <p className="text-caption font-medium">{totalDuration} minutes</p> </div> </div> <div className="text-right"> <p className="text-micro text-adu-text-muted uppercase tracking-wider mb-0.5">Total Value</p> <p className="text-subheading font-semibold"><CurrencyDisplay amount={totalPrice.toLocaleString("en-IN")} /></p>
          </div>
        </div>
      )}
    </div>
  )
}
