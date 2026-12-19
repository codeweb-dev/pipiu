"use client"

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { usePipiuControls } from "@pipiu/react"
import {
  ArrowLeft,
  AudioLines,
  Avatar,
  AvatarFallback,
  Badge,
  Bell,
  Button,
  CheckCheck,
  Code2,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  FolderKanban,
  IconButton,
  Inbox,
  LayoutDashboard,
  ListTodo,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RotateCcw,
  Search,
  Settings,
  SliderField,
  Sparkles,
  Switch,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  Users,
  Volume2,
  VolumeX,
  X,
  cn,
} from "@pipiu/ui"
import type { DemoSectionId } from "../../lib/demo/types"
import { formatPercent } from "../../lib/spatial"
import { useWebAudioActions } from "../providers"
import { useDemo } from "./demo-context"
import { ConfirmDialog } from "./demo-helpers"
import { useDemoSound } from "./use-demo-sound"

const DemoCommandPalette = dynamic(
  () => import("./demo-command-palette").then((mod) => mod.DemoCommandPalette),
  { ssr: false },
)

const DemoImplementationPanel = dynamic(
  () => import("./demo-implementation-panel").then((mod) => mod.DemoImplementationPanel),
  { ssr: false },
)

const NAV_ITEMS: ReadonlyArray<{
  id: DemoSectionId
  label: string
  href: string
  icon: typeof LayoutDashboard
}> = [
  { id: "overview", label: "Overview", href: "/demo/", icon: LayoutDashboard },
  { id: "projects", label: "Projects", href: "/demo/projects/", icon: FolderKanban },
  { id: "tasks", label: "Tasks", href: "/demo/tasks/", icon: ListTodo },
  { id: "team", label: "Team", href: "/demo/team/", icon: Users },
  { id: "inbox", label: "Inbox", href: "/demo/inbox/", icon: Inbox },
  { id: "settings", label: "Settings", href: "/demo/settings/", icon: Settings },
]

function resolveSection(pathname: string): DemoSectionId {
  const clean = pathname.replace(/\/$/, "")
  if (clean.endsWith("/projects")) return "projects"
  if (clean.endsWith("/tasks")) return "tasks"
  if (clean.endsWith("/team")) return "team"
  if (clean.endsWith("/inbox")) return "inbox"
  if (clean.endsWith("/settings")) return "settings"
  return "overview"
}

function KovaMark() {
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} aria-hidden="true" className="shrink-0">
      <rect width="24" height="24" rx="7" fill="currentColor" />
      <path
        d="M7.5 6.75V17.25M7.5 12L15.75 6.75M11.25 9.75L16.5 17.25"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DemoShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { stop } = useWebAudioActions()
  const { muted, volume, spatial } = usePipiuControls()
  const {
    state,
    toasts,
    dismissToast,
    commandOpen,
    setCommandOpen,
    inspectorOpen,
    setInspectorOpen,
    selectedProjectId,
    setSelectedProjectId,
    markNotificationRead,
    markAllNotificationsRead,
    simulateNotification,
    updatePreferences,
    resetDemo,
    pushToast,
  } = useDemo()

  const { playSound, onSoftHover, toggleMute, setVolumeLevel, setSpatialEnabled } = useDemoSound({
    hoverEnabled: state.preferences.soundHoverCues,
    celebrationsEnabled: state.preferences.soundCelebrations,
  })

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [audioPopoverOpen, setAudioPopoverOpen] = useState(false)
  const [resetDialogOpen, setResetDialogOpen] = useState(false)

  const soundButtonRef = useRef<HTMLButtonElement>(null)
  const notificationsButtonRef = useRef<HTMLButtonElement>(null)
  const profileTriggerRef = useRef<HTMLButtonElement>(null)
  const spatialSwitchRef = useRef<HTMLButtonElement>(null)
  const hoverSwitchRef = useRef<HTMLButtonElement>(null)
  const skipProfileCloseCueRef = useRef(false)
  const activeSection = resolveSection(pathname)
  const soundOn = !muted && volume > 0

  const unreadNotifications = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications],
  )
  const unreadMessages = useMemo(
    () => state.messages.filter((m) => m.folder === "Inbox" && !m.read).length,
    [state.messages],
  )

  const selectedProject = useMemo(
    () =>
      activeSection === "projects" && selectedProjectId
        ? (state.projects.find((p) => p.id === selectedProjectId) ?? null)
        : null,
    [activeSection, selectedProjectId, state.projects],
  )

  const currentMemberInitials = useMemo(() => {
    const parts = state.preferences.profileName.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return "MS"
    if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
    return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase()
  }, [state.preferences.profileName])

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setCommandOpen(!commandOpen)
        playSound(!commandOpen ? "pop" : "close", undefined, {
          label: !commandOpen ? "Open command palette" : "Close command palette",
        })
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [commandOpen, playSound, setCommandOpen])

  const activeNavMeta = NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0]!

  function openResetConfirm(source?: React.MouseEvent<HTMLElement>) {
    playSound("warning", source, { label: "Confirm demo reset" })
    setResetDialogOpen(true)
  }

  function renderNavLinks(isMobile = false) {
    return (
      <nav aria-label="Workspace" className="grid gap-1 px-2.5 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isCurrent = item.id === activeSection
          const badgeCount = item.id === "inbox" ? unreadMessages : 0
          const collapsed = !isMobile && sidebarCollapsed

          const linkEl = (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent ? "page" : undefined}
              onPointerEnter={(event) => onSoftHover(event, `Hover ${item.label}`)}
              onClick={(event) => {
                if (item.id === "projects") setSelectedProjectId(null)
                if (!isCurrent) {
                  playSound("tap", event, { label: `Navigate to ${item.label}` })
                } else {
                  playSound("click", event, { label: `Current section ${item.label}` })
                }
                if (isMobile) setMobileNavOpen(false)
              }}
              className={cn(
                "flex min-h-10 items-center rounded-xl text-base leading-6 font-medium no-underline transition-[color,background-color,transform] duration-150 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
                collapsed ? "justify-center px-0" : "gap-2.5 px-3",
                isCurrent
                  ? "bg-foreground text-background"
                  : "text-secondary-text hover:bg-[#EFEFEF] hover:text-foreground",
              )}
            >
              <Icon className="size-[18px] shrink-0" aria-hidden="true" />
              {!collapsed && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
              {!collapsed && badgeCount > 0 && (
                <span
                  className={cn(
                    "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 font-code text-[12px] leading-5 tabular-nums",
                    isCurrent
                      ? "bg-background/20 text-background"
                      : "bg-black/[0.06] text-foreground",
                  )}
                >
                  {badgeCount}
                </span>
              )}
            </Link>
          )

          if (collapsed) {
            return (
              <Tooltip key={item.href}>
                <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                <TooltipContent side="right" sideOffset={8}>
                  {item.label}
                  {badgeCount > 0 ? ` (${badgeCount} unread)` : ""}
                </TooltipContent>
              </Tooltip>
            )
          }

          return linkEl
        })}
      </nav>
    )
  }

  return (
    <div
      className="demo-shell flex min-h-dvh w-full bg-[#FAFAFA] text-foreground"
      data-density={state.preferences.density}
    >
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Dashboard sidebar"
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-black/[0.07] bg-background transition-[width] duration-200 ease-[var(--motion-ease-out)] motion-reduce:transition-none lg:flex",
          sidebarCollapsed ? "w-[72px]" : "w-[248px]",
        )}
      >
        <div
          className={cn(
            "flex h-15 items-center border-b border-black/[0.06] px-3",
            sidebarCollapsed ? "justify-center" : "justify-between gap-2",
          )}
        >
          {!sidebarCollapsed && (
            <Link
              href="/demo/"
              onClick={(event) => playSound("tap", event, { label: "Workspace home" })}
              className="flex min-w-0 items-center gap-2.5 rounded-lg px-1.5 py-1 text-foreground no-underline"
            >
              <KovaMark />
              <span className="truncate font-semibold text-foreground">
                {state.preferences.workspaceName}
              </span>
            </Link>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                size="sm"
                variant="ghost"
                aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-expanded={!sidebarCollapsed}
                onPointerEnter={(event) => onSoftHover(event, "Hover sidebar toggle")}
                onClick={(event) => {
                  const next = !sidebarCollapsed
                  setSidebarCollapsed(next)
                  playSound(next ? "close" : "open", event, {
                    label: next ? "Collapse sidebar" : "Expand sidebar",
                  })
                }}
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="size-4" aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="size-4" aria-hidden="true" />
                )}
              </IconButton>
            </TooltipTrigger>
            <TooltipContent side="right">
              {sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            </TooltipContent>
          </Tooltip>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {renderNavLinks(false)}
        </div>

        <div className="grid gap-1.5 border-t border-black/[0.06] p-2.5">
          {sidebarCollapsed ? (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-md"
                    shape="rounded"
                    aria-label="View Pipiu implementation"
                    className="mx-auto"
                    onPointerEnter={(event) => onSoftHover(event, "Hover implementation button")}
                    onClick={(event) => {
                      playSound("pop", event, { label: "Open implementation panel" })
                      setInspectorOpen(true)
                    }}
                  >
                    <Code2 className="size-4" aria-hidden="true" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">View implementation</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    asChild
                    variant="ghost"
                    size="icon-md"
                    shape="rounded"
                    className="mx-auto"
                  >
                    <Link
                      href="/"
                      aria-label="Back to Pipiu"
                      onNavigate={stop}
                      onClick={(event) => playSound("back", event, { label: "Back to Pipiu" })}
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">Back to Pipiu</TooltipContent>
              </Tooltip>
            </>
          ) : (
            <>
              <button
                type="button"
                onPointerEnter={(event) => onSoftHover(event, "Hover implementation button")}
                onClick={(event) => {
                  playSound("pop", event, { label: "Open implementation panel" })
                  setInspectorOpen(true)
                }}
                className="flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-xl border border-black/[0.07] bg-[#FAFAFA] px-3 py-1.5 text-left text-[14px] leading-5 font-medium text-secondary-text transition-[border-color,background-color,color] duration-150 hover:border-black/[0.15] hover:bg-[#F3F3F3] hover:text-foreground"
              >
                <Code2 className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">View implementation</span>
              </button>
              <Link
                href="/"
                onNavigate={stop}
                onClick={(event) => playSound("back", event, { label: "Back to Pipiu" })}
                className="flex min-h-9 items-center gap-2.5 rounded-xl px-3 py-1.5 text-[14px] leading-5 font-medium text-muted-foreground no-underline transition-colors hover:bg-[#EFEFEF] hover:text-foreground"
              >
                <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Back to Pipiu</span>
              </Link>
            </>
          )}
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <Dialog
        open={mobileNavOpen}
        onOpenChange={(next) => {
          if (!next) playSound("close", undefined, { label: "Close navigation menu" })
          setMobileNavOpen(next)
        }}
      >
        <DialogContent side="left" closeLabel="Close navigation menu">
          <DialogHeader className="py-3.5">
            <div className="flex items-center gap-2.5">
              <KovaMark />
              <DialogTitle>{state.preferences.workspaceName}</DialogTitle>
            </div>
            <DialogDescription className="sr-only">Workspace navigation menu</DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto">{renderNavLinks(true)}</div>
          <div className="grid gap-2 border-t border-black/[0.06] p-3">
            <Button
              variant="outline"
              size="sm"
              shape="rounded"
              fullWidth
              onClick={(event) => {
                setMobileNavOpen(false)
                playSound("pop", event, { label: "Open implementation panel" })
                setInspectorOpen(true)
              }}
            >
              <Code2 className="size-4" aria-hidden="true" />
              View implementation
            </Button>
            <Button asChild variant="ghost" size="sm" shape="rounded" fullWidth>
              <Link
                href="/"
                onNavigate={stop}
                onClick={(event) => playSound("back", event, { label: "Back to Pipiu" })}
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to Pipiu
              </Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Right Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Demo Notice Bar */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-black/[0.06] bg-[#F5F5F5] px-4 py-1.5 text-[14px] leading-5 text-secondary-text sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <AudioLines className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Interactive demo · Changes are not saved.</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={(event) => openResetConfirm(event)}
              className="cursor-pointer text-[14px] leading-5 font-medium text-muted-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
            >
              Reset demo
            </button>
            <Link
              href="/"
              onNavigate={stop}
              onClick={(event) => playSound("back", event, { label: "Back to Pipiu" })}
              className="inline-flex items-center gap-1 text-[14px] leading-5 font-medium text-muted-foreground no-underline transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Back to Pipiu</span>
            </Link>
          </div>
        </div>

        {/* Sticky Dashboard Header */}
        <header className="sticky top-0 z-30 flex min-h-15 flex-wrap items-center justify-between gap-2 border-b border-black/[0.07] bg-background/95 px-4 py-2 backdrop-blur-xs sm:px-6">
          {/* Left: Mobile Menu + Breadcrumbs */}
          <div className="flex min-w-0 items-center gap-2">
            <IconButton
              size="sm"
              variant="outline"
              aria-label="Open workspace navigation"
              className="lg:hidden"
              onClick={(event) => {
                playSound("pop", event, { label: "Open navigation menu" })
                setMobileNavOpen(true)
              }}
            >
              <Menu className="size-4" aria-hidden="true" />
            </IconButton>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5">
              <ol className="flex min-w-0 items-center gap-1.5">
                <li className="hidden items-center gap-1.5 sm:flex">
                  <Link
                    href="/demo/"
                    onClick={(event) => {
                      setSelectedProjectId(null)
                      playSound("tap", event, { label: "Breadcrumb workspace" })
                    }}
                    className="truncate text-muted-foreground no-underline transition-colors hover:text-foreground"
                  >
                    {state.preferences.workspaceName}
                  </Link>
                  <span aria-hidden="true" className="text-black/25">
                    /
                  </span>
                </li>
                <li className="flex min-w-0 items-center gap-1.5">
                  {selectedProject ? (
                    <>
                      <button
                        type="button"
                        onClick={(event) => {
                          playSound("back", event, { label: "Breadcrumb back to projects" })
                          setSelectedProjectId(null)
                        }}
                        className="cursor-pointer truncate text-muted-foreground transition-colors hover:text-foreground"
                      >
                        Projects
                      </button>
                      <span aria-hidden="true" className="text-black/25">
                        /
                      </span>
                      <span aria-current="page" className="truncate font-semibold text-foreground">
                        {selectedProject.name}
                      </span>
                    </>
                  ) : (
                    <span aria-current="page" className="truncate font-semibold text-foreground">
                      {activeNavMeta.label}
                    </span>
                  )}
                </li>
              </ol>
            </nav>
          </div>

          {/* Right: Search, Sound/Volume, Notifications, Implementation, Reset, Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Global Search Trigger */}
            <button
              type="button"
              onPointerEnter={(event) => onSoftHover(event, "Hover search")}
              onClick={(event) => {
                playSound("pop", event, { label: "Open global search" })
                setCommandOpen(true)
              }}
              aria-label="Open global search"
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-black/[0.08] bg-[#FAFAFA] px-2.5 text-muted-foreground transition-[border-color,background-color,color] duration-150 hover:border-black/[0.16] hover:bg-background hover:text-foreground sm:min-w-[200px] sm:justify-between sm:px-3"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="size-4 shrink-0" aria-hidden="true" />
                <span className="hidden text-[15px] leading-5 sm:inline">Search…</span>
              </span>
              <kbd className="hidden rounded border border-black/[0.08] bg-background px-1.5 py-0.5 font-code text-[11px] leading-4 text-muted-foreground sm:inline-block">
                ⌘K
              </kbd>
            </button>

            {/* Sound & Volume Popover */}
            <Popover
              open={audioPopoverOpen}
              onOpenChange={(next) => {
                setAudioPopoverOpen(next)
                playSound(next ? "pop" : "close", soundButtonRef.current, {
                  label: next ? "Open sound controls" : "Close sound controls",
                })
              }}
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <PopoverTrigger asChild>
                    <Button
                      ref={soundButtonRef}
                      variant="outline"
                      size="sm"
                      shape="rounded"
                      onPointerEnter={(event) => onSoftHover(event, "Hover sound controls")}
                      aria-label={
                        soundOn
                          ? `Sound controls · On at ${formatPercent(volume)}`
                          : "Sound controls · Muted"
                      }
                      className="h-9 gap-1.5 px-2.5"
                    >
                      {soundOn ? (
                        <Volume2 className="size-4 text-foreground" aria-hidden="true" />
                      ) : (
                        <VolumeX className="size-4 text-muted-foreground" aria-hidden="true" />
                      )}
                      <span className="hidden font-code text-code tabular-nums sm:inline">
                        {soundOn ? formatPercent(volume) : "Muted"}
                      </span>
                    </Button>
                  </PopoverTrigger>
                </TooltipTrigger>
                <TooltipContent>Sound &amp; spatial audio controls</TooltipContent>
              </Tooltip>

              <PopoverContent align="end" className="grid w-80 gap-4 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-foreground">Pipiu sound</p>
                    <p className="text-[14px] leading-5 text-muted-foreground">
                      {soundOn ? "Procedural spatial cues active" : "All interaction sounds muted"}
                    </p>
                  </div>
                  <Switch
                    aria-label="Enable Pipiu sound"
                    checked={soundOn}
                    onCheckedChange={(checked) => toggleMute(checked, soundButtonRef.current)}
                  />
                </div>

                <SliderField
                  id="demo-header-volume"
                  label="Volume"
                  valueDisplay={formatPercent(soundOn ? volume : 0)}
                  min={0}
                  max={100}
                  step={5}
                  value={Math.round((soundOn ? volume : 0) * 100)}
                  onChange={(event) => {
                    const next = Number(event.currentTarget.value) / 100
                    setVolumeLevel(next)
                  }}
                  onPointerUp={(event) => {
                    if (Number(event.currentTarget.value) > 0) {
                      playSound("bubble", event, { label: "Volume preview cue" })
                    }
                  }}
                  rangeText="0 percent to 100 percent"
                />

                <div className="grid gap-3 border-t border-black/[0.06] pt-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[15px] leading-5 font-medium text-foreground">
                        Native spatial audio
                      </span>
                      <span className="block text-[13px] leading-5 text-muted-foreground">
                        Pan cues to control position
                      </span>
                    </div>
                    <Switch
                      ref={spatialSwitchRef}
                      aria-label="Toggle native spatial audio"
                      checked={spatial}
                      onCheckedChange={(next) => setSpatialEnabled(next, spatialSwitchRef.current)}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[15px] leading-5 font-medium text-foreground">
                        Soft hover cues
                      </span>
                      <span className="block text-[13px] leading-5 text-muted-foreground">
                        Subtle mouse-only tactile ticks
                      </span>
                    </div>
                    <Switch
                      ref={hoverSwitchRef}
                      aria-label="Toggle soft hover cues"
                      checked={state.preferences.soundHoverCues}
                      onCheckedChange={(next) => {
                        updatePreferences({ soundHoverCues: next })
                        playSound(next ? "toggle-on" : "toggle-off", hoverSwitchRef.current, {
                          label: next ? "Hover cues enabled" : "Hover cues disabled",
                        })
                      }}
                    />
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {/* Notifications Popover */}
            <Popover
              open={notificationsOpen}
              onOpenChange={(next) => {
                setNotificationsOpen(next)
                playSound(next ? "pop" : "close", notificationsButtonRef.current, {
                  label: next ? "Open notifications" : "Close notifications",
                })
              }}
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <PopoverTrigger asChild>
                    <Button
                      ref={notificationsButtonRef}
                      variant="outline"
                      size="icon-md"
                      shape="rounded"
                      onPointerEnter={(event) => onSoftHover(event, "Hover notifications")}
                      aria-label={
                        unreadNotifications > 0
                          ? `Notifications (${unreadNotifications} unread)`
                          : "Notifications"
                      }
                      className="relative"
                    >
                      <Bell className="size-4" aria-hidden="true" />
                      {unreadNotifications > 0 && (
                        <span
                          aria-hidden="true"
                          className="absolute top-1.5 right-1.5 size-2 rounded-full bg-foreground ring-2 ring-background"
                        />
                      )}
                    </Button>
                  </PopoverTrigger>
                </TooltipTrigger>
                <TooltipContent>Notifications</TooltipContent>
              </Tooltip>

              <PopoverContent align="end" className="w-[min(380px,calc(100vw-24px))] p-0">
                <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">Notifications</span>
                    {unreadNotifications > 0 && (
                      <Badge variant="default" size="sm">
                        {unreadNotifications}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={(event) => {
                        const item = simulateNotification()
                        playSound("notification", event, { label: "Simulated workspace alert" })
                        pushToast({
                          title: item.title,
                          description: item.description,
                          tone: "default",
                          soundId: "notification",
                        })
                      }}
                    >
                      Simulate
                    </Button>
                    {unreadNotifications > 0 && (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={(event) => {
                          markAllNotificationsRead()
                          playSound("sparkle", event, { label: "All notifications read" })
                        }}
                      >
                        <CheckCheck className="size-3.5" aria-hidden="true" />
                        Read all
                      </Button>
                    )}
                  </div>
                </div>
                <div className="max-h-80 divide-y divide-black/[0.06] overflow-y-auto overscroll-contain">
                  {state.notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-muted-foreground">
                      You are all caught up.
                    </div>
                  ) : (
                    state.notifications.slice(0, 8).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={(event) => {
                          markNotificationRead(item.id)
                          setNotificationsOpen(false)
                          playSound("tap", event, { label: `Open ${item.title}` })
                          router.push(item.href)
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FAFAFA]",
                          !item.read && "bg-[#FAFAFA]/80",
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
                          <span className="block truncate font-semibold text-foreground">
                            {item.title}
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-[14px] leading-5 text-muted-foreground">
                            {item.description}
                          </span>
                          <span className="mt-1 block font-code text-[12px] leading-4 text-muted-foreground">
                            {item.timeLabel}
                          </span>
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </PopoverContent>
            </Popover>

            {/* Discreet View Implementation Trigger */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  shape="rounded"
                  className="hidden h-9 gap-1.5 px-2.5 md:inline-flex"
                  onPointerEnter={(event) => onSoftHover(event, "Hover implementation button")}
                  onClick={(event) => {
                    playSound("pop", event, { label: "Open implementation panel" })
                    setInspectorOpen(true)
                  }}
                >
                  <Code2 className="size-4" aria-hidden="true" />
                  <span className="text-[15px]">Implementation</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Inspect Pipiu code &amp; sounds for this page</TooltipContent>
            </Tooltip>

            {/* Reset Demo Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon-md"
                  shape="rounded"
                  aria-label="Reset demo data"
                  onPointerEnter={(event) => onSoftHover(event, "Hover reset demo")}
                  onClick={(event) => openResetConfirm(event)}
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Reset demo to seed data</TooltipContent>
            </Tooltip>

            {/* Profile Dropdown */}
            <DropdownMenu
              onOpenChange={(open) => {
                if (open) {
                  skipProfileCloseCueRef.current = false
                  playSound("pop", profileTriggerRef.current, { label: "Open profile menu" })
                  return
                }
                if (skipProfileCloseCueRef.current) {
                  skipProfileCloseCueRef.current = false
                  return
                }
                playSound("close", profileTriggerRef.current, { label: "Close profile menu" })
              }}
            >
              <DropdownMenuTrigger asChild>
                <button
                  ref={profileTriggerRef}
                  type="button"
                  onPointerEnter={(event) => onSoftHover(event, "Hover account menu")}
                  aria-label={`Account menu for ${state.preferences.profileName}`}
                  className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-black/[0.08] bg-background py-1 pr-2.5 pl-1 transition-[border-color,background-color] duration-150 hover:border-black/[0.16] hover:bg-[#FAFAFA]"
                >
                  <Avatar className="size-7">
                    <AvatarFallback className="text-[12px] font-semibold">
                      {currentMemberInitials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-[112px] truncate text-[15px] leading-5 font-medium text-foreground xl:inline">
                    {state.preferences.profileName}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <div className="px-2.5 py-2">
                  <p className="truncate font-semibold text-foreground">
                    {state.preferences.profileName}
                  </p>
                  <p className="truncate text-[14px] leading-5 text-muted-foreground">
                    {state.preferences.profileEmail}
                  </p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => {
                    skipProfileCloseCueRef.current = true
                    playSound("tap", profileTriggerRef.current, { label: "Open profile settings" })
                    router.push("/demo/settings/")
                  }}
                >
                  <Settings className="size-4 text-muted-foreground" aria-hidden="true" />
                  Profile &amp; sound settings
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    skipProfileCloseCueRef.current = true
                    playSound("pop", profileTriggerRef.current, { label: "Open command palette" })
                    setCommandOpen(true)
                  }}
                >
                  <Search className="size-4 text-muted-foreground" aria-hidden="true" />
                  Command palette (⌘K)
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    skipProfileCloseCueRef.current = true
                    playSound("pop", profileTriggerRef.current, {
                      label: "Open implementation panel",
                    })
                    setInspectorOpen(true)
                  }}
                >
                  <Code2 className="size-4 text-muted-foreground" aria-hidden="true" />
                  View Pipiu implementation
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => {
                    skipProfileCloseCueRef.current = true
                    openResetConfirm()
                  }}
                >
                  <RotateCcw className="size-4 text-muted-foreground" aria-hidden="true" />
                  Reset demo data
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    skipProfileCloseCueRef.current = true
                    stop()
                    playSound("back", profileTriggerRef.current, { label: "Back to Pipiu" })
                    router.push("/")
                  }}
                >
                  <ArrowLeft className="size-4 text-muted-foreground" aria-hidden="true" />
                  Back to Pipiu
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Content Landmark */}
        <main id="main" tabIndex={-1} className="demo-main flex-1">
          <div
            className={cn(
              "mx-auto w-full max-w-[1320px]",
              state.preferences.density === "compact"
                ? "px-4 pt-5 pb-8 sm:px-6 sm:pt-6 sm:pb-10"
                : "px-4 pt-6 pb-10 sm:px-6 sm:pt-8 sm:pb-12",
            )}
          >
            {children}
          </div>
        </main>
      </div>

      {/* Persistent Polite Live Region & Toast Stack */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[min(360px,calc(100vw-32px))] flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.tone === "error" ? "alert" : "status"}
            className={cn(
              "demo-toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border bg-background px-4 py-3 shadow-[0_12px_32px_rgba(0,0,0,0.10),0_2px_6px_rgba(0,0,0,0.05)]",
              toast.tone === "error" || toast.tone === "achievement"
                ? "border-foreground/30"
                : "border-black/[0.1]",
            )}
          >
            {toast.tone === "achievement" && (
              <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
                <Sparkles className="size-3.5" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-foreground">{toast.title}</p>
                {toast.soundId && (
                  <span className="rounded bg-[#F3F3F3] px-1.5 py-0.5 font-code text-[11px] leading-4 text-muted-foreground">
                    {toast.soundId}
                  </span>
                )}
              </div>
              {toast.description && (
                <p className="mt-0.5 text-[14px] leading-5 text-muted-foreground">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={(event) => {
                playSound("close", event, { label: "Dismiss toast" })
                dismissToast(toast.id)
              }}
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-[#F3F3F3] hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      {/* Global Command Palette (Lazy Loaded) */}
      {commandOpen && (
        <DemoCommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          onRequestReset={openResetConfirm}
        />
      )}

      {/* Developer Implementation Panel (Lazy Loaded) */}
      {inspectorOpen && (
        <DemoImplementationPanel
          open={inspectorOpen}
          onOpenChange={setInspectorOpen}
          section={activeSection}
        />
      )}

      {/* Reset Demo Confirmation Dialog */}
      <ConfirmDialog
        open={resetDialogOpen}
        onOpenChange={(next) => {
          if (!next) playSound("close", undefined, { label: "Cancel demo reset" })
          setResetDialogOpen(next)
        }}
        title="Reset demo data?"
        description="This restores all 12 projects, 30 tasks, 8 team members, 15 messages, 10 notifications, and preferences back to the original seed dataset."
        confirmLabel="Reset demo"
        onConfirm={(event) => {
          setResetDialogOpen(false)
          resetDemo()
          playSound("success", event, { label: "Demo data restored" })
        }}
      />
    </div>
  )
}
