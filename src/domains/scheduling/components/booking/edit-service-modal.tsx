"use client"

import { useState, useEffect } from "react"
import { Clock, DollarSign, User, CalendarDays } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { format } from "date-fns"
import type { SelectedService } from "./service-selection-panel"

interface EditServiceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  service: SelectedService | null
  staffMembers: any[]
  onSave: (id: string, updates: Partial<SelectedService>) => void
}

export function EditServiceModal({ open, onOpenChange, service, staffMembers, onSave }: EditServiceModalProps) {
  const [staffId, setStaffId] = useState("")
  const [durationMinutes, setDurationMinutes] = useState(0)
  const [price, setPrice] = useState(0)

  // Reset local state when modal opens with a new service
  useEffect(() => {
    if (open && service) {
      setStaffId(service.staffId || "")
      setDurationMinutes(service.durationMinutes || 0)
      setPrice(service.price || 0)
    }
  }, [open, service])

  if (!service) return null

  const handleSave = () => {
    const selectedStaff = staffMembers.find((s) => s.id === staffId)
    onSave(service.id, {
      staffId: staffId,
      staffName: selectedStaff ? (selectedStaff.fullName || selectedStaff.firstName) : "Any Team Member",
      durationMinutes: durationMinutes,
      price: price
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] bg-adu-background border border-adu-border p-0 gap-0 overflow-hidden rounded-[24px]">
        <DialogHeader className="p-6 pb-4 border-b border-adu-border/50">
          <DialogTitle className="text-h3 font-medium text-adu-text">Edit Service</DialogTitle>
          <DialogDescription className="text-body2 text-adu-text-secondary mt-1">
            {service.serviceName}
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-6 bg-adu-surface0">
          
          {/* Start Time (Read Only) */}
          <div className="space-y-3">
            <Label className="text-caption font-medium tracking-wide uppercase text-adu-text-muted flex items-center gap-2">
              <CalendarDays className="w-4 h-4" /> Start Time
            </Label>
            <div className="h-12 bg-adu-background border border-adu-border rounded-xl flex items-center px-4 text-body1 text-adu-text-secondary">
              {format(service.startTime, "h:mm a")}
              <span className="ml-auto text-caption text-adu-text-muted">(Auto-calculated)</span>
            </div>
          </div>

          {/* Staff Member */}
          <div className="space-y-3">
            <Label className="text-caption font-medium tracking-wide uppercase text-adu-text-muted flex items-center gap-2">
              <User className="w-4 h-4" /> Team Member
            </Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStaffId("")}
                className={`h-12 px-4 rounded-xl border transition-all text-body2 font-medium flex items-center justify-center ${
                  staffId === "" 
                    ? "border-adu-neon bg-adu-neon/10 text-adu-neon" 
                    : "border-adu-border bg-adu-background text-adu-text-secondary hover:border-adu-neon/50 hover:bg-adu-neon/5"
                }`}
              >
                Any Member
              </button>
              {staffMembers.map((staff) => (
                <button
                  key={staff.id}
                  type="button"
                  onClick={() => setStaffId(staff.id)}
                  className={`h-12 px-4 rounded-xl border transition-all text-body2 font-medium flex items-center justify-center line-clamp-1 ${
                    staffId === staff.id 
                      ? "border-adu-neon bg-adu-neon/10 text-adu-neon" 
                      : "border-adu-border bg-adu-background text-adu-text-secondary hover:border-adu-neon/50 hover:bg-adu-neon/5"
                  }`}
                >
                  {staff.fullName || staff.firstName}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {/* Duration */}
            <div className="space-y-3">
              <Label className="text-caption font-medium tracking-wide uppercase text-adu-text-muted flex items-center gap-2">
                <Clock className="w-4 h-4" /> Duration (min)
              </Label>
              <div className="relative">
                <Input
                  type="number"
                  min="0"
                  step="5"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(parseInt(e.target.value) || 0)}
                  className="h-12 bg-adu-background border-adu-border focus-visible:border-adu-neon focus-visible:ring-1 focus-visible:ring-adu-neon text-adu-text pr-10"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-body2 text-adu-text-muted">m</span>
              </div>
            </div>

            {/* Price */}
            <div className="space-y-3">
              <Label className="text-caption font-medium tracking-wide uppercase text-adu-text-muted flex items-center gap-2">
                <DollarSign className="w-4 h-4" /> Price
              </Label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-body2 text-adu-text-muted">₹</span>
                <Input
                  type="number"
                  min="0"
                  step="50"
                  value={price}
                  onChange={(e) => setPrice(parseInt(e.target.value) || 0)}
                  className="h-12 bg-adu-background border-adu-border focus-visible:border-adu-neon focus-visible:ring-1 focus-visible:ring-adu-neon text-adu-text pl-8"
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="p-6 border-t border-adu-border/50 bg-adu-background">
          <Button 
            variant="ghost" 
            onClick={() => onOpenChange(false)}
            className="text-adu-text-secondary hover:text-adu-text"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            className="bg-adu-neon hover:opacity-90 text-white px-8 rounded-full "
          >
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
