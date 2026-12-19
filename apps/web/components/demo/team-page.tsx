"use client"

import { useMemo, useRef, useState } from "react"
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
  Input,
  MoreHorizontal,
  Pencil,
  Search,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Send,
  Surface,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
  Trash2,
  UserPlus,
  Users,
  X,
} from "@pipiu/ui"
import type { DemoMember, MemberRole, MemberStatus } from "../../lib/demo/types"
import { useDemo } from "./demo-context"
import {
  ConfirmDialog,
  DemoEmptyState,
  DemoPagination,
  StatusPill,
  formatDemoDate,
} from "./demo-helpers"
import { useDemoSound } from "./use-demo-sound"

const ROLES: readonly MemberRole[] = ["Owner", "Admin", "Designer", "Engineer", "Operations"]
const STATUSES: readonly MemberStatus[] = ["Active", "Invited", "Away"]
const PAGE_SIZE = 8
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function TeamPage() {
  const { state, inviteMember, updateMember, removeMember, pushToast } = useDemo()
  const { playSound } = useDemoSound({
    hoverEnabled: state.preferences.soundHoverCues,
    celebrationsEnabled: state.preferences.soundCelebrations,
  })

  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<"All" | MemberRole>("All")
  const [statusFilter, setStatusFilter] = useState<"All" | MemberStatus>("All")
  const [page, setPage] = useState(1)

  // Invite dialog
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteName, setInviteName] = useState("")
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState<MemberRole>("Engineer")
  const [inviteDept, setInviteDept] = useState("Product")
  const [inviteLocation, setInviteLocation] = useState("Remote")
  const [inviteBio, setInviteBio] = useState("")
  const [inviteErrors, setInviteErrors] = useState<{ name?: string; email?: string }>({})
  const inviteNameRef = useRef<HTMLInputElement>(null)
  const inviteEmailRef = useRef<HTMLInputElement>(null)

  // Edit dialog
  const [editTarget, setEditTarget] = useState<DemoMember | null>(null)
  const [editName, setEditName] = useState("")
  const [editEmail, setEditEmail] = useState("")
  const [editRole, setEditRole] = useState<MemberRole>("Engineer")
  const [editStatus, setEditStatus] = useState<MemberStatus>("Active")
  const [editDept, setEditDept] = useState("")
  const [editLocation, setEditLocation] = useState("")
  const [editBio, setEditBio] = useState("")
  const [editErrors, setEditErrors] = useState<{ name?: string; email?: string }>({})
  const editNameRef = useRef<HTMLInputElement>(null)
  const editEmailRef = useRef<HTMLInputElement>(null)
  const skipMenuCloseCueRef = useRef(false)

  // Remove confirmation
  const [removeTarget, setRemoveTarget] = useState<DemoMember | null>(null)

  const ownerCount = useMemo(
    () => state.members.filter((member) => member.role === "Owner").length,
    [state.members],
  )

  const taskCountByMember = useMemo(() => {
    const counts = new Map<string, number>()
    for (const task of state.tasks) {
      if (task.status !== "Done") {
        counts.set(task.assigneeId, (counts.get(task.assigneeId) ?? 0) + 1)
      }
    }
    return counts
  }, [state.tasks])

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase()
    return state.members.filter((member) => {
      if (roleFilter !== "All" && member.role !== roleFilter) return false
      if (statusFilter !== "All" && member.status !== statusFilter) return false
      if (!q) return true
      return (
        member.name.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q) ||
        member.department.toLowerCase().includes(q) ||
        member.location.toLowerCase().includes(q)
      )
    })
  }, [roleFilter, search, state.members, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginatedMembers = useMemo(
    () => filteredMembers.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredMembers, safePage],
  )

  const summary = useMemo(() => {
    const active = state.members.filter((m) => m.status === "Active").length
    const invited = state.members.filter((m) => m.status === "Invited").length
    const departments = new Set(state.members.map((m) => m.department)).size
    return { total: state.members.length, active, invited, departments }
  }, [state.members])

  function openInviteDialog(event?: React.MouseEvent<HTMLElement>) {
    setInviteName("")
    setInviteEmail("")
    setInviteRole("Engineer")
    setInviteDept("Core Web")
    setInviteLocation("Remote")
    setInviteBio("")
    setInviteErrors({})
    playSound("pop", event, { label: "Open invite member dialog" })
    setInviteOpen(true)
  }

  function handleInviteSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: { name?: string; email?: string } = {}
    if (inviteName.trim().length < 2) {
      nextErrors.name = "Enter the member's full name."
    }
    const cleanEmail = inviteEmail.trim().toLowerCase()
    if (!EMAIL_RE.test(cleanEmail)) {
      nextErrors.email = "Enter a valid demo email address."
    } else if (state.members.some((m) => m.email.toLowerCase() === cleanEmail)) {
      nextErrors.email = "A member with this email already exists in the workspace."
    }

    if (Object.keys(nextErrors).length > 0) {
      setInviteErrors(nextErrors)
      playSound("warning", event.currentTarget, { label: "Invite validation failed" })
      if (nextErrors.name) inviteNameRef.current?.focus()
      else if (nextErrors.email) inviteEmailRef.current?.focus()
      return
    }

    const added = inviteMember({
      name: inviteName,
      email: cleanEmail,
      role: inviteRole,
      department: inviteDept,
      location: inviteLocation,
      bio: inviteBio,
    })
    setInviteOpen(false)
    playSound("success", event.currentTarget, { label: `Simulated invite for ${added.name}` })
    pushToast({
      title: `Invite simulated for ${added.name}`,
      description: "No real email was sent. Added locally with Invited status.",
      tone: "success",
      soundId: "success",
    })
  }

  function openEditDialog(member: DemoMember) {
    setEditTarget(member)
    setEditName(member.name)
    setEditEmail(member.email)
    setEditRole(member.role)
    setEditStatus(member.status)
    setEditDept(member.department)
    setEditLocation(member.location)
    setEditBio(member.bio)
    setEditErrors({})
    playSound("pop", undefined, { label: `Edit ${member.name}` })
  }

  function handleEditSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editTarget) return
    const nextErrors: { name?: string; email?: string } = {}
    if (editName.trim().length < 2) nextErrors.name = "Name must be at least 2 characters."
    const cleanEmail = editEmail.trim().toLowerCase()
    if (!EMAIL_RE.test(cleanEmail)) nextErrors.email = "Enter a valid email address."

    if (Object.keys(nextErrors).length > 0) {
      setEditErrors(nextErrors)
      playSound("warning", event.currentTarget, { label: "Member edit validation failed" })
      if (nextErrors.name) editNameRef.current?.focus()
      else if (nextErrors.email) editEmailRef.current?.focus()
      return
    }

    const isLastOwner = editTarget.role === "Owner" && ownerCount <= 1
    updateMember(editTarget.id, {
      name: editName.trim(),
      email: cleanEmail,
      role: isLastOwner ? "Owner" : editRole,
      status: editStatus,
      department: editDept.trim() || "Product",
      location: editLocation.trim() || "Remote",
      bio: editBio.trim(),
    })
    setEditTarget(null)
    playSound("success", event.currentTarget, { label: `Updated ${editName.trim()}` })
    pushToast({
      title: "Member details updated",
      description: `${editName.trim()} saved in local demo state.`,
      tone: "success",
      soundId: "success",
    })
  }

  return (
    <div className="grid gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 tabIndex={-1} className="font-semibold text-foreground">
            Team
          </h1>
          <p className="mt-0.5 text-muted-foreground">
            Manage workspace roles, profiles, and simulated invitations.
          </p>
        </div>
        <Button variant="default" size="sm" shape="rounded" onClick={openInviteDialog}>
          <UserPlus className="size-4" aria-hidden="true" />
          Invite member
        </Button>
      </div>

      {/* Team Summary Row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total members", value: summary.total },
          { label: "Active", value: summary.active },
          { label: "Pending invites", value: summary.invited },
          { label: "Departments", value: summary.departments },
        ].map((stat) => (
          <Surface key={stat.label} variant="default" padding="sm" className="grid gap-1">
            <span className="text-[14px] text-muted-foreground">{stat.label}</span>
            <span className="text-[20px] leading-7 font-semibold tabular-nums text-foreground">
              {stat.value}
            </span>
          </Surface>
        ))}
      </div>

      {/* Filters */}
      <Surface variant="default" padding="sm" className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            size="sm"
            surface="subtle"
            value={search}
            aria-label="Search team members"
            placeholder="Search by name, email, department, or location…"
            className="pr-9 pl-9"
            onChange={(event) => {
              setSearch(event.currentTarget.value)
              setPage(1)
            }}
          />
          {search && (
            <button
              type="button"
              aria-label="Clear team search"
              onClick={(event) => {
                setSearch("")
                setPage(1)
                playSound("deselect", event, { label: "Cleared team search" })
              }}
              className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-[#EAEAEA] hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="w-full sm:w-44">
          <Select
            value={roleFilter}
            onValueChange={(value) => {
              setRoleFilter(value as "All" | MemberRole)
              setPage(1)
              playSound("select", undefined, { label: `Filter role ${value}` })
            }}
          >
            <SelectTrigger size="sm" aria-label="Filter by role">
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All roles</SelectItem>
              {ROLES.map((role) => (
                <SelectItem key={role} value={role}>
                  {role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full sm:w-40">
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter(value as "All" | MemberStatus)
              setPage(1)
              playSound("select", undefined, { label: `Filter status ${value}` })
            }}
          >
            <SelectTrigger size="sm" aria-label="Filter by status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All statuses</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {(search || roleFilter !== "All" || statusFilter !== "All") && (
          <Button
            variant="ghost"
            size="sm"
            shape="rounded"
            onClick={(event) => {
              setSearch("")
              setRoleFilter("All")
              setStatusFilter("All")
              setPage(1)
              playSound("back", event, { label: "Reset team filters" })
            }}
          >
            Reset
          </Button>
        )}
      </Surface>

      {/* Member Directory Table */}
      {paginatedMembers.length === 0 ? (
        <DemoEmptyState
          icon={<Users className="size-5" aria-hidden="true" />}
          title="No matching team members"
          description="Try clearing your search or role filter, or simulate inviting a new collaborator."
          action={
            <Button
              variant="outline"
              size="sm"
              shape="rounded"
              onClick={(event) => {
                setSearch("")
                setRoleFilter("All")
                setStatusFilter("All")
                playSound("back", event, { label: "Reset team filters" })
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <Surface variant="default" padding="none" className="overflow-hidden">
          <Table className="border-0">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Open tasks</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-12 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedMembers.map((member) => {
                const isLastOwner = member.role === "Owner" && ownerCount <= 1
                const openTasks = taskCountByMember.get(member.id) ?? 0

                return (
                  <TableRow key={member.id}>
                    <TableCell className="min-w-[230px]">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9 shrink-0">
                          <AvatarFallback className="text-[12px] font-semibold">
                            {member.initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <span className="block truncate font-semibold text-foreground">
                            {member.name}
                          </span>
                          <span className="block truncate text-[14px] leading-5 text-muted-foreground">
                            {member.email}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={member.role}
                        disabled={isLastOwner}
                        onValueChange={(value) => {
                          updateMember(member.id, { role: value as MemberRole })
                          playSound("select", undefined, {
                            label: `Changed ${member.name} role to ${value}`,
                          })
                          pushToast({
                            title: `Updated role for ${member.name}`,
                            description: `Role changed to ${value}.`,
                            tone: "default",
                            soundId: "select",
                          })
                        }}
                      >
                        <SelectTrigger
                          size="sm"
                          aria-label={`Role for ${member.name}${isLastOwner ? " (sole workspace owner)" : ""}`}
                          className="w-[144px]"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ROLES.map((role) => (
                            <SelectItem key={role} value={role}>
                              {role}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <span className="block text-foreground">{member.department}</span>
                      <span className="text-[14px] text-muted-foreground">{member.location}</span>
                    </TableCell>
                    <TableCell>
                      <StatusPill status={member.status} />
                    </TableCell>
                    <TableCell>
                      <Badge variant="subtle" size="sm" mono>
                        {openTasks}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-code text-code tabular-nums text-muted-foreground">
                      {formatDemoDate(member.joinedAt, state.preferences.dateFormat)}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu
                        onOpenChange={(open) => {
                          if (open) {
                            skipMenuCloseCueRef.current = false
                            playSound("pop", undefined, { label: "Open member actions menu" })
                            return
                          }
                          if (skipMenuCloseCueRef.current) {
                            skipMenuCloseCueRef.current = false
                            return
                          }
                          playSound("close", undefined, { label: "Close member actions menu" })
                        }}
                      >
                        <DropdownMenuTrigger asChild>
                          <IconButton
                            size="sm"
                            variant="ghost"
                            aria-label={`Actions for ${member.name}`}
                          >
                            <MoreHorizontal className="size-4" aria-hidden="true" />
                          </IconButton>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onSelect={() => {
                              skipMenuCloseCueRef.current = true
                              openEditDialog(member)
                            }}
                          >
                            <Pencil className="size-4 text-muted-foreground" aria-hidden="true" />
                            Edit details
                          </DropdownMenuItem>
                          {member.status === "Invited" && (
                            <DropdownMenuItem
                              onSelect={() => {
                                skipMenuCloseCueRef.current = true
                                playSound("send", undefined, {
                                  label: `Resent simulated invite to ${member.name}`,
                                })
                                pushToast({
                                  title: `Simulated invite resent`,
                                  description: `No real email sent to ${member.email}.`,
                                  tone: "default",
                                  soundId: "send",
                                })
                              }}
                            >
                              <Send className="size-4 text-muted-foreground" aria-hidden="true" />
                              Resend simulated invite
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            disabled={isLastOwner}
                            onSelect={() => {
                              skipMenuCloseCueRef.current = true
                              playSound("warning", undefined, {
                                label: `Remove member warning for ${member.name}`,
                              })
                              setRemoveTarget(member)
                            }}
                          >
                            <Trash2 className="size-4 text-muted-foreground" aria-hidden="true" />
                            {isLastOwner ? "Cannot remove sole owner" : "Remove member"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          <DemoPagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filteredMembers.length}
            pageSize={PAGE_SIZE}
            itemLabel="members"
            onPageChange={(nextPage, event) => {
              const directionCue = nextPage < safePage ? "back" : "swipe"
              setPage(nextPage)
              playSound(directionCue, event, { label: `Team page ${nextPage}` })
            }}
          />
        </Surface>
      )}

      {/* Invite Member Simulation Modal */}
      <Dialog
        open={inviteOpen}
        onOpenChange={(next) => {
          if (!next) playSound("close", undefined, { label: "Close invite member dialog" })
          setInviteOpen(next)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite team member</DialogTitle>
            <DialogDescription>
              Demo simulation only · No real email is sent or external account created.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleInviteSubmit} noValidate>
            <DialogBody className="grid gap-4">
              <div className="grid gap-1.5">
                <label htmlFor="invite-name" className="font-semibold text-foreground">
                  Full name
                </label>
                <Input
                  ref={inviteNameRef}
                  id="invite-name"
                  value={inviteName}
                  placeholder="e.g., Elena Rossi"
                  aria-invalid={Boolean(inviteErrors.name)}
                  aria-describedby={inviteErrors.name ? "invite-name-error" : undefined}
                  onChange={(event) => {
                    setInviteName(event.currentTarget.value)
                    if (inviteErrors.name) setInviteErrors((p) => ({ ...p, name: undefined }))
                  }}
                />
                {inviteErrors.name && (
                  <p id="invite-name-error" role="alert" className="text-[14px] text-foreground">
                    {inviteErrors.name}
                  </p>
                )}
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="invite-email" className="font-semibold text-foreground">
                  Work email
                </label>
                <Input
                  ref={inviteEmailRef}
                  id="invite-email"
                  type="email"
                  value={inviteEmail}
                  placeholder="elena@kova.example"
                  aria-invalid={Boolean(inviteErrors.email)}
                  aria-describedby={inviteErrors.email ? "invite-email-error" : undefined}
                  onChange={(event) => {
                    setInviteEmail(event.currentTarget.value)
                    if (inviteErrors.email) setInviteErrors((p) => ({ ...p, email: undefined }))
                  }}
                />
                {inviteErrors.email && (
                  <p id="invite-email-error" role="alert" className="text-[14px] text-foreground">
                    {inviteErrors.email}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="grid gap-1.5">
                  <label htmlFor="invite-role" className="font-semibold text-foreground">
                    Role
                  </label>
                  <Select
                    value={inviteRole}
                    onValueChange={(value) => {
                      setInviteRole(value as MemberRole)
                      playSound("select", undefined, { label: `Invite role ${value}` })
                    }}
                  >
                    <SelectTrigger id="invite-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((role) => (
                        <SelectItem key={role} value={role}>
                          {role}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="invite-dept" className="font-semibold text-foreground">
                    Department
                  </label>
                  <Input
                    id="invite-dept"
                    value={inviteDept}
                    onChange={(event) => setInviteDept(event.currentTarget.value)}
                  />
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="invite-location" className="font-semibold text-foreground">
                    Location
                  </label>
                  <Input
                    id="invite-location"
                    value={inviteLocation}
                    onChange={(event) => setInviteLocation(event.currentTarget.value)}
                  />
                </div>
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="invite-bio" className="font-semibold text-foreground">
                  Focus note (optional)
                </label>
                <Textarea
                  id="invite-bio"
                  size="sm"
                  value={inviteBio}
                  placeholder="Optional role summary…"
                  onChange={(event) => setInviteBio(event.currentTarget.value)}
                />
              </div>
            </DialogBody>
            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                shape="rounded"
                onClick={() => {
                  playSound("close", undefined, { label: "Cancel invite" })
                  setInviteOpen(false)
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="default" size="sm" shape="rounded">
                Simulate invite
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Member Details Modal */}
      <Dialog
        open={Boolean(editTarget)}
        onOpenChange={(next) => {
          if (!next) {
            playSound("close", undefined, { label: "Close edit member dialog" })
            setEditTarget(null)
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit member details</DialogTitle>
            <DialogDescription>
              Update member profile and workspace access for this demo session.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} noValidate>
            <DialogBody className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label htmlFor="edit-member-name" className="font-semibold text-foreground">
                    Full name
                  </label>
                  <Input
                    ref={editNameRef}
                    id="edit-member-name"
                    value={editName}
                    aria-invalid={Boolean(editErrors.name)}
                    onChange={(event) => {
                      setEditName(event.currentTarget.value)
                      if (editErrors.name) setEditErrors((p) => ({ ...p, name: undefined }))
                    }}
                  />
                  {editErrors.name && (
                    <p role="alert" className="text-[14px] text-foreground">
                      {editErrors.name}
                    </p>
                  )}
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="edit-member-email" className="font-semibold text-foreground">
                    Email
                  </label>
                  <Input
                    ref={editEmailRef}
                    id="edit-member-email"
                    type="email"
                    value={editEmail}
                    aria-invalid={Boolean(editErrors.email)}
                    onChange={(event) => {
                      setEditEmail(event.currentTarget.value)
                      if (editErrors.email) setEditErrors((p) => ({ ...p, email: undefined }))
                    }}
                  />
                  {editErrors.email && (
                    <p role="alert" className="text-[14px] text-foreground">
                      {editErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label htmlFor="edit-member-role" className="font-semibold text-foreground">
                    Role
                  </label>
                  <Select
                    value={editRole}
                    disabled={editTarget?.role === "Owner" && ownerCount <= 1}
                    onValueChange={(value) => {
                      setEditRole(value as MemberRole)
                      playSound("select", undefined, { label: `Role ${value}` })
                    }}
                  >
                    <SelectTrigger id="edit-member-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((role) => (
                        <SelectItem key={role} value={role}>
                          {role}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="edit-member-status" className="font-semibold text-foreground">
                    Status
                  </label>
                  <Select
                    value={editStatus}
                    onValueChange={(value) => {
                      setEditStatus(value as MemberStatus)
                      playSound("select", undefined, { label: `Status ${value}` })
                    }}
                  >
                    <SelectTrigger id="edit-member-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label htmlFor="edit-member-dept" className="font-semibold text-foreground">
                    Department
                  </label>
                  <Input
                    id="edit-member-dept"
                    value={editDept}
                    onChange={(event) => setEditDept(event.currentTarget.value)}
                  />
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="edit-member-loc" className="font-semibold text-foreground">
                    Location
                  </label>
                  <Input
                    id="edit-member-loc"
                    value={editLocation}
                    onChange={(event) => setEditLocation(event.currentTarget.value)}
                  />
                </div>
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="edit-member-bio" className="font-semibold text-foreground">
                  Bio
                </label>
                <Textarea
                  id="edit-member-bio"
                  size="sm"
                  value={editBio}
                  onChange={(event) => setEditBio(event.currentTarget.value)}
                />
              </div>
            </DialogBody>
            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                shape="rounded"
                onClick={() => {
                  playSound("close", undefined, { label: "Cancel edit member" })
                  setEditTarget(null)
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="default" size="sm" shape="rounded">
                Save changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Remove Member Confirmation */}
      <ConfirmDialog
        open={Boolean(removeTarget)}
        onOpenChange={(next) => {
          if (!next) {
            playSound("close", undefined, { label: "Cancel remove member" })
            setRemoveTarget(null)
          }
        }}
        title={`Remove ${removeTarget?.name ?? "member"}?`}
        description="Assigned tasks and project ownership will transfer to the workspace owner in this local demo session."
        confirmLabel="Remove member"
        onConfirm={(event) => {
          if (!removeTarget) return
          const removedName = removeTarget.name
          removeMember(removeTarget.id)
          setRemoveTarget(null)
          playSound("success", event, { label: `Removed ${removedName}` })
          pushToast({
            title: `Removed ${removedName}`,
            tone: "warning",
            soundId: "success",
          })
        }}
      />
    </div>
  )
}
