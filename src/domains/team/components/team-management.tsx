"use client"

// AdoreU — Team Management (Fresha 2.0 Redesign)
// Design: Fresha-style team members data table with avatar cells, role badges,
// and options dropdown. Sub-nav for Shifts, Timesheets, Pay Runs handled at page level.

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { listTeamMembersAction, removeTeamMemberAction } from "../actions/team.actions"
import { listPendingInvitationsAction, revokeInvitationAction } from "../actions/invitation.actions"
import { InviteStaffDialog } from "./invite-staff-dialog"
import { TeamMemberModal } from "./team-member-modal"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Search, Plus, Download, ChevronDown, MoreVertical, Mail, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"

const ROLE_LABELS: Record<string, string> = {
  owner: "Owner",
  manager: "Manager",
  receptionist: "Receptionist",
  professional: "Professional",
}

const ROLE_COLORS: Record<string, string> = {
  owner: "text-adu-lavender bg-adu-lavender/5 border border-adu-lavender/20 -[0_0_10px_var(--surface)]",
  manager: "text-adu-periwinkle bg-adu-periwinkle/5 border border-adu-periwinkle/20 -[0_0_10px_var(--surface)]",
  receptionist: "text-adu-sky bg-adu-sky/5 border border-adu-sky/20 -[0_0_10px_var(--surface)]",
  professional: "text-adu-mint bg-adu-mint/5 border border-adu-mint/20 -[0_0_10px_var(--surface)]",
}

interface TeamMember {
  id: string
  fullName: string
  displayName: string | null
  phone: string | null
  email: string | null
  roleId: string | null
  roleLegacy: string | null
  specialization: string | null
  avatarUrl: string | null
  status: string
}

interface PendingInvite {
  id: string
  email: string
  role: { displayName: string } | null
  expiresAt: Date | string
}

export function TeamManagement() {
  const router = useRouter()
  const [members, setMembers] = useState<TeamMember[]>([])
  const [invites, setInvites] = useState<PendingInvite[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [createOpen, setCreateOpen] = useState(false)
  const [editId, setEditId] = useState<string | undefined>(undefined)

  const [removeId, setRemoveId] = useState<string | null>(null)
  const [isRemoving, setIsRemoving] = useState(false)

  const loadData = useCallback(async () => {
    console.log("loadData START")
    setLoading(true)
    try {
      const membersRes = await listTeamMembersAction()
      const invitesRes = await listPendingInvitationsAction()
      console.log("loadData PROMISES RESOLVED", membersRes.success, invitesRes.success)
      if (membersRes.success) setMembers(membersRes.data)
      if (invitesRes.success) setInvites(invitesRes.data)
    } catch (e) {
      console.error("loadData ERROR", e)
    } finally {
      setLoading(false)
      console.log("loadData FINALLY (loading set to false)")
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  async function handleRemoveMember() {
    if (!removeId) return
    setIsRemoving(true)
    const res = await removeTeamMemberAction(removeId)
    if (res.success) {
      setRemoveId(null)
      loadData()
    }
    setIsRemoving(false)
  }

  const filteredMembers = searchQuery
    ? members.filter(m =>
        m.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.email?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : members

  const handleExportCsv = () => {
    const headers = ["Name", "Email", "Phone", "Role", "Specialization", "Status"]
    const rows = filteredMembers.map(m => [
      m.fullName,
      m.email || "",
      m.phone || "",
      m.roleLegacy ? ROLE_LABELS[m.roleLegacy] || m.roleLegacy : "Unknown",
      m.specialization || "",
      m.status
    ])
    const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `team_export.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const columns: DataTableColumn<TeamMember>[] = [
    {
      id: "name",
      header: "Name",
      sortable: true,
      accessorKey: "fullName",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <Avatar className="w-9 h-9">
            <AvatarImage src={row.avatarUrl || undefined} alt={row.fullName} />
            <AvatarFallback className="bg-adu-surface text-micro font-medium text-adu-text-secondary">
              {row.fullName?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div>
            <span className="text-sm font-medium text-adu-text">{row.fullName}</span>
            {row.specialization && (
              <p className="text-xs text-adu-text-muted">{row.specialization}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      id: "contact",
      header: "Contact",
      className: "text-left",
      headerClassName: "text-left",
      cell: (row) => (
        <div>
          {row.email && <p className="text-sm text-adu-text truncate max-w-[200px]">{row.email}</p>}
          {row.phone && <p className="text-xs text-adu-text-muted">{row.phone}</p>}
          {!row.email && !row.phone && <span className="text-sm text-adu-text-muted">—</span>}
        </div>
      ),
    },
    {
      id: "role",
      header: "Permission",
      sortable: true,
      accessorKey: "roleLegacy",
      className: "text-left",
      headerClassName: "text-left",
      cell: (row) => (
        <span className={`text-micro font-medium px-2 py-0.5 rounded border ${row.roleLegacy && ROLE_COLORS[row.roleLegacy] ? ROLE_COLORS[row.roleLegacy] : "text-adu-text-muted bg-adu-surface border-adu-border"}`}>
          {row.roleLegacy ? ROLE_LABELS[row.roleLegacy] || row.roleLegacy : "Unknown"}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: "actions",
      header: "",
      className: "w-6",
      cell: (row) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" onClick={(e) => e.stopPropagation()} className="w-5 h-5 flex items-center justify-center rounded-[12px] text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-all" />
            }
          >
            <MoreVertical className="w-4 h-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-adu-background border border-adu-border text-adu-text rounded-[12px]  p-1">
            <DropdownMenuItem
              onClick={(e) => { e.stopPropagation(); setEditId(row.id); }}
              className="px-3 py-2 text-sm cursor-pointer rounded-[12px] focus:bg-adu-surface-hover"
            >
              Edit member
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-adu-surface-hover m-0" />
            <DropdownMenuItem
              onClick={(e) => { e.stopPropagation(); setRemoveId(row.id); }}
              className="px-3 py-2 text-sm cursor-pointer rounded-[12px] focus:bg-adu-surface-hover text-adu-critical"
            >
              <Trash2 className="w-4 h-4 mr-2" /> Remove
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  return (
    <div className="w-full min-h-full">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-base font-medium text-adu-text">Team members</h1>
            <p className="text-sm text-adu-text-muted mt-1">
              {members.length} member{members.length !== 1 ? "s" : ""}
              {invites.length > 0 && ` · ${invites.length} pending invite${invites.length !== 1 ? "s" : ""}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" className="flex items-center gap-2 text-adu-text-secondary border border-adu-border hover:bg-adu-surface-hover transition-all ! ! !" />
                }
              >
                Options
                <ChevronDown className="w-4 h-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-adu-background border border-adu-border text-adu-text rounded-[12px]  p-1">
                <DropdownMenuItem className="px-3 py-2 text-sm cursor-pointer rounded-[12px] focus:bg-adu-surface-hover">
                  <Mail className="w-4 h-4 mr-2 opacity-60" /> Invite via email
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportCsv} className="px-3 py-2 text-sm cursor-pointer rounded-[12px] focus:bg-adu-surface-hover">
                  <Download className="w-4 h-4 mr-2 opacity-60" /> Export CSV
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button 
              className="hover:opacity-90 rounded-full transition-transform active:scale-95" onClick={() => { setEditId(undefined); setCreateOpen(true); }} > <Plus className="w-4 h-4 mr-2" />
              Add Team Member
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search team members..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-adu-surface border border-adu-border text-sm text-adu-text placeholder:text-adu-text-muted outline-none focus:border-adu-border transition-colors"
            />
          </div>
        </div>

        {/* Data Table */}
        <div >
          <DataTable
            columns={columns}
            data={filteredMembers}
            keyAccessor={(row) => row.id}
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            onRowClick={(row) => router.push(`/operations/team/${row.id}`)}
            loading={loading}
            emptyMessage="No team members"
            pageSize={25}
          />
        </div>

        {/* Pending Invitations */}
        {invites.length > 0 && (
          <div className="mt-6">
            <h2 className="text-sm font-medium text-adu-text-secondary mb-3">Pending invitations</h2>
            <div className="space-y-2">
              {invites.map(invite => (
                <div key={invite.id} className="flex items-center justify-between px-4 py-3 border border-adu-border bg-adu-surface rounded-xl">
                  <div>
                    <div className="text-sm font-medium text-white">{invite.email}</div>
                    <div className="text-xs text-adu-text-muted mt-1">
                      Invited as {invite.role?.displayName || "Member"} • Expires {new Date(invite.expiresAt).toLocaleDateString()}
                    </div>
                  </div>
                  <Button variant="ghost" onClick={() => revokeInvitationAction(invite.id).then(() => loadData())} className="text-xs text-adu-text-muted hover:text-adu-critical transition-colors">
                    Revoke
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Team Member Modals */}
      <TeamMemberModal 
        open={createOpen} 
        onOpenChange={setCreateOpen} 
        onSuccess={loadData} 
      />
      
      {editId && (
        <TeamMemberModal 
          open={!!editId} 
          onOpenChange={(open) => { if (!open) setEditId(undefined) }} 
          teamMemberId={editId}
          onSuccess={loadData} 
        />
      )}

      {/* Invite Dialog */}
      <InviteStaffDialog />

      {/* Remove Confirmation */}
      <DestructiveActionDialog
        open={!!removeId}
        onOpenChange={() => setRemoveId(null)}
        onConfirm={handleRemoveMember}
        title="Remove team member"
        impact="This will remove the team member from your workspace. This action cannot be undone."
        actionLabel="Remove"
        isProcessing={isRemoving}
      />
    </div>
  )
}
