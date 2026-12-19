"use client"

import { useMemo, useRef, useState } from "react"
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Checkbox,
  Chip,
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
  FolderOpen,
  Grid2X2,
  Heart,
  IconButton,
  Input,
  List,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Surface,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
  Trash2,
  X,
  cn,
} from "@pipiu/ui"
import type { DemoProject, ProjectPriority, ProjectStatus } from "../../lib/demo/types"
import { useDemo } from "./demo-context"
import {
  ConfirmDialog,
  DemoEmptyState,
  DemoPagination,
  PriorityPill,
  StatusPill,
  formatDemoDate,
} from "./demo-helpers"
import { useDemoSound } from "./use-demo-sound"

type StatusFilter = "All" | ProjectStatus | "Favorites"
type SortMode = "updated" | "name" | "due" | "progress" | "priority"

const PRIORITY_WEIGHT: Record<ProjectPriority, number> = { High: 3, Medium: 2, Low: 1 }
const PAGE_SIZE = 6

export function ProjectsPage() {
  const {
    state,
    selectedProjectId,
    setSelectedProjectId,
    createProject,
    updateProject,
    toggleProjectFavorite,
    archiveProject,
    restoreProject,
    deleteProject,
    toggleProjectMilestone,
    addProjectNote,
    updateTask,
    pushToast,
  } = useDemo()

  const { playSound, onSoftHover } = useDemoSound({
    hoverEnabled: state.preferences.soundHoverCues,
    celebrationsEnabled: state.preferences.soundCelebrations,
  })

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All")
  const [priorityFilter, setPriorityFilter] = useState<"All" | ProjectPriority>("All")
  const [sortBy, setSortBy] = useState<SortMode>("updated")
  const [page, setPage] = useState(1)

  // Create / Edit dialog state
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [code, setCode] = useState("")
  const [category, setCategory] = useState("Product")
  const [status, setStatus] = useState<ProjectStatus>("Active")
  const [priority, setPriority] = useState<ProjectPriority>("Medium")
  const [leadId, setLeadId] = useState(state.members[0]?.id ?? "m-01")
  const [dueDate, setDueDate] = useState("2027-02-01")
  const [tagsText, setTagsText] = useState("")
  const [description, setDescription] = useState("")
  const [errors, setErrors] = useState<{ name?: string; code?: string; dueDate?: string }>({})
  const nameInputRef = useRef<HTMLInputElement>(null)
  const codeInputRef = useRef<HTMLInputElement>(null)
  const skipMenuCloseCueRef = useRef(false)

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState<DemoProject | null>(null)

  // Detail view note composer
  const [noteDraft, setNoteDraft] = useState("")
  const [noteError, setNoteError] = useState("")

  const memberMap = useMemo(
    () => new Map(state.members.map((member) => [member.id, member])),
    [state.members],
  )

  const progressMap = useMemo(() => {
    const map = new Map<string, { total: number; done: number; pct: number }>()
    for (const project of state.projects) {
      const linked = state.tasks.filter((t) => t.projectId === project.id)
      const done = linked.filter((t) => t.status === "Done").length
      const pct = linked.length > 0 ? Math.round((done / linked.length) * 100) : 0
      map.set(project.id, { total: linked.length, done, pct })
    }
    return map
  }, [state.projects, state.tasks])

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = state.projects.filter((project) => {
      if (statusFilter === "Favorites" && !project.favorite) return false
      if (statusFilter !== "All" && statusFilter !== "Favorites" && project.status !== statusFilter)
        return false
      if (priorityFilter !== "All" && project.priority !== priorityFilter) return false
      if (!q) return true
      return (
        project.name.toLowerCase().includes(q) ||
        project.code.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.tags.some((t) => t.toLowerCase().includes(q))
      )
    })

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name)
        case "due":
          return a.dueDate.localeCompare(b.dueDate)
        case "progress":
          return (progressMap.get(b.id)?.pct ?? 0) - (progressMap.get(a.id)?.pct ?? 0)
        case "priority":
          return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]
        case "updated":
        default:
          return b.updatedAt.localeCompare(a.updatedAt)
      }
    })
  }, [priorityFilter, progressMap, search, sortBy, state.projects, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginatedProjects = useMemo(
    () => filteredProjects.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredProjects, safePage],
  )

  const selectedProject = useMemo(
    () =>
      selectedProjectId ? (state.projects.find((p) => p.id === selectedProjectId) ?? null) : null,
    [selectedProjectId, state.projects],
  )

  function openCreateDialog(event?: React.MouseEvent<HTMLElement>) {
    setEditingId(null)
    setName("")
    setCode(`KVA-${String(state.projects.length + 1).padStart(2, "0")}`)
    setCategory("Product")
    setStatus("Active")
    setPriority("Medium")
    setLeadId(state.members[0]?.id ?? "m-01")
    setDueDate("2027-02-15")
    setTagsText("workspace, q1")
    setDescription("")
    setErrors({})
    playSound("pop", event, { label: "Open create project dialog" })
    setFormOpen(true)
  }

  function openEditDialog(project: DemoProject, event?: React.MouseEvent<HTMLElement>) {
    setEditingId(project.id)
    setName(project.name)
    setCode(project.code)
    setCategory(project.category)
    setStatus(project.status)
    setPriority(project.priority)
    setLeadId(project.leadId)
    setDueDate(project.dueDate)
    setTagsText(project.tags.join(", "))
    setDescription(project.description)
    setErrors({})
    playSound("pop", event, { label: `Edit ${project.code}` })
    setFormOpen(true)
  }

  function handleSaveProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: { name?: string; code?: string; dueDate?: string } = {}
    if (name.trim().length < 2) nextErrors.name = "Project name must be at least 2 characters."
    if (code.trim().length < 2) nextErrors.code = "Enter a short project code (e.g. KVA-13)."
    if (!dueDate) nextErrors.dueDate = "Choose a target due date."

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      playSound("warning", event.currentTarget, { label: "Project validation failed" })
      if (nextErrors.name) nameInputRef.current?.focus()
      else if (nextErrors.code) codeInputRef.current?.focus()
      return
    }

    const parsedTags = tagsText
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean)

    if (editingId) {
      updateProject(editingId, {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        category: category.trim() || "Product",
        status,
        priority,
        leadId,
        dueDate,
        tags: parsedTags,
        description: description.trim(),
      })
      playSound("success", event.currentTarget, { label: `Updated ${code.toUpperCase()}` })
      pushToast({
        title: "Project updated",
        description: `${name.trim()} changes applied in demo state.`,
        tone: "success",
        soundId: "success",
      })
    } else {
      const created = createProject({
        name,
        code,
        category,
        status,
        priority,
        leadId,
        dueDate,
        tags: parsedTags,
        description: description.trim() || "New workspace project created in live demo.",
      })
      playSound("success", event.currentTarget, { label: `Created ${created.code}` })
      pushToast({
        title: `Created ${created.name}`,
        description: `${created.code} is now live in Projects.`,
        tone: "success",
        soundId: "success",
      })
    }

    setFormOpen(false)
  }

  function handleRequestDelete(project: DemoProject, event?: React.MouseEvent<HTMLElement>) {
    playSound("warning", event, { label: `Delete warning for ${project.code}` })
    setDeleteTarget(project)
  }

  function handleConfirmDelete(event: React.MouseEvent<HTMLButtonElement>) {
    if (!deleteTarget) return
    const targetName = deleteTarget.name
    deleteProject(deleteTarget.id)
    setDeleteTarget(null)
    playSound("success", event, { label: `Deleted ${targetName}` })
    pushToast({
      title: "Project deleted",
      description: `${targetName} and its linked demo tasks were removed.`,
      tone: "warning",
      soundId: "success",
    })
  }

  function renderProjectFormDialog() {
    return (
      <Dialog
        open={formOpen}
        onOpenChange={(next) => {
          if (!next) playSound("close", undefined, { label: "Close project dialog" })
          setFormOpen(next)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit project" : "Create project"}</DialogTitle>
            <DialogDescription>
              {editingId
                ? "Update project metadata, priority, status, and schedule."
                : "Create a new workspace project in temporary demo memory."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveProject} noValidate>
            <DialogBody className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="grid gap-1.5 sm:col-span-2">
                  <label htmlFor="project-form-name" className="font-semibold text-foreground">
                    Project name
                  </label>
                  <Input
                    ref={nameInputRef}
                    id="project-form-name"
                    value={name}
                    placeholder="e.g., Spatial Audio Diagnostics"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "project-form-name-error" : undefined}
                    onChange={(event) => {
                      setName(event.currentTarget.value)
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
                    }}
                  />
                  {errors.name && (
                    <p
                      id="project-form-name-error"
                      role="alert"
                      className="text-[14px] text-foreground"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="project-form-code" className="font-semibold text-foreground">
                    Code
                  </label>
                  <Input
                    ref={codeInputRef}
                    id="project-form-code"
                    value={code}
                    placeholder="KVA-13"
                    aria-invalid={Boolean(errors.code)}
                    aria-describedby={errors.code ? "project-form-code-error" : undefined}
                    onChange={(event) => {
                      setCode(event.currentTarget.value)
                      if (errors.code) setErrors((prev) => ({ ...prev, code: undefined }))
                    }}
                  />
                  {errors.code && (
                    <p
                      id="project-form-code-error"
                      role="alert"
                      className="text-[14px] text-foreground"
                    >
                      {errors.code}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label htmlFor="project-form-status" className="font-semibold text-foreground">
                    Status
                  </label>
                  <Select
                    value={status}
                    onValueChange={(value) => {
                      setStatus(value as ProjectStatus)
                      playSound("select", undefined, { label: `Status ${value}` })
                    }}
                  >
                    <SelectTrigger id="project-form-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Planning">Planning</SelectItem>
                      <SelectItem value="Review">Review</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                      <SelectItem value="Archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-1.5">
                  <label htmlFor="project-form-priority" className="font-semibold text-foreground">
                    Priority
                  </label>
                  <Select
                    value={priority}
                    onValueChange={(value) => {
                      setPriority(value as ProjectPriority)
                      playSound("select", undefined, { label: `Priority ${value}` })
                    }}
                  >
                    <SelectTrigger id="project-form-priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="grid gap-1.5">
                  <label htmlFor="project-form-lead" className="font-semibold text-foreground">
                    Project lead
                  </label>
                  <Select
                    value={leadId}
                    onValueChange={(value) => {
                      setLeadId(value)
                      playSound("select", undefined, { label: "Updated project lead" })
                    }}
                  >
                    <SelectTrigger id="project-form-lead">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {state.members.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="project-form-category" className="font-semibold text-foreground">
                    Category
                  </label>
                  <Input
                    id="project-form-category"
                    value={category}
                    onChange={(event) => setCategory(event.currentTarget.value)}
                  />
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="project-form-due" className="font-semibold text-foreground">
                    Due date
                  </label>
                  <Input
                    id="project-form-due"
                    type="date"
                    value={dueDate}
                    aria-invalid={Boolean(errors.dueDate)}
                    onChange={(event) => {
                      setDueDate(event.currentTarget.value)
                      if (errors.dueDate) setErrors((prev) => ({ ...prev, dueDate: undefined }))
                    }}
                  />
                </div>
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="project-form-tags" className="font-semibold text-foreground">
                  Tags (comma-separated)
                </label>
                <Input
                  id="project-form-tags"
                  value={tagsText}
                  placeholder="tokens, design, accessibility"
                  onChange={(event) => setTagsText(event.currentTarget.value)}
                />
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="project-form-desc" className="font-semibold text-foreground">
                  Description
                </label>
                <Textarea
                  id="project-form-desc"
                  size="sm"
                  value={description}
                  placeholder="Outline project scope, milestones, and deliverables…"
                  onChange={(event) => setDescription(event.currentTarget.value)}
                />
              </div>
            </DialogBody>
            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                shape="rounded"
                onClick={() => {
                  playSound("close", undefined, { label: "Cancel project form" })
                  setFormOpen(false)
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="default" size="sm" shape="rounded">
                {editingId ? "Save changes" : "Create project"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    )
  }

  // Project Detail View
  if (selectedProject) {
    const projectTasks = state.tasks.filter((t) => t.projectId === selectedProject.id)
    const stats = progressMap.get(selectedProject.id) ?? { total: 0, done: 0, pct: 0 }
    const lead = memberMap.get(selectedProject.leadId)

    return (
      <div className="grid gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="outline"
            size="sm"
            shape="rounded"
            onClick={(event) => {
              playSound("back", event, { label: "Back to projects list" })
              setSelectedProjectId(null)
            }}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to projects
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              shape="rounded"
              aria-pressed={selectedProject.favorite}
              onClick={(event) => {
                const nextFav = toggleProjectFavorite(selectedProject.id)
                playSound(nextFav ? "heart" : "deselect", event, {
                  label: nextFav ? "Favorited project" : "Removed project favorite",
                })
              }}
            >
              <Heart
                className={cn(
                  "size-4",
                  selectedProject.favorite && "fill-foreground text-foreground",
                )}
                aria-hidden="true"
              />
              {selectedProject.favorite ? "Favorited" : "Favorite"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              shape="rounded"
              onClick={(event) => openEditDialog(selectedProject, event)}
            >
              <Pencil className="size-4" aria-hidden="true" />
              Edit
            </Button>
            {selectedProject.status === "Archived" ? (
              <Button
                variant="outline"
                size="sm"
                shape="rounded"
                onClick={(event) => {
                  restoreProject(selectedProject.id)
                  playSound("success", event, { label: `Restored ${selectedProject.code}` })
                  pushToast({
                    title: "Project restored",
                    description: `${selectedProject.name} is active again.`,
                    tone: "success",
                    soundId: "success",
                  })
                }}
              >
                <ArchiveRestore className="size-4" aria-hidden="true" />
                Restore
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                shape="rounded"
                onClick={(event) => {
                  archiveProject(selectedProject.id)
                  playSound("swipe", event, { label: `Archived ${selectedProject.code}` })
                  pushToast({
                    title: "Project archived",
                    description: `${selectedProject.name} moved to Archived.`,
                    tone: "default",
                    soundId: "swipe",
                  })
                }}
              >
                <Archive className="size-4" aria-hidden="true" />
                Archive
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              shape="rounded"
              onClick={(event) => handleRequestDelete(selectedProject, event)}
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Delete
            </Button>
          </div>
        </div>

        {/* Project Summary Header */}
        <Surface variant="default" padding="lg" className="grid gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" size="sm" mono>
                  {selectedProject.code}
                </Badge>
                <StatusPill status={selectedProject.status} />
                <PriorityPill priority={selectedProject.priority} />
                <Badge variant="subtle" size="sm">
                  {selectedProject.category}
                </Badge>
              </div>
              <h1 tabIndex={-1} className="mt-2 font-semibold text-foreground">
                {selectedProject.name}
              </h1>
              <p className="mt-1 max-w-3xl text-secondary-text">{selectedProject.description}</p>
            </div>

            <div className="w-full max-w-[200px]">
              <label
                htmlFor="detail-project-status"
                className="mb-1 block text-[14px] text-muted-foreground"
              >
                Update status
              </label>
              <Select
                value={selectedProject.status}
                onValueChange={(value) => {
                  updateProject(selectedProject.id, { status: value as ProjectStatus })
                  playSound(value === "Completed" ? "achievement" : "select", undefined, {
                    label: `Project status ${value}`,
                  })
                  if (value === "Completed") {
                    pushToast({
                      title: `${selectedProject.name} completed`,
                      description: "Marked complete with Pipiu achievement cue.",
                      tone: "achievement",
                      soundId: "achievement",
                    })
                  }
                }}
              >
                <SelectTrigger id="detail-project-status" size="sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Planning">Planning</SelectItem>
                  <SelectItem value="Review">Review</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Progress & Metadata Row */}
          <div className="grid gap-4 border-t border-black/[0.06] pt-4 sm:grid-cols-3">
            <div>
              <span className="block text-[14px] text-muted-foreground">Task progress</span>
              <div className="mt-1.5 flex items-center gap-2.5">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EFEFEF]">
                  <div
                    className="h-full rounded-full bg-foreground transition-[width] duration-200"
                    style={{ width: `${stats.pct}%` }}
                  />
                </div>
                <span className="font-code text-code font-semibold tabular-nums text-foreground">
                  {stats.pct}%
                </span>
              </div>
              <span className="mt-1 block text-[14px] text-muted-foreground">
                {stats.done} of {stats.total} tasks completed
              </span>
            </div>

            <div>
              <span className="block text-[14px] text-muted-foreground">
                Lead &amp; contributors
              </span>
              <div className="mt-1.5 flex items-center gap-2">
                <Avatar className="size-7">
                  <AvatarFallback className="text-[11px] font-semibold">
                    {lead?.initials ?? "MS"}
                  </AvatarFallback>
                </Avatar>
                <span className="font-medium text-foreground">{lead?.name ?? "Unassigned"}</span>
              </div>
              <span className="mt-1 block text-[14px] text-muted-foreground">
                {selectedProject.memberIds.length} assigned team members
              </span>
            </div>

            <div>
              <span className="block text-[14px] text-muted-foreground">Schedule</span>
              <span className="mt-1.5 block font-code text-code font-semibold tabular-nums text-foreground">
                Due {formatDemoDate(selectedProject.dueDate, state.preferences.dateFormat)}
              </span>
              <span className="mt-1 block text-[14px] text-muted-foreground">
                Updated {formatDemoDate(selectedProject.updatedAt, state.preferences.dateFormat)}
              </span>
            </div>
          </div>
        </Surface>

        {/* Linked Tasks & Milestones / Notes */}
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Project Tasks */}
          <Surface variant="default" padding="none" className="overflow-hidden lg:col-span-7">
            <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-5 py-3.5">
              <h2 className="font-semibold text-foreground">
                Project tasks ({projectTasks.length})
              </h2>
              <span className="text-[14px] text-muted-foreground">Check off to hear complete</span>
            </div>
            {projectTasks.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                No tasks are linked to this project yet.
              </div>
            ) : (
              <div className="divide-y divide-black/[0.06]">
                {projectTasks.map((task) => {
                  const isDone = task.status === "Done"
                  const assignee = memberMap.get(task.assigneeId)
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-[#FAFAFA]"
                    >
                      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                        <Checkbox
                          checked={isDone}
                          onCheckedChange={(checked) => {
                            const nextDone = Boolean(checked)
                            const outcome = updateTask(task.id, {
                              status: nextDone ? "Done" : "Todo",
                            })
                            if (nextDone && outcome.projectCompleted) {
                              playSound("achievement", undefined, {
                                label: `All tasks finished in ${selectedProject.code}`,
                              })
                              pushToast({
                                title: `All tasks done in ${selectedProject.name}`,
                                description: "Every linked task is complete.",
                                tone: "achievement",
                                soundId: "achievement",
                              })
                            } else {
                              playSound(nextDone ? "complete" : "deselect", undefined, {
                                label: nextDone ? `Completed ${task.key}` : `Reopened ${task.key}`,
                              })
                            }
                          }}
                        />
                        <span className="min-w-0 flex-1">
                          <span
                            className={cn(
                              "block truncate font-medium",
                              isDone ? "text-muted-foreground line-through" : "text-foreground",
                            )}
                          >
                            {task.title}
                          </span>
                          <span className="font-code text-[12px] text-muted-foreground">
                            {task.key} · {assignee?.name ?? "Unassigned"}
                          </span>
                        </span>
                      </label>
                      <PriorityPill priority={task.priority} />
                    </div>
                  )
                })}
              </div>
            )}
          </Surface>

          {/* Milestones & Notes */}
          <div className="grid content-start gap-4 lg:col-span-5">
            <Surface variant="default" padding="md" className="grid gap-3">
              <h2 className="font-semibold text-foreground">Milestones</h2>
              <div className="grid gap-2.5">
                {selectedProject.milestones.map((ms) => (
                  <label
                    key={ms.id}
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-black/[0.06] bg-[#FAFAFA] px-3.5 py-2.5"
                  >
                    <Checkbox
                      className="mt-1"
                      checked={ms.completed}
                      onCheckedChange={() => {
                        const nextDone = toggleProjectMilestone(selectedProject.id, ms.id)
                        playSound(nextDone ? "complete" : "deselect", undefined, {
                          label: nextDone
                            ? `Milestone completed: ${ms.title}`
                            : `Milestone unchecked`,
                        })
                      }}
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block font-medium",
                          ms.completed ? "text-muted-foreground line-through" : "text-foreground",
                        )}
                      >
                        {ms.title}
                      </span>
                      <span className="font-code text-[12px] text-muted-foreground">
                        Target {formatDemoDate(ms.dueDate, state.preferences.dateFormat)}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </Surface>

            <Surface variant="default" padding="md" className="grid gap-3">
              <h2 className="font-semibold text-foreground">Project notes</h2>
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  if (!noteDraft.trim()) {
                    setNoteError("Write a short note before posting.")
                    playSound("warning", event.currentTarget, { label: "Empty project note" })
                    return
                  }
                  addProjectNote(selectedProject.id, noteDraft)
                  setNoteDraft("")
                  setNoteError("")
                  playSound("message", event.currentTarget, { label: "Posted project note" })
                }}
                noValidate
                className="grid gap-2"
              >
                <label htmlFor="project-note-input" className="sr-only">
                  Add a project note
                </label>
                <Textarea
                  id="project-note-input"
                  size="sm"
                  value={noteDraft}
                  placeholder="Share a quick status note…"
                  invalid={Boolean(noteError)}
                  onChange={(event) => {
                    setNoteDraft(event.currentTarget.value)
                    if (noteError) setNoteError("")
                  }}
                />
                {noteError && (
                  <p role="alert" className="text-[14px] text-foreground">
                    {noteError}
                  </p>
                )}
                <div className="flex justify-end">
                  <Button type="submit" variant="default" size="sm" shape="rounded">
                    <MessageCircle className="size-4" aria-hidden="true" />
                    Post note
                  </Button>
                </div>
              </form>

              {selectedProject.notes.length > 0 && (
                <div className="grid gap-2 border-t border-black/[0.06] pt-3">
                  {selectedProject.notes.map((note) => {
                    const author = memberMap.get(note.authorId)
                    return (
                      <div
                        key={note.id}
                        className="rounded-xl border border-black/[0.06] bg-[#FAFAFA] px-3.5 py-2.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-[14px]">
                          <span className="font-semibold text-foreground">
                            {author?.name ?? "Team"}
                          </span>
                          <span className="font-code text-[12px] text-muted-foreground">
                            {note.createdAt}
                          </span>
                        </div>
                        <p className="mt-1 text-[15px] leading-6 text-secondary-text">
                          {note.body}
                        </p>
                      </div>
                    )
                  })}
                </div>
              )}
            </Surface>
          </div>
        </div>

        {renderProjectFormDialog()}
        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(next) => {
            if (!next) {
              playSound("close", undefined, { label: "Cancel delete project" })
              setDeleteTarget(null)
            }
          }}
          title={`Delete ${deleteTarget?.name ?? "project"}?`}
          description="This removes the project and any linked tasks from your current demo session. You can restore everything at any time with Reset demo."
          confirmLabel="Delete project"
          onConfirm={handleConfirmDelete}
        />
      </div>
    )
  }

  // Projects Index (List + Grid)
  return (
    <div className="grid gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 tabIndex={-1} className="font-semibold text-foreground">
            Projects
          </h1>
          <p className="mt-0.5 text-muted-foreground">
            {state.projects.length} projects across product, design, engineering, and operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl aria-label="Projects layout">
            <SegmentedControlItem
              active={viewMode === "grid"}
              aria-label="Grid view"
              onClick={(event) => {
                setViewMode("grid")
                playSound("tap", event, { label: "Projects grid view" })
              }}
            >
              <Grid2X2 className="size-4" aria-hidden="true" />
              Grid
            </SegmentedControlItem>
            <SegmentedControlItem
              active={viewMode === "list"}
              aria-label="List view"
              onClick={(event) => {
                setViewMode("list")
                playSound("tap", event, { label: "Projects list view" })
              }}
            >
              <List className="size-4" aria-hidden="true" />
              List
            </SegmentedControlItem>
          </SegmentedControl>

          <Button variant="default" size="sm" shape="rounded" onClick={openCreateDialog}>
            <Plus className="size-4" aria-hidden="true" />
            New project
          </Button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <Surface variant="default" padding="sm" className="grid gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              size="sm"
              surface="subtle"
              value={search}
              aria-label="Search projects"
              placeholder="Search projects by name, code, or tag…"
              className="pr-9 pl-9"
              onChange={(event) => {
                setSearch(event.currentTarget.value)
                setPage(1)
              }}
            />
            {search && (
              <button
                type="button"
                aria-label="Clear project search"
                onClick={(event) => {
                  setSearch("")
                  setPage(1)
                  playSound("deselect", event, { label: "Cleared project search" })
                }}
                className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-[#EAEAEA] hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="w-full sm:w-40">
            <Select
              value={priorityFilter}
              onValueChange={(value) => {
                setPriorityFilter(value as "All" | ProjectPriority)
                setPage(1)
                playSound("select", undefined, { label: `Priority filter ${value}` })
              }}
            >
              <SelectTrigger size="sm" aria-label="Filter by priority">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All priorities</SelectItem>
                <SelectItem value="High">High priority</SelectItem>
                <SelectItem value="Medium">Medium priority</SelectItem>
                <SelectItem value="Low">Low priority</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-full sm:w-48">
            <Select
              value={sortBy}
              onValueChange={(value) => {
                setSortBy(value as SortMode)
                playSound("select", undefined, { label: `Sorted projects by ${value}` })
              }}
            >
              <SelectTrigger size="sm" aria-label="Sort projects">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="updated">Recently updated</SelectItem>
                <SelectItem value="name">Name A–Z</SelectItem>
                <SelectItem value="due">Due date</SelectItem>
                <SelectItem value="progress">Highest progress</SelectItem>
                <SelectItem value="priority">Highest priority</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Project status filter"
        >
          {(
            ["All", "Active", "Planning", "Review", "Completed", "Archived", "Favorites"] as const
          ).map((tab) => (
            <Chip
              key={tab}
              size="sm"
              active={statusFilter === tab}
              onClick={(event) => {
                setStatusFilter(tab)
                setPage(1)
                playSound("tap", event, { label: `Filter projects: ${tab}` })
              }}
            >
              {tab}
            </Chip>
          ))}
        </div>
      </Surface>

      {/* Content */}
      {paginatedProjects.length === 0 ? (
        <DemoEmptyState
          icon={<FolderOpen className="size-5" aria-hidden="true" />}
          title="No matching projects"
          description="Try clearing your search or status filter, or create a fresh project for this workspace."
          action={
            <>
              <Button
                variant="outline"
                size="sm"
                shape="rounded"
                onClick={(event) => {
                  setSearch("")
                  setStatusFilter("All")
                  setPriorityFilter("All")
                  setPage(1)
                  playSound("back", event, { label: "Reset project filters" })
                }}
              >
                Reset filters
              </Button>
              <Button variant="default" size="sm" shape="rounded" onClick={openCreateDialog}>
                <Plus className="size-4" aria-hidden="true" />
                New project
              </Button>
            </>
          }
        />
      ) : viewMode === "grid" ? (
        <Surface variant="default" padding="none" className="overflow-hidden">
          <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
            {paginatedProjects.map((project) => {
              const stats = progressMap.get(project.id) ?? { total: 0, done: 0, pct: 0 }
              const lead = memberMap.get(project.leadId)
              return (
                <article
                  key={project.id}
                  onPointerEnter={(event) => onSoftHover(event, `Hover ${project.code}`)}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-black/[0.08] bg-[#FAFAFA]/60 p-4 transition-[border-color,background-color] duration-150 hover:border-black/[0.16] hover:bg-background"
                >
                  <div className="grid gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline" size="sm" mono>
                          {project.code}
                        </Badge>
                        <StatusPill status={project.status} />
                      </div>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          aria-label={
                            project.favorite
                              ? `Unfavorite ${project.name}`
                              : `Favorite ${project.name}`
                          }
                          aria-pressed={project.favorite}
                          onClick={(event) => {
                            const nextFav = toggleProjectFavorite(project.id)
                            playSound(nextFav ? "heart" : "deselect", event, {
                              label: nextFav
                                ? `Favorited ${project.code}`
                                : `Removed favorite ${project.code}`,
                            })
                          }}
                          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-[#EFEFEF] hover:text-foreground"
                        >
                          <Heart
                            className={cn(
                              "size-4",
                              project.favorite && "fill-foreground text-foreground",
                            )}
                            aria-hidden="true"
                          />
                        </button>
                        <DropdownMenu
                          onOpenChange={(open) => {
                            if (open) {
                              skipMenuCloseCueRef.current = false
                              playSound("pop", undefined, { label: "Project actions menu" })
                              return
                            }
                            if (skipMenuCloseCueRef.current) {
                              skipMenuCloseCueRef.current = false
                              return
                            }
                            playSound("close", undefined, { label: "Close project actions menu" })
                          }}
                        >
                          <DropdownMenuTrigger asChild>
                            <IconButton
                              size="sm"
                              variant="ghost"
                              aria-label={`Actions for ${project.name}`}
                            >
                              <MoreHorizontal className="size-4" aria-hidden="true" />
                            </IconButton>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onSelect={() => {
                                skipMenuCloseCueRef.current = true
                                playSound("open", undefined, { label: `Open ${project.code}` })
                                setSelectedProjectId(project.id)
                              }}
                            >
                              <FolderOpen
                                className="size-4 text-muted-foreground"
                                aria-hidden="true"
                              />
                              Open details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => {
                                skipMenuCloseCueRef.current = true
                                openEditDialog(project)
                              }}
                            >
                              <Pencil className="size-4 text-muted-foreground" aria-hidden="true" />
                              Edit project
                            </DropdownMenuItem>
                            {project.status === "Archived" ? (
                              <DropdownMenuItem
                                onSelect={() => {
                                  skipMenuCloseCueRef.current = true
                                  restoreProject(project.id)
                                  playSound("success", undefined, {
                                    label: `Restored ${project.code}`,
                                  })
                                  pushToast({
                                    title: "Project restored",
                                    description: `${project.name} moved back to Active.`,
                                    tone: "success",
                                    soundId: "success",
                                  })
                                }}
                              >
                                <ArchiveRestore
                                  className="size-4 text-muted-foreground"
                                  aria-hidden="true"
                                />
                                Restore project
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onSelect={() => {
                                  skipMenuCloseCueRef.current = true
                                  archiveProject(project.id)
                                  playSound("swipe", undefined, {
                                    label: `Archived ${project.code}`,
                                  })
                                  pushToast({
                                    title: "Project archived",
                                    description: `${project.name} moved to Archived.`,
                                    tone: "default",
                                    soundId: "swipe",
                                  })
                                }}
                              >
                                <Archive
                                  className="size-4 text-muted-foreground"
                                  aria-hidden="true"
                                />
                                Archive project
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onSelect={() => {
                                skipMenuCloseCueRef.current = true
                                handleRequestDelete(project)
                              }}
                            >
                              <Trash2 className="size-4 text-muted-foreground" aria-hidden="true" />
                              Delete project
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(event) => {
                        playSound("open", event, { label: `Open ${project.name}` })
                        setSelectedProjectId(project.id)
                      }}
                      className="cursor-pointer text-left"
                    >
                      <h2 className="font-semibold text-foreground hover:underline">
                        {project.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-[14px] leading-5 text-secondary-text">
                        {project.description}
                      </p>
                    </button>
                  </div>

                  <div className="grid gap-3 border-t border-black/[0.06] pt-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E8E8E8]">
                        <div
                          className="h-full rounded-full bg-foreground transition-[width] duration-200"
                          style={{ width: `${stats.pct}%` }}
                        />
                      </div>
                      <span className="font-code text-[12px] tabular-nums text-muted-foreground">
                        {stats.done}/{stats.total} tasks
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[14px]">
                      <div className="flex min-w-0 items-center gap-2">
                        <Avatar className="size-6">
                          <AvatarFallback className="text-[10px] font-semibold">
                            {lead?.initials ?? "MS"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate text-secondary-text">
                          {lead?.name ?? "Unassigned"}
                        </span>
                      </div>
                      <PriorityPill priority={project.priority} />
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
          <DemoPagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filteredProjects.length}
            pageSize={PAGE_SIZE}
            itemLabel="projects"
            onPageChange={(nextPage, event) => {
              const directionCue = nextPage < safePage ? "back" : "swipe"
              setPage(nextPage)
              playSound(directionCue, event, { label: `Projects page ${nextPage}` })
            }}
          />
        </Surface>
      ) : (
        <Surface variant="default" padding="none" className="overflow-hidden">
          <Table className="border-0">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Project</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Lead</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Due</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedProjects.map((project) => {
                const stats = progressMap.get(project.id) ?? { total: 0, done: 0, pct: 0 }
                const lead = memberMap.get(project.leadId)
                return (
                  <TableRow key={project.id}>
                    <TableCell>
                      <button
                        type="button"
                        onClick={(event) => {
                          playSound("open", event, { label: `Open ${project.name}` })
                          setSelectedProjectId(project.id)
                        }}
                        className="cursor-pointer text-left"
                      >
                        <span className="block font-semibold text-foreground hover:underline">
                          {project.name}
                        </span>
                        <span className="font-code text-[12px] text-muted-foreground">
                          {project.code} · {project.category}
                        </span>
                      </button>
                    </TableCell>
                    <TableCell>
                      <StatusPill status={project.status} />
                    </TableCell>
                    <TableCell>
                      <PriorityPill priority={project.priority} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-foreground">
                      {lead?.name ?? "Unassigned"}
                    </TableCell>
                    <TableCell className="font-code text-code tabular-nums">
                      {stats.pct}% ({stats.done}/{stats.total})
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-code text-code tabular-nums text-muted-foreground">
                      {formatDemoDate(project.dueDate, state.preferences.dateFormat)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <IconButton
                          size="sm"
                          variant="ghost"
                          aria-label={
                            project.favorite
                              ? `Unfavorite ${project.name}`
                              : `Favorite ${project.name}`
                          }
                          aria-pressed={project.favorite}
                          onClick={(event) => {
                            const nextFav = toggleProjectFavorite(project.id)
                            playSound(nextFav ? "heart" : "deselect", event, {
                              label: nextFav
                                ? `Favorited ${project.code}`
                                : `Removed favorite ${project.code}`,
                            })
                          }}
                        >
                          <Heart
                            className={cn(
                              "size-4",
                              project.favorite && "fill-foreground text-foreground",
                            )}
                            aria-hidden="true"
                          />
                        </IconButton>
                        <IconButton
                          size="sm"
                          variant="ghost"
                          aria-label={`Edit ${project.name}`}
                          onClick={(event) => openEditDialog(project, event)}
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                        </IconButton>
                        <IconButton
                          size="sm"
                          variant="ghost"
                          aria-label={`Delete ${project.name}`}
                          onClick={(event) => handleRequestDelete(project, event)}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </IconButton>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          <DemoPagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filteredProjects.length}
            pageSize={PAGE_SIZE}
            itemLabel="projects"
            onPageChange={(nextPage, event) => {
              const directionCue = nextPage < safePage ? "back" : "swipe"
              setPage(nextPage)
              playSound(directionCue, event, { label: `Projects page ${nextPage}` })
            }}
          />
        </Surface>
      )}

      {renderProjectFormDialog()}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(next) => {
          if (!next) {
            playSound("close", undefined, { label: "Cancel delete project" })
            setDeleteTarget(null)
          }
        }}
        title={`Delete ${deleteTarget?.name ?? "project"}?`}
        description="This removes the project and any linked tasks from your current demo session. Use Reset demo to restore all original data."
        confirmLabel="Delete project"
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
