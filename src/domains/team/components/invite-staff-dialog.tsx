"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { inviteStaffAction } from "../actions/invitation.actions"
import { listRolesAction } from "../actions/team.actions"
import { toast } from "sonner"
import { Loader2, Send } from "lucide-react"

export function InviteStaffDialog() {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState("")
  const [roleId, setRoleId] = useState("")
  const [loading, setLoading] = useState(false)

  const [roles, setRoles] = useState<{id: string, name: string, displayName: string}[]>([])

  useEffect(() => {
    async function loadRoles() {
      const res = await listRolesAction()
      if (res.success && res.data) {
        setRoles(res.data)
      }
    }
    loadRoles()
  }, [])

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    if (!email || !roleId) return

    setLoading(true)
    const result = await inviteStaffAction(email, roleId)
    setLoading(false)

    if (result.success) {
      toast.success("Invitation sent successfully.")
      setOpen(false)
      setEmail("")
      setRoleId("")
    } else {
      toast.error(result.error || "Failed to send invitation.")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="bg-transparent border border-white/20 hover:bg-white/[0.04] rounded-[20px] h-10 px-5 text-sm transition-colors shadow-none mt-4"> + Invite Professional </Button>}
      />
      <DialogContent className="sm:max-w-[425px] bg-adu-background border border-white/15 text-white rounded-[20px] p-8">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-white tracking-tight">Invite to AdoreU</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleInvite} className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="sarah@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-white/[0.02] border border-white/15 text-white rounded-[20px] focus-visible:ring-1 focus-visible:ring-white/[0.2] h-12"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Assign Access Role</Label>
            <Select value={roleId} onValueChange={(val) => setRoleId(val as string)} required>
              <SelectTrigger className="bg-white/[0.02] border border-white/15 text-white rounded-[20px] h-12">
                <SelectValue placeholder="Select a role...">
                  {roleId ? roles.find(r => r.id === roleId)?.displayName || "Select a role..." : "Select a role..."}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {roles.map(r => (
                  <SelectItem key={r.id} value={r.id}>{r.displayName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-white/40 mt-1">
              Roles can be modified later in Access Studio.
            </p>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-white hover:bg-gray-200 rounded-[20px] h-12 px-6 text-caption2 uppercase tracking-wider font-bold transition-colors shadow-none" disabled={loading} > {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Send Invitation
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
