"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { usePipiuControls } from "@pipiu/react"
import {
  Code2,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CornerDownLeft,
  Folder,
  Inbox,
  LayoutDashboard,
  ListTodo,
  Mail,
  RotateCcw,
  Settings,
  Users,
  Volume2,
  VolumeX,
} from "@pipiu/ui"
import { useDemo } from "./demo-context"
import { useDemoSound } from "./use-demo-sound"

type PaletteEntry = {
  key: string
  group: "Pages" | "Projects" | "Tasks" | "Team" | "Inbox" | "Actions"
  title: string
  subtitle?: string
  run: (event?: React.MouseEvent<HTMLElement>) => void
}

export function DemoCommandPalette({
  open,
  onOpenChange,
  onRequestReset,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onRequestReset: (source?: React.MouseEvent<HTMLElement>) => void
}) {
  const router = useRouter()
  const { state, setSelectedProjectId, setSelectedMessageId, setInspectorOpen } = useDemo()
  const { muted, volume } = usePipiuControls()
  const { playSound, toggleMute } = useDemoSound({
    hoverEnabled: state.preferences.soundHoverCues,
    celebrationsEnabled: state.preferences.soundCelebrations,
  })

  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const soundOn = !muted && volume > 0

  const entries = useMemo<PaletteEntry[]>(() => {
    const pages: PaletteEntry[] = [
      {
        key: "page:overview",
        group: "Pages",
        title: "Overview",
        subtitle: "Workspace summary, charts, and activity",
        run: (e) => {
          playSound("tap", e, { label: "Navigate to Overview" })
          router.push("/demo/")
        },
      },
      {
        key: "page:projects",
        group: "Pages",
        title: "Projects",
        subtitle: `${state.projects.length} projects in workspace`,
        run: (e) => {
          playSound("tap", e, { label: "Navigate to Projects" })
          setSelectedProjectId(null)
          router.push("/demo/projects/")
        },
      },
      {
        key: "page:tasks",
        group: "Pages",
        title: "Tasks",
        subtitle: `${state.tasks.length} tasks across table and Kanban board`,
        run: (e) => {
          playSound("tap", e, { label: "Navigate to Tasks" })
          router.push("/demo/tasks/")
        },
      },
      {
        key: "page:team",
        group: "Pages",
        title: "Team",
        subtitle: `${state.members.length} workspace members`,
        run: (e) => {
          playSound("tap", e, { label: "Navigate to Team" })
          router.push("/demo/team/")
        },
      },
      {
        key: "page:inbox",
        group: "Pages",
        title: "Inbox",
        subtitle: `${state.messages.filter((m) => m.folder === "Inbox" && !m.read).length} unread messages`,
        run: (e) => {
          playSound("tap", e, { label: "Navigate to Inbox" })
          router.push("/demo/inbox/")
        },
      },
      {
        key: "page:settings",
        group: "Pages",
        title: "Settings",
        subtitle: "Profile, notifications, sound, and spatial audio",
        run: (e) => {
          playSound("tap", e, { label: "Navigate to Settings" })
          router.push("/demo/settings/")
        },
      },
    ]

    const actions: PaletteEntry[] = [
      {
        key: "action:sound",
        group: "Actions",
        title: soundOn ? "Mute Pipiu sounds" : "Unmute Pipiu sounds",
        subtitle: "Toggle global audio feedback",
        run: (e) => toggleMute(!soundOn, e),
      },
      {
        key: "action:implementation",
        group: "Actions",
        title: "View Pipiu implementation",
        subtitle: "Inspect active sounds, code snippets, and spatial audio",
        run: (e) => {
          playSound("open", e, { label: "Open implementation drawer" })
          setInspectorOpen(true)
        },
      },
      {
        key: "action:reset",
        group: "Actions",
        title: "Reset demo data",
        subtitle: "Restore all original seed projects, tasks, team, and messages",
        run: (e) => onRequestReset(e),
      },
    ]

    const q = query.trim().toLowerCase()
    if (!q) return [...pages, ...actions]

    const projectHits: PaletteEntry[] = state.projects
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      )
      .slice(0, 5)
      .map((p) => ({
        key: `project:${p.id}`,
        group: "Projects",
        title: `${p.code} · ${p.name}`,
        subtitle: `${p.status} · ${p.priority} priority`,
        run: (e) => {
          playSound("open", e, { label: `Open ${p.code}` })
          setSelectedProjectId(p.id)
          router.push("/demo/projects/")
        },
      }))

    const taskHits: PaletteEntry[] = state.tasks
      .filter(
        (t) =>
          t.key.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          t.status.toLowerCase().includes(q),
      )
      .slice(0, 5)
      .map((t) => ({
        key: `task:${t.id}`,
        group: "Tasks",
        title: `${t.key} · ${t.title}`,
        subtitle: `${t.status} · ${t.priority}`,
        run: (e) => {
          playSound("open", e, { label: `Jump to ${t.key}` })
          router.push("/demo/tasks/")
        },
      }))

    const memberHits: PaletteEntry[] = state.members
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.role.toLowerCase().includes(q) ||
          m.department.toLowerCase().includes(q),
      )
      .slice(0, 4)
      .map((m) => ({
        key: `member:${m.id}`,
        group: "Team",
        title: m.name,
        subtitle: `${m.role} · ${m.department}`,
        run: (e) => {
          playSound("tap", e, { label: `View ${m.name}` })
          router.push("/demo/team/")
        },
      }))

    const messageHits: PaletteEntry[] = state.messages
      .filter(
        (m) =>
          m.subject.toLowerCase().includes(q) ||
          m.senderName.toLowerCase().includes(q) ||
          m.preview.toLowerCase().includes(q),
      )
      .slice(0, 4)
      .map((m) => ({
        key: `message:${m.id}`,
        group: "Inbox",
        title: m.subject,
        subtitle: `${m.senderName} · ${m.folder}`,
        run: (e) => {
          playSound("message", e, { label: "Open conversation" })
          setSelectedMessageId(m.id)
          router.push("/demo/inbox/")
        },
      }))

    const matchedPages = pages.filter(
      (p) => p.title.toLowerCase().includes(q) || (p.subtitle?.toLowerCase().includes(q) ?? false),
    )
    const matchedActions = actions.filter(
      (a) => a.title.toLowerCase().includes(q) || (a.subtitle?.toLowerCase().includes(q) ?? false),
    )

    return [
      ...matchedPages,
      ...projectHits,
      ...taskHits,
      ...memberHits,
      ...messageHits,
      ...matchedActions,
    ]
  }, [
    onRequestReset,
    playSound,
    query,
    router,
    setInspectorOpen,
    setSelectedMessageId,
    setSelectedProjectId,
    soundOn,
    state.members,
    state.messages,
    state.projects,
    state.tasks,
    toggleMute,
  ])

  const grouped = useMemo(() => {
    const order: PaletteEntry["group"][] = [
      "Pages",
      "Projects",
      "Tasks",
      "Team",
      "Inbox",
      "Actions",
    ]
    return order
      .map((heading) => ({
        heading,
        items: entries.filter((entry) => entry.group === heading),
      }))
      .filter((group) => group.items.length > 0)
  }, [entries])

  const clampedIndex = entries.length > 0 ? Math.min(selectedIndex, entries.length - 1) : 0

  useEffect(() => {
    if (!open) return
    const raf = window.requestAnimationFrame(() => inputRef.current?.focus())
    return () => window.cancelAnimationFrame(raf)
  }, [open])

  useEffect(() => {
    if (!open) return
    listRef.current
      ?.querySelector<HTMLElement>('[data-selected="true"]')
      ?.scrollIntoView({ block: "nearest" })
  }, [open, clampedIndex])

  function handleOpenChange(next: boolean) {
    if (!next) {
      setQuery("")
      setSelectedIndex(0)
      playSound("close", undefined, { label: "Close command palette" })
    }
    onOpenChange(next)
  }

  function executeEntry(entry: PaletteEntry, event?: React.MouseEvent<HTMLElement>) {
    setQuery("")
    setSelectedIndex(0)
    onOpenChange(false)
    entry.run(event)
  }

  function renderIcon(entry: PaletteEntry) {
    if (entry.key === "page:overview")
      return (
        <LayoutDashboard className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      )
    if (entry.key === "page:projects" || entry.group === "Projects")
      return <Folder className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    if (entry.key === "page:tasks" || entry.group === "Tasks")
      return <ListTodo className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    if (entry.key === "page:team" || entry.group === "Team")
      return <Users className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    if (entry.key === "page:inbox")
      return <Inbox className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    if (entry.group === "Inbox")
      return <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    if (entry.key === "page:settings")
      return <Settings className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    if (entry.key === "action:sound")
      return soundOn ? (
        <VolumeX className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      ) : (
        <Volume2 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      )
    if (entry.key === "action:implementation")
      return <Code2 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    return <RotateCcw className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
  }

  let runningIndex = 0

  return (
    <CommandDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Search workspace"
      description="Jump to pages, projects, tasks, team members, messages, or quick actions."
    >
      <Command>
        <CommandInput
          ref={inputRef}
          value={query}
          placeholder="Search projects, tasks, team, messages, or actions…"
          aria-label="Search workspace"
          aria-controls="demo-command-listbox"
          onChange={(event) => {
            setQuery(event.currentTarget.value)
            setSelectedIndex(0)
          }}
          onClear={() => {
            setQuery("")
            setSelectedIndex(0)
            playSound("deselect", inputRef.current, { label: "Clear search" })
            inputRef.current?.focus()
          }}
          onKeyDown={(event) => {
            if (entries.length === 0) return
            if (event.key === "ArrowDown") {
              event.preventDefault()
              setSelectedIndex((prev) => (prev + 1) % entries.length)
            } else if (event.key === "ArrowUp") {
              event.preventDefault()
              setSelectedIndex((prev) => (prev - 1 + entries.length) % entries.length)
            } else if (event.key === "Enter") {
              event.preventDefault()
              const item = entries[clampedIndex]
              if (item) executeEntry(item)
            }
          }}
        />
        <span className="sr-only" role="status" aria-live="polite">
          {entries.length} {entries.length === 1 ? "result" : "results"} available
        </span>
        <CommandList
          ref={listRef}
          id="demo-command-listbox"
          role="listbox"
          aria-label="Workspace search results"
        >
          {entries.length === 0 ? (
            <CommandEmpty>No workspace items match &ldquo;{query.trim()}&rdquo;.</CommandEmpty>
          ) : (
            grouped.map((group) => (
              <CommandGroup key={group.heading} heading={group.heading}>
                {group.items.map((entry) => {
                  const idx = runningIndex++
                  const selected = idx === clampedIndex
                  return (
                    <CommandItem
                      key={entry.key}
                      selected={selected}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={(event) => executeEntry(entry, event)}
                    >
                      {renderIcon(entry)}
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-semibold text-foreground">
                          {entry.title}
                        </span>
                        {entry.subtitle && (
                          <span className="truncate text-[14px] leading-5 text-muted-foreground">
                            {entry.subtitle}
                          </span>
                        )}
                      </span>
                      {selected && (
                        <CornerDownLeft
                          className="size-3.5 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            ))
          )}
        </CommandList>
        <CommandFooter>
          <span className="inline-flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-black/[0.08] bg-background px-1 font-code text-[11px] leading-4">
                ↑↓
              </kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-black/[0.08] bg-background px-1 font-code text-[11px] leading-4">
                ↵
              </kbd>
              Run
            </span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-black/[0.08] bg-background px-1 font-code text-[11px] leading-4">
              Esc
            </kbd>
            Close
          </span>
        </CommandFooter>
      </Command>
    </CommandDialog>
  )
}
