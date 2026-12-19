"use client"

import { useMemo, useRef, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  Avatar,
  AvatarFallback,
  Badge,
  Bell,
  Button,
  Calendar,
  CheckCheck,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Heart,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Plus,
  RefreshCw,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sparkles,
  Surface,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
  cn,
} from "@pipiu/ui"
import type { DateRangePreset, ProjectPriority, TaskPriority } from "../../lib/demo/types"
import { useDemo } from "./demo-context"
import { StatusPill, formatDemoDate } from "./demo-helpers"
import { useDemoSound } from "./use-demo-sound"

const OverviewCharts = dynamic(
  () => import("./overview-charts").then((mod) => mod.OverviewCharts),
  {
    ssr: false,
    loading: () => (
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="h-[290px] animate-pulse rounded-2xl border border-black/[0.06] bg-background lg:col-span-7" />
        <div className="h-[290px] animate-pulse rounded-2xl border border-black/[0.06] bg-background lg:col-span-5" />
      </div>
    ),
  },
)

export function OverviewPage() {
  const router = useRouter()
  const {
    state,
    setSelectedProjectId,
    toggleProjectFavorite,
    createProject,
    createTask,
    markNotificationRead,
    markAllNotificationsRead,
    simulateNotification,
    toggleActivityKudos,
    pushToast,
  } = useDemo()

  const { playSound, onSoftHover } = useDemoSound({
    hoverEnabled: state.preferences.soundHoverCues,
    celebrationsEnabled: state.preferences.soundCelebrations,
  })

  const [range, setRange] = useState<DateRangePreset>("7d")
  const [datePickerOpen, setDatePickerOpen] = useState(false)
  const [startDate, setStartDate] = useState("2026-12-11")
  const [endDate, setEndDate] = useState("2026-12-18")
  const [refreshing, setRefreshing] = useState(false)

  // Quick-action modals
  const [newProjectOpen, setNewProjectOpen] = useState(false)
  const [projectName, setProjectName] = useState("")
  const [projectCode, setProjectCode] = useState("KVA-13")
  const [projectPriority, setProjectPriority] = useState<ProjectPriority>("Medium")
  const [projectDue, setProjectDue] = useState("2027-02-01")
  const [projectDesc, setProjectDesc] = useState("")
  const [projectError, setProjectError] = useState("")
  const projectNameRef = useRef<HTMLInputElement>(null)

  const [newTaskOpen, setNewTaskOpen] = useState(false)
  const [taskTitle, setTaskTitle] = useState("")
  const [taskProjectId, setTaskProjectId] = useState(state.projects[0]?.id ?? "p-01")
  const [taskPriority, setTaskPriority] = useState<TaskPriority>("Medium")
  const [taskAssigneeId, setTaskAssigneeId] = useState(state.members[0]?.id ?? "m-01")
  const [taskDue, setTaskDue] = useState("2026-12-28")
  const [taskError, setTaskError] = useState("")
  const taskTitleRef = useRef<HTMLInputElement>(null)

  // Derived metrics (never hardcoded)
  const metrics = useMemo(() => {
    const totalProjects = state.projects.length
    const activeProjects = state.projects.filter(
      (p) => p.status !== "Archived" && p.status !== "Completed",
    ).length
    const activeMembers = state.members.filter((m) => m.status === "Active").length
    const invitedMembers = state.members.filter((m) => m.status === "Invited").length
    const completedTasks = state.tasks.filter((t) => t.status === "Done").length
    const pendingTasks = state.tasks.filter((t) => t.status !== "Done").length
    const urgentPending = state.tasks.filter(
      (t) => t.status !== "Done" && (t.priority === "Urgent" || t.priority === "High"),
    ).length
    const completionPct =
      state.tasks.length > 0 ? Math.round((completedTasks / state.tasks.length) * 100) : 0

    return {
      totalProjects,
      activeProjects,
      activeMembers,
      invitedMembers,
      completedTasks,
      pendingTasks,
      urgentPending,
      completionPct,
    }
  }, [state.members, state.projects, state.tasks])

  const memberMap = useMemo(
    () => new Map(state.members.map((member) => [member.id, member])),
    [state.members],
  )

  const recentProjects = useMemo(() => {
    return state.projects
      .filter((p) => p.status !== "Archived")
      .slice(0, 5)
      .map((project) => {
        const linked = state.tasks.filter((t) => t.projectId === project.id)
        const done = linked.filter((t) => t.status === "Done").length
        const pct = linked.length > 0 ? Math.round((done / linked.length) * 100) : 0
        return { project, total: linked.length, done, pct }
      })
  }, [state.projects, state.tasks])

  const visibleActivities = useMemo(() => {
    if (range === "7d") return state.activities.filter((a) => a.range === "7d").slice(0, 6)
    if (range === "30d")
      return state.activities.filter((a) => a.range === "7d" || a.range === "30d").slice(0, 6)
    return state.activities.slice(0, 6)
  }, [range, state.activities])

  const unreadNotifications = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications],
  )

  function handleRefresh(event: React.MouseEvent<HTMLButtonElement>) {
    playSound("click", event, { label: "Refresh workspace overview" })
    setRefreshing(true)
    window.setTimeout(() => {
      setRefreshing(false)
      playSound("sparkle", undefined, { label: "Overview refreshed" })
      pushToast({
        title: "Overview metrics updated",
        description: `Showing live counts for ${range === "7d" ? "last 7 days" : range === "30d" ? "last 30 days" : "last 90 days"}.`,
        tone: "default",
        soundId: "sparkle",
      })
    }, 240)
  }

  function handleQuickCreateProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (projectName.trim().length < 2) {
      setProjectError("Enter a project name with at least 2 characters.")
      playSound("warning", event.currentTarget, { label: "Invalid project form" })
      projectNameRef.current?.focus()
      return
    }
    const created = createProject({
      name: projectName,
      code: projectCode || `KVA-${state.projects.length + 1}`,
      description: projectDesc || "Workspace initiative created during interactive demo session.",
      status: "Active",
      priority: projectPriority,
      leadId: state.members[0]?.id ?? "m-01",
      dueDate: projectDue,
      category: "Product",
      tags: ["workspace"],
    })
    setProjectError("")
    setProjectName("")
    setProjectDesc("")
    setProjectCode(`KVA-${state.projects.length + 2}`)
    setNewProjectOpen(false)
    playSound("success", event.currentTarget, { label: `Created ${created.code}` })
    pushToast({
      title: `Created ${created.name}`,
      description: `${created.code} added to workspace projects.`,
      tone: "success",
      soundId: "success",
    })
  }

  function handleQuickCreateTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (taskTitle.trim().length < 3) {
      setTaskError("Enter a task title with at least 3 characters.")
      playSound("warning", event.currentTarget, { label: "Invalid task form" })
      taskTitleRef.current?.focus()
      return
    }
    const created = createTask({
      title: taskTitle,
      description: "Created from Overview quick actions.",
      projectId: taskProjectId,
      status: "Todo",
      priority: taskPriority,
      assigneeId: taskAssigneeId,
      dueDate: taskDue,
      tags: ["demo"],
    })
    setTaskError("")
    setTaskTitle("")
    setNewTaskOpen(false)
    playSound("success", event.currentTarget, { label: `Created ${created.key}` })
    pushToast({
      title: `Created ${created.key}`,
      description: created.title,
      tone: "success",
      soundId: "success",
    })
  }

  const kpiCards = [
    {
      label: "Total projects",
      value: metrics.totalProjects,
      subtext: `${metrics.activeProjects} active in flight`,
      href: "/demo/projects/",
    },
    {
      label: "Active members",
      value: metrics.activeMembers,
      subtext: `${state.members.length} total · ${metrics.invitedMembers} invited`,
      href: "/demo/team/",
    },
    {
      label: "Completed tasks",
      value: metrics.completedTasks,
      subtext: `${metrics.completionPct}% workspace completion`,
      href: "/demo/tasks/",
    },
    {
      label: "Pending tasks",
      value: metrics.pendingTasks,
      subtext: `${metrics.urgentPending} high or urgent`,
      href: "/demo/tasks/",
    },
  ]

  return (
    <div className="grid gap-6">
      {/* Page Title & Range Controls */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 tabIndex={-1} className="font-semibold text-foreground">
            Overview
          </h1>
          <p className="mt-0.5 text-muted-foreground">
            Live workspace snapshot across projects, task velocity, and team activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl aria-label="Date range">
            {(
              [
                ["7d", "7 days"],
                ["30d", "30 days"],
                ["90d", "90 days"],
              ] as const
            ).map(([value, label]) => (
              <SegmentedControlItem
                key={value}
                active={range === value}
                onClick={(event) => {
                  setRange(value)
                  playSound("tap", event, { label: `Filter range ${label}` })
                }}
              >
                {label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>

          <Popover
            open={datePickerOpen}
            onOpenChange={(next) => {
              setDatePickerOpen(next)
              playSound(next ? "pop" : "close", undefined, {
                label: next ? "Open date range picker" : "Close date range picker",
              })
            }}
          >
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" shape="rounded" className="gap-1.5">
                <Calendar className="size-4 text-muted-foreground" aria-hidden="true" />
                <span className="font-code text-code tabular-nums">
                  {formatDemoDate(startDate, state.preferences.dateFormat)} –{" "}
                  {formatDemoDate(endDate, state.preferences.dateFormat)}
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="grid w-72 gap-3 p-4">
              <p className="font-semibold text-foreground">Custom window</p>
              <div className="grid gap-2">
                <label htmlFor="overview-start-date" className="text-[14px] text-secondary-text">
                  Start date
                </label>
                <Input
                  id="overview-start-date"
                  type="date"
                  size="sm"
                  value={startDate}
                  onChange={(event) => {
                    setStartDate(event.currentTarget.value)
                    playSound("select", event.currentTarget, { label: "Updated start date" })
                  }}
                />
              </div>
              <div className="grid gap-2">
                <label htmlFor="overview-end-date" className="text-[14px] text-secondary-text">
                  End date
                </label>
                <Input
                  id="overview-end-date"
                  type="date"
                  size="sm"
                  value={endDate}
                  onChange={(event) => {
                    setEndDate(event.currentTarget.value)
                    playSound("select", event.currentTarget, { label: "Updated end date" })
                  }}
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button
                  variant="outline"
                  size="xs"
                  shape="rounded"
                  onClick={(event) => {
                    setStartDate("2026-12-11")
                    setEndDate("2026-12-18")
                    playSound("back", event, { label: "Reset custom date range" })
                  }}
                >
                  Reset
                </Button>
                <Button
                  variant="default"
                  size="xs"
                  shape="rounded"
                  onClick={(event) => {
                    setDatePickerOpen(false)
                    playSound("success", event, { label: "Applied date range" })
                  }}
                >
                  Apply
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          <Button
            variant="outline"
            size="sm"
            shape="rounded"
            disabled={refreshing}
            onClick={handleRefresh}
          >
            <RefreshCw className={cn("size-4", refreshing && "animate-spin")} aria-hidden="true" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="default"
          size="sm"
          shape="rounded"
          onClick={(event) => {
            playSound("pop", event, { label: "Open quick create project" })
            setNewProjectOpen(true)
          }}
        >
          <Plus className="size-4" aria-hidden="true" />
          New project
        </Button>
        <Button
          variant="outline"
          size="sm"
          shape="rounded"
          onClick={(event) => {
            playSound("pop", event, { label: "Open quick create task" })
            setNewTaskOpen(true)
          }}
        >
          <Plus className="size-4" aria-hidden="true" />
          New task
        </Button>
        <Button
          variant="outline"
          size="sm"
          shape="rounded"
          onClick={(event) => {
            const alert = simulateNotification()
            playSound("notification", event, { label: "Simulate workspace notification" })
            pushToast({
              title: alert.title,
              description: alert.description,
              tone: "default",
              soundId: "notification",
            })
          }}
        >
          <Bell className="size-4" aria-hidden="true" />
          Simulate notification
        </Button>
        <Button asChild variant="subtle" size="sm" shape="rounded">
          <Link
            href="/demo/team/"
            onClick={(event) => playSound("tap", event, { label: "Quick jump to Team" })}
          >
            Manage team
          </Link>
        </Button>
        <Button asChild variant="subtle" size="sm" shape="rounded">
          <Link
            href="/demo/inbox/"
            onClick={(event) => playSound("tap", event, { label: "Quick jump to Inbox" })}
          >
            Open inbox
          </Link>
        </Button>
      </div>

      {/* KPI Summary Cards */}
      <section
        aria-label="Workspace summary metrics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpiCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            onPointerEnter={(event) => onSoftHover(event, `Hover ${card.label}`)}
            onClick={(event) => playSound("tap", event, { label: `Open ${card.label}` })}
            className={cn(
              "group flex flex-col justify-between gap-3 rounded-2xl border border-black/[0.07] bg-background p-5 no-underline transition-[border-color,background-color,transform] duration-150 hover:border-black/[0.16] active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100",
              refreshing && "opacity-60",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-secondary-text">{card.label}</span>
              <ArrowRight
                className="size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none"
                aria-hidden="true"
              />
            </div>
            <div>
              <span className="block text-[22px] leading-7 font-semibold tabular-nums text-foreground">
                {card.value}
              </span>
              <span className="mt-1 block text-[14px] leading-5 text-muted-foreground">
                {card.subtext}
              </span>
            </div>
          </Link>
        ))}
      </section>

      {/* Lazy-Loaded Interactive Activity Charts */}
      <OverviewCharts
        range={range}
        tasks={state.tasks}
        completedDelta={state.sessionCompletedDelta}
        createdDelta={state.sessionCreatedDelta}
        hoverEnabled={state.preferences.soundHoverCues}
        celebrationsEnabled={state.preferences.soundCelebrations}
      />

      {/* Bottom Split: Recent Projects + Notifications & Activity */}
      <div className="grid gap-4 xl:grid-cols-12">
        {/* Recent Projects Table */}
        <Surface variant="default" padding="none" className="overflow-hidden xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] px-5 py-4">
            <div>
              <h2 className="font-semibold text-foreground">Recent projects</h2>
              <p className="text-[14px] leading-5 text-muted-foreground">
                Progress updates automatically as linked tasks are completed
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" shape="rounded">
              <Link
                href="/demo/projects/"
                onClick={(event) => {
                  setSelectedProjectId(null)
                  playSound("tap", event, { label: "View all projects" })
                }}
              >
                All projects
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <Table className="border-0">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Project</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Due</TableHead>
                <TableHead className="w-10 text-right">
                  <span className="sr-only">Favorite</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentProjects.map(({ project, done, total, pct }) => {
                const lead = memberMap.get(project.leadId)
                return (
                  <TableRow key={project.id}>
                    <TableCell>
                      <button
                        type="button"
                        onClick={(event) => {
                          setSelectedProjectId(project.id)
                          playSound("open", event, { label: `Open ${project.name}` })
                          router.push("/demo/projects/")
                        }}
                        className="group flex cursor-pointer flex-col text-left"
                      >
                        <span className="font-semibold text-foreground group-hover:underline">
                          {project.name}
                        </span>
                        <span className="text-[14px] leading-5 text-muted-foreground">
                          <span className="font-code text-[12px]">{project.code}</span>
                          {lead ? ` · ${lead.name}` : ""}
                        </span>
                      </button>
                    </TableCell>
                    <TableCell>
                      <StatusPill status={project.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex min-w-[110px] items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EFEFEF]">
                          <div
                            className="h-full rounded-full bg-foreground transition-[width] duration-200"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-code text-[12px] tabular-nums text-muted-foreground">
                          {done}/{total}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-code text-code tabular-nums text-muted-foreground">
                      {formatDemoDate(project.dueDate, state.preferences.dateFormat)}
                    </TableCell>
                    <TableCell className="text-right">
                      <button
                        type="button"
                        aria-label={
                          project.favorite
                            ? `Remove ${project.name} from favorites`
                            : `Add ${project.name} to favorites`
                        }
                        aria-pressed={project.favorite}
                        onClick={(event) => {
                          const nextFav = toggleProjectFavorite(project.id)
                          playSound(nextFav ? "heart" : "deselect", event, {
                            label: nextFav
                              ? `Favorited ${project.code}`
                              : `Unfavorited ${project.code}`,
                          })
                        }}
                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-[#F3F3F3] hover:text-foreground"
                      >
                        <Heart
                          className={cn(
                            "size-4",
                            project.favorite && "fill-foreground text-foreground",
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Surface>

        {/* Right Column: Notifications + Activity Kudos */}
        <div className="grid gap-4 xl:col-span-5">
          {/* Recent Notifications */}
          <Surface variant="default" padding="none" className="overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-foreground">Recent notifications</h2>
                {unreadNotifications > 0 && (
                  <Badge variant="default" size="sm">
                    {unreadNotifications}
                  </Badge>
                )}
              </div>
              {unreadNotifications > 0 && (
                <Button
                  variant="ghost"
                  size="xs"
                  shape="rounded"
                  onClick={(event) => {
                    markAllNotificationsRead()
                    playSound("sparkle", event, { label: "Marked all notifications read" })
                  }}
                >
                  <CheckCheck className="size-3.5" aria-hidden="true" />
                  Mark all read
                </Button>
              )}
            </div>
            <div className="divide-y divide-black/[0.06]">
              {state.notifications.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(event) => {
                    markNotificationRead(item.id)
                    playSound("tap", event, { label: `Open ${item.title}` })
                    router.push(item.href)
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-start gap-3 px-5 py-3 text-left transition-colors hover:bg-[#FAFAFA]",
                    !item.read && "bg-[#FAFAFA]/70",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-2 size-2 shrink-0 rounded-full",
                      item.read ? "bg-black/15" : "bg-foreground",
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold text-foreground">{item.title}</span>
                      <span className="shrink-0 font-code text-[12px] text-muted-foreground">
                        {item.timeLabel}
                      </span>
                    </span>
                    <span className="mt-0.5 line-clamp-1 block text-[14px] leading-5 text-muted-foreground">
                      {item.description}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </Surface>

          {/* Team Activity with Bubble Kudos */}
          <Surface variant="default" padding="none" className="overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-5 py-3.5">
              <h2 className="font-semibold text-foreground">Workspace activity</h2>
              <span className="font-code text-code text-muted-foreground">
                {range.toUpperCase()}
              </span>
            </div>
            <div className="divide-y divide-black/[0.06]">
              {visibleActivities.map((act) => {
                const actor = memberMap.get(act.actorId)
                return (
                  <div key={act.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar className="size-7 shrink-0">
                        <AvatarFallback className="text-[11px] font-semibold">
                          {actor?.initials ?? "KV"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-[15px] leading-5 text-secondary-text">
                          <strong className="text-foreground">{actor?.name ?? "Team"}</strong>{" "}
                          {act.action} <span className="text-foreground">{act.target}</span>
                        </p>
                        <span className="font-code text-[12px] text-muted-foreground">
                          {act.timestamp}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-pressed={act.kudosGiven}
                      aria-label={
                        act.kudosGiven ? `Remove kudos (${act.kudos})` : `Give kudos (${act.kudos})`
                      }
                      onClick={(event) => {
                        const given = toggleActivityKudos(act.id)
                        playSound(given ? "bubble" : "deselect", event, {
                          label: given ? "Sent kudos reaction" : "Removed kudos reaction",
                        })
                      }}
                      className={cn(
                        "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 font-code text-[12px] tabular-nums transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.95]",
                        act.kudosGiven
                          ? "border-foreground bg-foreground text-background"
                          : "border-black/[0.08] bg-[#FAFAFA] text-muted-foreground hover:border-black/[0.16] hover:text-foreground",
                      )}
                    >
                      <Sparkles className="size-3" aria-hidden="true" />
                      <span>{act.kudos}</span>
                    </button>
                  </div>
                )
              })}
            </div>
          </Surface>
        </div>
      </div>

      {/* Quick Create Project Modal */}
      <Dialog
        open={newProjectOpen}
        onOpenChange={(next) => {
          if (!next) {
            setProjectError("")
            playSound("close", undefined, { label: "Close new project dialog" })
          }
          setNewProjectOpen(next)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create project</DialogTitle>
            <DialogDescription>Add a new initiative to the local demo workspace.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleQuickCreateProject} noValidate>
            <DialogBody className="grid gap-4">
              <div className="grid gap-1.5">
                <label htmlFor="quick-project-name" className="font-semibold text-foreground">
                  Project name
                </label>
                <Input
                  ref={projectNameRef}
                  id="quick-project-name"
                  value={projectName}
                  placeholder="e.g., Telemetry Export Pipeline"
                  aria-invalid={Boolean(projectError)}
                  aria-describedby={projectError ? "quick-project-error" : undefined}
                  onChange={(event) => {
                    setProjectName(event.currentTarget.value)
                    if (projectError) setProjectError("")
                  }}
                />
                {projectError && (
                  <p id="quick-project-error" role="alert" className="text-[14px] text-foreground">
                    {projectError}
                  </p>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="grid gap-1.5">
                  <label htmlFor="quick-project-code" className="font-semibold text-foreground">
                    Code
                  </label>
                  <Input
                    id="quick-project-code"
                    value={projectCode}
                    onChange={(event) => setProjectCode(event.currentTarget.value)}
                  />
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="quick-project-priority" className="font-semibold text-foreground">
                    Priority
                  </label>
                  <Select
                    value={projectPriority}
                    onValueChange={(value) => {
                      setProjectPriority(value as ProjectPriority)
                      playSound("select", undefined, { label: `Priority ${value}` })
                    }}
                  >
                    <SelectTrigger id="quick-project-priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="quick-project-due" className="font-semibold text-foreground">
                    Target date
                  </label>
                  <Input
                    id="quick-project-due"
                    type="date"
                    value={projectDue}
                    onChange={(event) => setProjectDue(event.currentTarget.value)}
                  />
                </div>
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="quick-project-desc" className="font-semibold text-foreground">
                  Summary
                </label>
                <Textarea
                  id="quick-project-desc"
                  size="sm"
                  value={projectDesc}
                  placeholder="Describe scope and expected outcomes…"
                  onChange={(event) => setProjectDesc(event.currentTarget.value)}
                />
              </div>
            </DialogBody>
            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                shape="rounded"
                onClick={() => {
                  playSound("close", undefined, { label: "Cancel create project" })
                  setNewProjectOpen(false)
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="default" size="sm" shape="rounded">
                Create project
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Quick Create Task Modal */}
      <Dialog
        open={newTaskOpen}
        onOpenChange={(next) => {
          if (!next) {
            setTaskError("")
            playSound("close", undefined, { label: "Close new task dialog" })
          }
          setNewTaskOpen(next)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create task</DialogTitle>
            <DialogDescription>
              Schedule a new task and assign it to a demo team member.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleQuickCreateTask} noValidate>
            <DialogBody className="grid gap-4">
              <div className="grid gap-1.5">
                <label htmlFor="quick-task-title" className="font-semibold text-foreground">
                  Task title
                </label>
                <Input
                  ref={taskTitleRef}
                  id="quick-task-title"
                  value={taskTitle}
                  placeholder="e.g., Audit mobile modal focus order"
                  aria-invalid={Boolean(taskError)}
                  aria-describedby={taskError ? "quick-task-error" : undefined}
                  onChange={(event) => {
                    setTaskTitle(event.currentTarget.value)
                    if (taskError) setTaskError("")
                  }}
                />
                {taskError && (
                  <p id="quick-task-error" role="alert" className="text-[14px] text-foreground">
                    {taskError}
                  </p>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label htmlFor="quick-task-project" className="font-semibold text-foreground">
                    Project
                  </label>
                  <Select
                    value={taskProjectId}
                    onValueChange={(value) => {
                      setTaskProjectId(value)
                      playSound("select", undefined, { label: "Selected task project" })
                    }}
                  >
                    <SelectTrigger id="quick-task-project">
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
                  <label htmlFor="quick-task-assignee" className="font-semibold text-foreground">
                    Assignee
                  </label>
                  <Select
                    value={taskAssigneeId}
                    onValueChange={(value) => {
                      setTaskAssigneeId(value)
                      playSound("select", undefined, { label: "Selected task assignee" })
                    }}
                  >
                    <SelectTrigger id="quick-task-assignee">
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
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label htmlFor="quick-task-priority" className="font-semibold text-foreground">
                    Priority
                  </label>
                  <Select
                    value={taskPriority}
                    onValueChange={(value) => {
                      setTaskPriority(value as TaskPriority)
                      playSound("select", undefined, { label: `Task priority ${value}` })
                    }}
                  >
                    <SelectTrigger id="quick-task-priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Urgent">Urgent</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="quick-task-due" className="font-semibold text-foreground">
                    Due date
                  </label>
                  <Input
                    id="quick-task-due"
                    type="date"
                    value={taskDue}
                    onChange={(event) => setTaskDue(event.currentTarget.value)}
                  />
                </div>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                shape="rounded"
                onClick={() => {
                  playSound("close", undefined, { label: "Cancel create task" })
                  setNewTaskOpen(false)
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="default" size="sm" shape="rounded">
                Create task
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
