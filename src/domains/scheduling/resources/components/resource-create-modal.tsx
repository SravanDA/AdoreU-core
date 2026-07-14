"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { createResourceAction } from "../actions/resource.actions"

export function ResourceCreateModal({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}) {
  const [name, setName] = useState("")
  const [type, setType] = useState("")
  const [location, setLocation] = useState("")
  const [capacity, setCapacity] = useState("1")
  const [revenueTier, setRevenueTier] = useState("Standard")
  const [loading, setLoading] = useState(false)

  // Map display types to actual DB Enum (room, bed, equipment, machine)
  const typeMapping: Record<string, "room" | "bed" | "equipment" | "machine"> = {
    suite: "room",
    chair: "equipment",
    laser_room: "room",
    wash_station: "equipment",
    nail_station: "equipment",
    consultation_room: "room",
    machine: "machine",
    bed: "bed",
    equipment: "equipment",
    room: "room"
  }

  const types = [
    { value: "suite", label: "VIP Suite" },
    { value: "room", label: "Treatment Room" },
    { value: "consultation_room", label: "Consultation Room" },
    { value: "laser_room", label: "Laser Room" },
    { value: "chair", label: "Styling Chair" },
    { value: "wash_station", label: "Wash Station" },
    { value: "nail_station", label: "Nail Station" },
    { value: "bed", label: "Treatment Bed" },
    { value: "machine", label: "Machine (e.g. Hydrafacial)" },
    { value: "equipment", label: "General Equipment" }
  ]

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name || !type) return
    setLoading(true)
    
    try {
      const dbType = typeMapping[type] || "room"
      const result = await createResourceAction({
        name,
        type: dbType,
        location: location || "Main Floor",
        capacity: parseInt(capacity) || 1,
        revenueTier,
        description: JSON.stringify({ displayType: type }) // Store real type in description if needed
      })
      
      if (result.success) {
        toast.success("Resource created successfully")
        setName("")
        setType("")
        setLocation("")
        setCapacity("1")
        setRevenueTier("Standard")
        onOpenChange(false)
        if (onCreated) onCreated()
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to create resource")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-adu-background border border-adu-border text-adu-text rounded-[20px] p-8">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-adu-text tracking-tight mb-2">Create Resource</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleCreate} className="space-y-6 pt-2">
          
          <div className="space-y-2">
            <Label htmlFor="name" className="text-micro uppercase tracking-widest text-adu-text-secondary">Resource Name</Label>
            <Input
              id="name"
              placeholder="e.g. VIP Suite A"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-adu-surface border border-adu-border text-adu-text rounded-[20px] focus-visible:ring-1 focus-visible:ring-white/[0.2] h-12"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type" className="text-micro uppercase tracking-widest text-adu-text-secondary">Resource Type</Label>
            <Select value={type} onValueChange={(val) => setType(val || "")} required>
              <SelectTrigger className="bg-adu-surface border border-adu-border text-adu-text rounded-[20px] h-12">
                <SelectValue placeholder="Select type..." />
              </SelectTrigger>
              <SelectContent className="bg-adu-background border-adu-border rounded-[20px] shadow-2xl">
                {types.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="capacity" className="text-micro uppercase tracking-widest text-adu-text-secondary">Capacity</Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="bg-adu-surface border border-adu-border text-adu-text rounded-[20px] focus-visible:ring-1 focus-visible:ring-white/[0.2] h-12"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="revenueTier" className="text-micro uppercase tracking-widest text-adu-text-secondary">Revenue Tier</Label>
              <Select value={revenueTier} onValueChange={(val) => setRevenueTier(val || "")}>
                <SelectTrigger className="bg-adu-surface border border-adu-border text-adu-text rounded-[20px] h-12">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent className="bg-adu-background border-adu-border rounded-[20px] shadow-2xl">
                  <SelectItem value="Standard">Standard</SelectItem>
                  <SelectItem value="Premium">Premium</SelectItem>
                  <SelectItem value="Luxury">Luxury</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location" className="text-micro uppercase tracking-widest text-adu-text-secondary">Location / Zone (Optional)</Label>
            <Input
              id="location"
              placeholder="e.g. 2nd Floor, East Wing"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="bg-adu-surface border border-adu-border text-adu-text rounded-[20px] focus-visible:ring-1 focus-visible:ring-white/[0.2] h-12"
            />
          </div>

          <Button type="submit" className="w-full hover:bg-gray-200 text-caption2 uppercase tracking-wider font-semibold transition-colors shadow-none mt-4" disabled={loading}> {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Create Resource
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
