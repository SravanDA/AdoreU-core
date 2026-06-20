"use client"

// AdoreU — Team Management
// CRUD for team members within Workspace tab.

import { useState, useEffect, useCallback } from "react"
import { listTeamMembersAction, createTeamMemberAction, removeTeamMemberAction } from "../actions/team.actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useRouter } from "next/navigation"
import { ImageCropUpload } from "@/components/ui/image-crop-upload"

const ROLE_LABELS: Record<string, string> = {
  owner: "Owner",
  manager: "Manager",
  receptionist: "Receptionist",
  professional: "Professional",
}

const ROLE_ACCENTS: Record<string, string> = {
  owner: "text-adu-lavender",
  manager: "text-adu-periwinkle",
  receptionist: "text-adu-sky",
  professional: "text-adu-mint",
}

interface TeamMember {
  id: string
  fullName: string
  displayName: string | null
  phone: string | null
  email: string | null
  role: string
  specialization: string | null
  avatarUrl: string | null
  status: string
}

export function TeamManagement() {
  const router = useRouter()
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)

  // Form
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [role, setRole] = useState("professional")
  const [specialization, setSpecialization] = useState("")
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  const fetch = useCallback(async () => {
    setLoading(true)
    const result = await listTeamMembersAction({})
    if (result.success) setMembers(result.data as TeamMember[])
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  async function handleCreate() {
    if (!name) return
    setCreating(true)
    const result = await createTeamMemberAction({
      fullName: name,
      phone: phone || undefined,
      email: email || undefined,
      avatarUrl: avatarUrl || undefined,
      role,
      specialization: specialization || undefined,
    })
    setCreating(false)
    if (result.success) {
      setAddOpen(false)
      setName("")
      setPhone("")
      setEmail("")
      setRole("professional")
      setSpecialization("")
      setAvatarUrl(null)
      fetch()
    }
  }

  async function handleRemove(id: string) {
    await removeTeamMemberAction(id)
    fetch()
  }

  return (
    <div className="w-full flex flex-col h-full">
      <div className="flex items-center justify-between px-8 md:px-12 py-8 border-b border-white/[0.08] bg-white/[0.01]">
        <div>
          <h1 className="text-[28px] text-white font-medium tracking-tight">Team Members</h1>
          <p className="text-adu-text-secondary text-[12px] uppercase tracking-widest font-bold mt-2">
            {members.length} member{members.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          onClick={() => setAddOpen(true)}
          className="bg-white text-black hover:bg-gray-200 rounded-none h-12 px-6 text-[12px] uppercase tracking-wider font-bold transition-colors shadow-none"
        >
          + Add Member
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col relative overflow-hidden">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-6 px-8 md:px-12 py-6 border-b border-white/[0.04]">
              <div className="w-10 h-10 rounded-full bg-transparent border border-white/[0.06] adu-shimmer shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-32 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
                <div className="h-2 w-24 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
              </div>
              <div className="h-2 w-20 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
              <div className="w-2 h-2 rounded-full bg-transparent border border-white/[0.06] adu-shimmer" />
            </div>
          ))}
        </div>
      ) : members.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-32 gap-3">
          <p className="text-adu-text-secondary text-[14px]">No team members yet</p>
          <Button onClick={() => setAddOpen(true)} variant="outline" className="rounded-none border-white/[0.08] text-[13px]">
            Add your first team member
          </Button>
        </div>
      ) : (
        <div className="flex flex-col">
          {members.map((m) => (
            <div
              key={m.id}
              onClick={() => router.push(`/workspace/team/${m.id}`)}
              className="flex items-center gap-6 px-8 md:px-12 py-6 border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-full bg-white/[0.02] border border-white/[0.08] flex items-center justify-center text-[12px] font-bold text-adu-text-secondary shrink-0 overflow-hidden">
                {m.avatarUrl ? (
                  <img src={m.avatarUrl} alt={m.fullName} className="w-full h-full object-cover" />
                ) : (
                  m.fullName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-medium text-white truncate">{m.fullName}</p>
                {m.specialization && <p className="text-[12px] text-adu-text-muted">{m.specialization}</p>}
              </div>

              <span className={`text-[11px] font-semibold uppercase tracking-wider ${ROLE_ACCENTS[m.role] || "text-adu-text-secondary"}`}>
                {ROLE_LABELS[m.role] || m.role}
              </span>

              <span className={`w-2 h-2 rounded-full ${m.status === "active" ? "bg-adu-positive" : m.status === "on_leave" ? "bg-adu-warning" : "bg-adu-text-muted"}`} />

              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleRemove(m.id)
                }}
                className="opacity-0 group-hover:opacity-100 text-[11px] text-adu-critical/60 hover:text-adu-critical transition-opacity font-bold uppercase tracking-widest"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Member Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="bg-adu-background border-adu-border rounded-none max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[1.2rem] font-semibold text-white">Add Team Member</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div className="flex flex-col items-center justify-center mb-6">
              <Label className="text-[12px] text-adu-text-secondary mb-3">Photo</Label>
              <ImageCropUpload
                currentUrl={avatarUrl}
                onUploaded={setAvatarUrl}
                storagePath={`team-avatars/${Date.now()}`}
                size="lg"
              />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Team member name" className="bg-adu-surface border-0 h-11 text-white rounded-none" />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Role</Label>
              <Select value={role} onValueChange={(v) => v && setRole(v)}>
                <SelectTrigger className="bg-adu-surface border-0 h-11 text-white rounded-none"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-adu-surface border-adu-border rounded-none">
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="receptionist">Receptionist</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Specialization</Label>
              <Input value={specialization} onChange={(e) => setSpecialization(e.target.value)} placeholder="e.g. Hair Stylist, Nail Artist" className="bg-adu-surface border-0 h-11 text-white rounded-none" />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="bg-adu-surface border-0 h-11 text-white rounded-none" />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Email</Label>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="team@salon.com" className="bg-adu-surface border-0 h-11 text-white rounded-none" />
            </div>
            <Button
              onClick={handleCreate}
              disabled={!name || creating}
              className="w-full bg-adu-mint/80 text-adu-text-inverse hover:bg-adu-mint rounded-none h-11 text-[13px] font-semibold"
            >
              {creating ? "Saving…" : "Add Member"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
