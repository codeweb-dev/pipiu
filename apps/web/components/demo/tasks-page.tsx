"use client"

import { useMemo, useRef, useState } from "react"
import dynamic from "next/dynamic"
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Checkbox,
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
  List,
  ListTodo,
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
import type { DemoTask, TaskPriority, TaskStatus } from "../../lib/demo/types"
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

const TasksKanbanBoard = dynamic(
  () => import("./tasks-kanban").then((mod) => mod.TasksKanbanBoard),
  {
    ssr: false,
    loading: () => (
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-[360px] animate-pulse rounded-2xl border border-black/[0.06] bg-background"
          />
        ))}
      </div>
    ),
  },
)

const PAGE_SIZE = 8
const STATUSES: readonly TaskStatus[] = ["Todo", "In Progress", "In Review", "Done"]
const PRIORITIES: readonly TaskPriority[] = ["Urgent", "High", "Medium", "Low"]

export function TasksPage() {
  const {
    state,
    createTask,
    updateTask,
    deleteTask,
    bulkCompleteTasks,
    bulkDeleteTasks,
    addTaskComment,
    pushToast,
  } = useDemo()

  const { playSound, playAtCoordinates } = useDemoSound({
    hoverEnabled: state.preferences.soundHoverCues,
    celebrationsEnabled: state.preferences.soundCelebrations,
  })

  const [viewMode, setViewMode] = useState<"table" | "kanban">("table")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<"All" | TaskStatus>("All")
  const [priorityFilter, setPriorityFilter] = useState<"All" | TaskPriority>("All")
  const [assigneeFilter, setAssigneeFilter] = useState<string>("All")
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  // Create / Edit Task Dialog
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [projectId, setProjectId] = useState(state.projects[0]?.id ?? "p-01")
  const [status, setStatus] = useState<TaskStatus>("Todo")
  const [priority, setPriority] = useState<TaskPriority>("Medium")
  const [assigneeId, setAssigneeId] = useState(state.members[0]?.id ?? "m-01")
  const [dueDate, setDueDate] = useState("2026-12-28")
  const [tagsText, setTagsText] = useState("")
  const [errors, setErrors] = useState<{ title?: string; dueDate?: string }>({})
  const titleInputRef = useRef<HTMLInputElement>(null)
  const skipMenuCloseCueRef = useRef(false)

  // Task Detail & Comments Dialog
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null)
  const [commentDraft, setCommentDraft] = useState("")
  const [commentError, setCommentError] = useState("")

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<DemoTask | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)

  const memberMap = useMemo(() => new Map(state.members.map((m) => [m.id, m])), [state.members])
  const projectMap = useMemo(() => new Map(state.projects.map((p) => [p.id, p])), [state.projects])

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase()
    return state.tasks.filter((task) => {
      if (statusFilter !== "All" && task.status !== statusFilter) return false
      if (priorityFilter !== "All" && task.priority !== priorityFilter) return false
      if (assigneeFilter !== "All" && task.assigneeId !== assigneeFilter) return false
      if (!q) return true
      const project = projectMap.get(task.projectId)
      return (
        task.title.toLowerCase().includes(q) ||
        task.key.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q) ||
        (project?.name.toLowerCase().includes(q) ?? false) ||
        task.tags.some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [assigneeFilter, priorityFilter, projectMap, search, state.tasks, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginatedTasks = useMemo(
    () => filteredTasks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredTasks, safePage],
  )

  const detailTask = useMemo(
    () => (detailTaskId ? (state.tasks.find((t) => t.id === detailTaskId) ?? null) : null),
    [detailTaskId, state.tasks],
  )

  const activeFilters =
    Boolean(search.trim()) ||
    statusFilter !== "All" ||
    priorityFilter !== "All" ||
    assigneeFilter !== "All"

  function openCreateDialog(
    initialStatus: TaskStatus = "Todo",
    event?: React.MouseEvent<HTMLElement>,
  ) {
    setEditingId(null)
    setTitle("")
    setDescription("")
    setProjectId(state.projects[0]?.id ?? "p-01")
    setStatus(initialStatus)
    setPriority("Medium")
    setAssigneeId(state.members[0]?.id ?? "m-01")
    setDueDate("2026-12-28")
    setTagsText("workspace")
    setErrors({})
    playSound("pop", event, { label: "Open create task dialog" })
    setFormOpen(true)
  }

  function openEditDialog(task: DemoTask) {
    setEditingId(task.id)
    setTitle(task.title)
    setDescription(task.description)
    setProjectId(task.projectId)
    setStatus(task.status)
    setPriority(task.priority)
    setAssigneeId(task.assigneeId)
    setDueDate(task.dueDate)
    setTagsText(task.tags.join(", "))
    setErrors({})
    playSound("pop", undefined, { label: `Edit ${task.key}` })
    setFormOpen(true)
  }

  function handleSaveTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: { title?: string; dueDate?: string } = {}
    if (title.trim().length < 3) nextErrors.title = "Task title must be at least 3 characters."
    if (!dueDate) nextErrors.dueDate = "Select a due date."

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      playSound("warning", event.currentTarget, { label: "Task form validation error" })
      if (nextErrors.title) titleInputRef.current?.focus()
      return
    }

    const parsedTags = tagsText
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)

    if (editingId) {
      updateTask(editingId, {
        title: title.trim(),
        description: description.trim(),
        projectId,
        status,
        priority,
        assigneeId,
        dueDate,
        tags: parsedTags,
      })
      playSound("success", event.currentTarget, { label: "Task updated" })
      pushToast({
        title: "Task updated",
        description: `${title.trim()} saved in demo state.`,
        tone: "success",
        soundId: "success",
      })
    } else {
      const created = createTask({
        title,
        description: description.trim() || "Task created during live interactive demo.",
        projectId,
        status,
        priority,
        assigneeId,
        dueDate,
        tags: parsedTags,
      })
      playSound("success", event.currentTarget, { label: `Created ${created.key}` })
      pushToast({
        title: `Created ${created.key}`,
        description: created.title,
        tone: "success",
        soundId: "success",
      })
    }

    setFormOpen(false)
  }

  function celebrateOrComplete(
    task: DemoTask,
    nextStatus: TaskStatus,
    outcome: { projectCompleted?: boolean; milestoneReached?: boolean },
    coords?: { clientX: number; clientY: number },
  ) {
    if (nextStatus === "Done") {
      if (outcome.projectCompleted || outcome.milestoneReached) {
        if (coords) {
          playAtCoordinates(
            "achievement",
            coords.clientX,
            coords.clientY,
            outcome.projectCompleted
              ? `Completed all tasks in project`
              : "Completed 3 tasks milestone",
          )
        } else {
          playSound("achievement", undefined, {
            label: outcome.projectCompleted
              ? "Project tasks 100% complete"
              : "Completed 3 tasks in session",
          })
        }
        pushToast({
          title: outcome.projectCompleted
            ? "Project tasks 100% complete"
            : "Momentum milestone unlocked",
          description: outcome.projectCompleted
            ? `Every task linked to ${projectMap.get(task.projectId)?.name ?? "this project"} is now Done.`
            : "You completed 3 tasks in this live demo session.",
          tone: "achievement",
          soundId: "achievement",
        })
        return
      }
      if (coords) {
        playAtCoordinates("complete", coords.clientX, coords.clientY, `Completed ${task.key}`)
      } else {
        playSound("complete", undefined, { label: `Completed ${task.key}` })
      }
    } else if (coords) {
      playAtCoordinates(
        "swipe",
        coords.clientX,
        coords.clientY,
        `Moved ${task.key} to ${nextStatus}`,
      )
    } else {
      playSound("swipe", undefined, { label: `Moved ${task.key} to ${nextStatus}` })
    }
  }

  function handleMoveTask(
    task: DemoTask,
    nextStatus: TaskStatus,
    coords?: { clientX: number; clientY: number },
  ) {
    const outcome = updateTask(task.id, { status: nextStatus })
    celebrateOrComplete(task, nextStatus, outcome, coords)
  }

  function handleToggleComplete(task: DemoTask, checked: boolean) {
    const nextStatus: TaskStatus = checked ? "Done" : "Todo"
    const outcome = updateTask(task.id, { status: nextStatus })
    if (checked) {
      celebrateOrComplete(task, "Done", outcome)
    } else {
      playSound("deselect", undefined, { label: `Marked ${task.key} incomplete` })
    }
  }

  const allPageSelected =
    paginatedTasks.length > 0 && paginatedTasks.every((task) => selectedIds.includes(task.id))

  return (
    <div className="grid gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 tabIndex={-1} className="font-semibold text-foreground">
            Tasks
          </h1>
          <p className="mt-0.5 text-muted-foreground">
            {state.tasks.filter((t) => t.status === "Done").length} of {state.tasks.length} tasks
            completed · switch between table and drag-and-drop Kanban board.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl aria-label="Task view mode">
            <SegmentedControlItem
              active={viewMode === "table"}
              onClick={(event) => {
                setViewMode("table")
                playSound("tap", event, { label: "Tasks table view" })
              }}
            >
              <List className="size-4" aria-hidden="true" />
              Table
            </SegmentedControlItem>
            <SegmentedControlItem
              active={viewMode === "kanban"}
              onClick={(event) => {
                setViewMode("kanban")
                playSound("tap", event, { label: "Tasks Kanban board view" })
              }}
            >
              <ListTodo className="size-4" aria-hidden="true" />
              Kanban
            </SegmentedControlItem>
          </SegmentedControl>

          <Button
            variant="default"
            size="sm"
            shape="rounded"
            onClick={(event) => openCreateDialog("Todo", event)}
          >
            <Plus className="size-4" aria-hidden="true" />
            New task
          </Button>
        </div>
      </div>

      {/* Filters Toolbar */}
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
            aria-label="Search tasks"
            placeholder="Search tasks by title, key, or tag…"
            className="pr-9 pl-9"
            onChange={(event) => {
              setSearch(event.currentTarget.value)
              setPage(1)
            }}
          />
          {search && (
            <button
              type="button"
              aria-label="Clear task search"
              onClick={(event) => {
                setSearch("")
                setPage(1)
                playSound("deselect", event, { label: "Cleared task search" })
              }}
              className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-[#EAEAEA] hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="w-full sm:w-40">
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter(value as "All" | TaskStatus)
              setPage(1)
              playSound("select", undefined, { label: `Filter status ${value}` })
            }}
          >
            <SelectTrigger size="sm" aria-label="Filter by status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All statuses</SelectItem>
              {STATUSES.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full sm:w-40">
          <Select
            value={priorityFilter}
            onValueChange={(value) => {
              setPriorityFilter(value as "All" | TaskPriority)
              setPage(1)
              playSound("select", undefined, { label: `Filter priority ${value}` })
            }}
          >
            <SelectTrigger size="sm" aria-label="Filter by priority">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All priorities</SelectItem>
              {PRIORITIES.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full sm:w-44">
          <Select
            value={assigneeFilter}
            onValueChange={(value) => {
              setAssigneeFilter(value)
              setPage(1)
              playSound("select", undefined, { label: "Filtered tasks by assignee" })
            }}
          >
            <SelectTrigger size="sm" aria-label="Filter by assignee">
              <SelectValue placeholder="Assignee" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All assignees</SelectItem>
              {state.members.map((member) => (
                <SelectItem key={member.id} value={member.id}>
                  {member.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {activeFilters && (
          <Button
            variant="ghost"
            size="sm"
            shape="rounded"
            onClick={(event) => {
              setSearch("")
              setStatusFilter("All")
              setPriorityFilter("All")
              setAssigneeFilter("All")
              setPage(1)
              playSound("back", event, { label: "Reset task filters" })
            }}
          >
            Reset
          </Button>
        )}
      </Surface>

      {/* Bulk Selection Bar */}
      {selectedIds.length > 0 && viewMode === "table" && (
        <Surface
          variant="subtle"
          padding="xs"
          radius="xl"
          className="flex flex-wrap items-center justify-between gap-2"
        >
          <span className="font-semibold text-foreground tabular-nums">
            {selectedIds.length} {selectedIds.length === 1 ? "task" : "tasks"} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="default"
              size="xs"
              shape="rounded"
              onClick={(event) => {
                bulkCompleteTasks(selectedIds)
                setSelectedIds([])
                playSound("complete", event, { label: "Bulk completed tasks" })
                pushToast({
                  title: "Selected tasks marked complete",
                  tone: "success",
                  soundId: "complete",
                })
              }}
            >
              Mark complete
            </Button>
            <Button
              variant="outline"
              size="xs"
              shape="rounded"
              onClick={(event) => {
                playSound("warning", event, { label: "Confirm bulk delete tasks" })
                setBulkDeleteOpen(true)
              }}
            >
              Delete selected
            </Button>
            <Button
              variant="ghost"
              size="xs"
              shape="rounded"
              onClick={(event) => {
                setSelectedIds([])
                playSound("deselect", event, { label: "Cleared task selection" })
              }}
            >
              Clear
            </Button>
          </div>
        </Surface>
      )}

      {/* Main Content */}
      {filteredTasks.length === 0 ? (
        <DemoEmptyState
          icon={<ListTodo className="size-5" aria-hidden="true" />}
          title="No matching tasks"
          description="Adjust your filters or create a new task to populate this view."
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
                  setAssigneeFilter("All")
                  setPage(1)
                  playSound("back", event, { label: "Reset task filters" })
                }}
              >
                Reset filters
              </Button>
              <Button
                variant="default"
                size="sm"
                shape="rounded"
                onClick={(event) => openCreateDialog("Todo", event)}
              >
                <Plus className="size-4" aria-hidden="true" />
                New task
              </Button>
            </>
          }
        />
      ) : viewMode === "kanban" ? (
        <TasksKanbanBoard
          tasks={filteredTasks}
          memberMap={memberMap}
          projectMap={projectMap}
          dateFormat={state.preferences.dateFormat}
          onMoveTask={handleMoveTask}
          onToggleComplete={handleToggleComplete}
          onOpenTask={(task, event) => {
            playSound("pop", event, { label: `Open ${task.key}` })
            setDetailTaskId(task.id)
          }}
          onEditTask={openEditDialog}
          onDeleteTask={(task) => {
            playSound("warning", undefined, { label: `Delete warning ${task.key}` })
            setDeleteTarget(task)
          }}
          onQuickAdd={(col, event) => openCreateDialog(col, event)}
          onDragStartCue={(event) =>
            playAtCoordinates("click", event.clientX, event.clientY, "Picked up task card")
          }
          onMenuToggle={(open) =>
            playSound(open ? "pop" : "close", undefined, {
              label: open ? "Open task actions menu" : "Close task actions menu",
            })
          }
        />
      ) : (
        <Surface variant="default" padding="none" className="overflow-hidden">
          <Table className="border-0">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-10">
                  <Checkbox
                    aria-label="Select all tasks on this page"
                    checked={allPageSelected}
                    onCheckedChange={(checked) => {
                      const next = Boolean(checked)
                      if (next) {
                        setSelectedIds((prev) =>
                          Array.from(new Set([...prev, ...paginatedTasks.map((t) => t.id)])),
                        )
                      } else {
                        const pageSet = new Set(paginatedTasks.map((t) => t.id))
                        setSelectedIds((prev) => prev.filter((id) => !pageSet.has(id)))
                      }
                      playSound(next ? "select" : "deselect", undefined, {
                        label: next ? "Selected page tasks" : "Deselected page tasks",
                      })
                    }}
                  />
                </TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Done</span>
                </TableHead>
                <TableHead>Task</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead>Due</TableHead>
                <TableHead className="w-12 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedTasks.map((task) => {
                const project = projectMap.get(task.projectId)
                const isDone = task.status === "Done"
                const isSelected = selectedIds.includes(task.id)
                return (
                  <TableRow key={task.id} className={cn(isSelected && "bg-[#FAFAFA]")}>
                    <TableCell>
                      <Checkbox
                        aria-label={`Select ${task.key}`}
                        checked={isSelected}
                        onCheckedChange={(checked) => {
                          const next = Boolean(checked)
                          setSelectedIds((prev) =>
                            next ? [...prev, task.id] : prev.filter((id) => id !== task.id),
                          )
                          playSound(next ? "select" : "deselect", undefined, {
                            label: next ? `Selected ${task.key}` : `Deselected ${task.key}`,
                          })
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Checkbox
                        aria-label={`Mark ${task.title} complete`}
                        checked={isDone}
                        onCheckedChange={(checked) => handleToggleComplete(task, Boolean(checked))}
                      />
                    </TableCell>
                    <TableCell className="min-w-[240px]">
                      <button
                        type="button"
                        onClick={(event) => {
                          playSound("pop", event, { label: `Open ${task.key}` })
                          setDetailTaskId(task.id)
                        }}
                        className="cursor-pointer text-left"
                      >
                        <span
                          className={cn(
                            "block font-semibold hover:underline",
                            isDone ? "text-muted-foreground line-through" : "text-foreground",
                          )}
                        >
                          {task.title}
                        </span>
                        <span className="font-code text-[12px] text-muted-foreground">
                          {task.key}
                          {project ? ` · ${project.code}` : ""}
                        </span>
                      </button>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={task.status}
                        onValueChange={(value) => handleMoveTask(task, value as TaskStatus)}
                      >
                        <SelectTrigger
                          size="sm"
                          aria-label={`Status for ${task.key}`}
                          className="w-[140px]"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={task.priority}
                        onValueChange={(value) => {
                          updateTask(task.id, { priority: value as TaskPriority })
                          playSound("select", undefined, {
                            label: `${task.key} priority set to ${value}`,
                          })
                        }}
                      >
                        <SelectTrigger
                          size="sm"
                          aria-label={`Priority for ${task.key}`}
                          className="w-[116px]"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PRIORITIES.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={task.assigneeId}
                        onValueChange={(value) => {
                          updateTask(task.id, { assigneeId: value })
                          playSound("select", undefined, {
                            label: `Reassigned ${task.key}`,
                          })
                        }}
                      >
                        <SelectTrigger
                          size="sm"
                          aria-label={`Assignee for ${task.key}`}
                          className="w-[164px]"
                        >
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
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-code text-code tabular-nums text-muted-foreground">
                      {formatDemoDate(task.dueDate, state.preferences.dateFormat)}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu
                        onOpenChange={(open) => {
                          if (open) {
                            skipMenuCloseCueRef.current = false
                            playSound("pop", undefined, { label: "Open task actions menu" })
                            return
                          }
                          if (skipMenuCloseCueRef.current) {
                            skipMenuCloseCueRef.current = false
                            return
                          }
                          playSound("close", undefined, { label: "Close task actions menu" })
                        }}
                      >
                        <DropdownMenuTrigger asChild>
                          <IconButton
                            size="sm"
                            variant="ghost"
                            aria-label={`Actions for ${task.key}`}
                          >
                            <MoreHorizontal className="size-4" aria-hidden="true" />
                          </IconButton>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onSelect={() => {
                              skipMenuCloseCueRef.current = true
                              playSound("pop", undefined, { label: `Inspect ${task.key}` })
                              setDetailTaskId(task.id)
                            }}
                          >
                            <MessageCircle
                              className="size-4 text-muted-foreground"
                              aria-hidden="true"
                            />
                            Inspect &amp; comments
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => {
                              skipMenuCloseCueRef.current = true
                              openEditDialog(task)
                            }}
                          >
                            <Pencil className="size-4 text-muted-foreground" aria-hidden="true" />
                            Edit task
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onSelect={() => {
                              skipMenuCloseCueRef.current = true
                              playSound("warning", undefined, {
                                label: `Delete warning ${task.key}`,
                              })
                              setDeleteTarget(task)
                            }}
                          >
                            <Trash2 className="size-4 text-muted-foreground" aria-hidden="true" />
                            Delete task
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
            totalItems={filteredTasks.length}
            pageSize={PAGE_SIZE}
            itemLabel="tasks"
            onPageChange={(nextPage, event) => {
              const directionCue = nextPage < safePage ? "back" : "swipe"
              setPage(nextPage)
              playSound(directionCue, event, { label: `Tasks page ${nextPage}` })
            }}
          />
        </Surface>
      )}

      {/* Create / Edit Task Modal */}
      <Dialog
        open={formOpen}
        onOpenChange={(next) => {
          if (!next) playSound("close", undefined, { label: "Close task dialog" })
          setFormOpen(next)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit task" : "Create task"}</DialogTitle>
            <DialogDescription>
              {editingId
                ? "Update task assignment, priority, status, or due date."
                : "Add a new task to the Kova demo workspace."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveTask} noValidate>
            <DialogBody className="grid gap-4">
              <div className="grid gap-1.5">
                <label htmlFor="task-form-title" className="font-semibold text-foreground">
                  Title
                </label>
                <Input
                  ref={titleInputRef}
                  id="task-form-title"
                  value={title}
                  placeholder="e.g., Audit tooltip keyboard dismiss"
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={errors.title ? "task-form-title-error" : undefined}
                  onChange={(event) => {
                    setTitle(event.currentTarget.value)
                    if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }))
                  }}
                />
                {errors.title && (
                  <p
                    id="task-form-title-error"
                    role="alert"
                    className="text-[14px] text-foreground"
                  >
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label htmlFor="task-form-project" className="font-semibold text-foreground">
                    Project
                  </label>
                  <Select
                    value={projectId}
                    onValueChange={(value) => {
                      setProjectId(value)
                      playSound("select", undefined, { label: "Selected project" })
                    }}
                  >
                    <SelectTrigger id="task-form-project">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {state.projects.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.code} · {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-1.5">
                  <label htmlFor="task-form-assignee" className="font-semibold text-foreground">
                    Assignee
                  </label>
                  <Select
                    value={assigneeId}
                    onValueChange={(value) => {
                      setAssigneeId(value)
                      playSound("select", undefined, { label: "Selected assignee" })
                    }}
                  >
                    <SelectTrigger id="task-form-assignee">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {state.members.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="grid gap-1.5">
                  <label htmlFor="task-form-status" className="font-semibold text-foreground">
                    Status
                  </label>
                  <Select
                    value={status}
                    onValueChange={(value) => {
                      setStatus(value as TaskStatus)
                      playSound("select", undefined, { label: `Status ${value}` })
                    }}
                  >
                    <SelectTrigger id="task-form-status">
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

                <div className="grid gap-1.5">
                  <label htmlFor="task-form-priority" className="font-semibold text-foreground">
                    Priority
                  </label>
                  <Select
                    value={priority}
                    onValueChange={(value) => {
                      setPriority(value as TaskPriority)
                      playSound("select", undefined, { label: `Priority ${value}` })
                    }}
                  >
                    <SelectTrigger id="task-form-priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITIES.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-1.5">
                  <label htmlFor="task-form-due" className="font-semibold text-foreground">
                    Due date
                  </label>
                  <Input
                    id="task-form-due"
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
                <label htmlFor="task-form-tags" className="font-semibold text-foreground">
                  Tags
                </label>
                <Input
                  id="task-form-tags"
                  value={tagsText}
                  placeholder="qa, accessibility"
                  onChange={(event) => setTagsText(event.currentTarget.value)}
                />
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="task-form-desc" className="font-semibold text-foreground">
                  Description
                </label>
                <Textarea
                  id="task-form-desc"
                  size="sm"
                  value={description}
                  placeholder="Add context, acceptance criteria, or notes…"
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
                  playSound("close", undefined, { label: "Cancel task dialog" })
                  setFormOpen(false)
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="default" size="sm" shape="rounded">
                {editingId ? "Save changes" : "Create task"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Task Detail & Comments Drawer */}
      <Dialog
        open={Boolean(detailTask)}
        onOpenChange={(next) => {
          if (!next) {
            playSound("close", undefined, { label: "Close task detail" })
            setDetailTaskId(null)
            setCommentDraft("")
            setCommentError("")
          }
        }}
      >
        <DialogContent side="right" closeLabel="Close task details">
          {detailTask && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" size="sm" mono>
                    {detailTask.key}
                  </Badge>
                  <StatusPill status={detailTask.status} />
                  <PriorityPill priority={detailTask.priority} />
                </div>
                <DialogTitle className="pt-1">{detailTask.title}</DialogTitle>
                <DialogDescription>
                  {projectMap.get(detailTask.projectId)?.name ?? "Workspace project"} · Due{" "}
                  {formatDemoDate(detailTask.dueDate, state.preferences.dateFormat)}
                </DialogDescription>
              </DialogHeader>

              <DialogBody className="grid gap-5">
                <p className="text-secondary-text">{detailTask.description}</p>

                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-black/[0.06] bg-[#FAFAFA] px-3.5 py-3">
                  <Avatar className="size-8">
                    <AvatarFallback className="text-[11px] font-semibold">
                      {memberMap.get(detailTask.assigneeId)?.initials ?? "MS"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <span className="block text-[14px] text-muted-foreground">Assignee</span>
                    <span className="font-semibold text-foreground">
                      {memberMap.get(detailTask.assigneeId)?.name ?? "Unassigned"}
                    </span>
                  </div>
                </div>

                {/* Comments */}
                <div className="grid gap-3">
                  <h3 className="font-semibold text-foreground">
                    Comments ({detailTask.comments.length})
                  </h3>
                  {detailTask.comments.length === 0 ? (
                    <p className="text-[14px] text-muted-foreground">
                      No comments yet. Add a note below.
                    </p>
                  ) : (
                    <div className="grid gap-2">
                      {detailTask.comments.map((comment) => {
                        const author = memberMap.get(comment.authorId)
                        return (
                          <div
                            key={comment.id}
                            className="rounded-xl border border-black/[0.06] bg-[#FAFAFA] px-3.5 py-2.5"
                          >
                            <div className="flex items-center justify-between gap-2 text-[14px]">
                              <span className="font-semibold text-foreground">
                                {author?.name ?? "Team"}
                              </span>
                              <span className="font-code text-[12px] text-muted-foreground">
                                {comment.createdAt}
                              </span>
                            </div>
                            <p className="mt-1 text-[15px] leading-6 text-secondary-text">
                              {comment.body}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  <form
                    onSubmit={(event) => {
                      event.preventDefault()
                      if (!commentDraft.trim()) {
                        setCommentError("Enter a comment before posting.")
                        playSound("warning", event.currentTarget, { label: "Empty task comment" })
                        return
                      }
                      addTaskComment(detailTask.id, commentDraft)
                      setCommentDraft("")
                      setCommentError("")
                      playSound("message", event.currentTarget, {
                        label: `Posted comment on ${detailTask.key}`,
                      })
                    }}
                    noValidate
                    className="grid gap-2"
                  >
                    <label htmlFor="task-comment-input" className="sr-only">
                      Add a task comment
                    </label>
                    <Textarea
                      id="task-comment-input"
                      size="sm"
                      value={commentDraft}
                      placeholder="Write a comment…"
                      invalid={Boolean(commentError)}
                      onChange={(event) => {
                        setCommentDraft(event.currentTarget.value)
                        if (commentError) setCommentError("")
                      }}
                    />
                    {commentError && (
                      <p role="alert" className="text-[14px] text-foreground">
                        {commentError}
                      </p>
                    )}
                    <div className="flex justify-end">
                      <Button type="submit" variant="default" size="sm" shape="rounded">
                        Post comment
                      </Button>
                    </div>
                  </form>
                </div>
              </DialogBody>

              <DialogFooter className="justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  shape="rounded"
                  onClick={() => {
                    const target = detailTask
                    setDetailTaskId(null)
                    openEditDialog(target)
                  }}
                >
                  <Pencil className="size-4" aria-hidden="true" />
                  Edit task
                </Button>
                <Button
                  variant={detailTask.status === "Done" ? "outline" : "default"}
                  size="sm"
                  shape="rounded"
                  onClick={() => handleToggleComplete(detailTask, detailTask.status !== "Done")}
                >
                  {detailTask.status === "Done" ? "Reopen task" : "Mark complete"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Single Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(next) => {
          if (!next) {
            playSound("close", undefined, { label: "Cancel delete task" })
            setDeleteTarget(null)
          }
        }}
        title={`Delete ${deleteTarget?.key ?? "task"}?`}
        description="This removes the task from your current demo session. You can restore all seed tasks anytime with Reset demo."
        confirmLabel="Delete task"
        onConfirm={(event) => {
          if (!deleteTarget) return
          const key = deleteTarget.key
          deleteTask(deleteTarget.id)
          setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id))
          setDeleteTarget(null)
          playSound("success", event, { label: `Deleted ${key}` })
          pushToast({
            title: `Deleted ${key}`,
            tone: "warning",
            soundId: "success",
          })
        }}
      />

      {/* Bulk Delete Confirmation */}
      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={(next) => {
          if (!next) playSound("close", undefined, { label: "Cancel bulk delete" })
          setBulkDeleteOpen(next)
        }}
        title={`Delete ${selectedIds.length} selected tasks?`}
        description="Selected tasks will be removed from this demo session."
        confirmLabel="Delete tasks"
        onConfirm={(event) => {
          const count = selectedIds.length
          bulkDeleteTasks(selectedIds)
          setSelectedIds([])
          setBulkDeleteOpen(false)
          playSound("success", event, { label: `Deleted ${count} tasks` })
          pushToast({
            title: `Deleted ${count} tasks`,
            tone: "warning",
            soundId: "success",
          })
        }}
      />
    </div>
  )
}
