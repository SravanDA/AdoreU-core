"use client"

import { useState } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { addStaffCertificationAction, removeStaffCertificationAction } from "../actions/team.actions"
import { X, Award, Trash2 } from "lucide-react"
import { format } from "date-fns"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  staffId: string
  certifications: any[]
  onUpdate: () => void
}

export function StaffCertificationsSheet({ open, onOpenChange, staffId, certifications, onUpdate }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    issuedBy: "",
    issuedAt: "",
    expiresAt: ""
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.name) return

    setIsSubmitting(true)
    const res = await addStaffCertificationAction(staffId, {
      name: formData.name,
      issuedBy: formData.issuedBy || null,
      issuedAt: formData.issuedAt ? new Date(formData.issuedAt) : null,
      expiresAt: formData.expiresAt ? new Date(formData.expiresAt) : null,
    })
    setIsSubmitting(false)

    if (res.success) {
      toast.success("Certification added successfully")
      setFormData({ name: "", issuedBy: "", issuedAt: "", expiresAt: "" })
      onUpdate()
    } else {
      toast.error(res.error || "Failed to add certification")
    }
  }

  async function handleDelete(id: string) {
    const res = await removeStaffCertificationAction(id)
    if (res.success) {
      toast.success("Certification removed")
      onUpdate()
    } else {
      toast.error("Failed to remove certification")
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="bg-adu-background w-full sm:max-w-md p-0 flex flex-col rounded-[20px]">
        <SheetHeader className="px-8 py-6 border-b border-adu-border">
          <SheetTitle className="text-adu-text text-subtitle1 font-medium flex items-center gap-2">
            <Award className="w-5 h-5 text-adu-periwinkle" /> Certifications
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-8">
          {certifications.length === 0 ? (
            <p className="text-caption text-adu-text-muted italic">No certifications logged.</p>
          ) : (
            <div className="space-y-4">
              {certifications.map(cert => (
                <div key={cert.id} className="p-4 border border-adu-border bg-adu-surface flex justify-between items-start group">
                  <div>
                    <h4 className="text-body text-adu-text font-medium">{cert.name}</h4>
                    {cert.issuedBy && <p className="text-caption2 text-adu-text-muted mt-1">Issued by {cert.issuedBy}</p>}
                    {(cert.issuedAt || cert.expiresAt) && (
                      <p className="text-micro text-adu-text/30 mt-2">
                        {cert.issuedAt && `Issued: ${format(new Date(cert.issuedAt), "MMM yyyy")}`}
                        {cert.expiresAt && ` · Expires: ${format(new Date(cert.expiresAt), "MMM yyyy")}`}
                      </p>
                    )}
                  </div>
                  <Button 
                    onClick={() => handleDelete(cert.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-adu-text-muted hover:text-adu-critical transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div className="pt-8 border-t border-adu-border">
            <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-6">Add New</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-micro uppercase text-adu-text-muted tracking-widest">Certification Name *</Label>
                <Input 
                  value={formData.name}
                  onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
                  required
                  placeholder="e.g. Master Colorist"
                  className="bg-transparent border-adu-border rounded-[20px] text-adu-text h-10"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-micro uppercase text-adu-text-muted tracking-widest">Issuing Organization</Label>
                <Input 
                  value={formData.issuedBy}
                  onChange={(e) => setFormData(p => ({ ...p, issuedBy: e.target.value }))}
                  placeholder="e.g. L'Oréal Professionnel"
                  className="bg-transparent border-adu-border rounded-[20px] text-adu-text h-10"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-micro uppercase text-adu-text-muted tracking-widest">Issue Date</Label>
                  <Input 
                    type="date"
                    value={formData.issuedAt}
                    onChange={(e) => setFormData(p => ({ ...p, issuedAt: e.target.value }))}
                    className="bg-transparent border-adu-border rounded-[20px] text-adu-text h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-micro uppercase text-adu-text-muted tracking-widest">Expiry Date</Label>
                  <Input 
                    type="date"
                    value={formData.expiresAt}
                    onChange={(e) => setFormData(p => ({ ...p, expiresAt: e.target.value }))}
                    className="bg-transparent border-adu-border rounded-[20px] text-adu-text h-10"
                  />
                </div>
              </div>
              <Button 
                type="submit" 
                disabled={isSubmitting || !formData.name}
                className="w-full hover:bg-adu-surface-hover mt-4 !"
              >
                {isSubmitting ? "Adding..." : "Add Certification"}
              </Button>
            </form>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
