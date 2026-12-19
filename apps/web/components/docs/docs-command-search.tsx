"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CornerDownLeft,
  FileText,
  Hash,
} from "@pipiu/ui"
import { useUiSound } from "../../hooks/use-ui-sound"
import { searchDocs } from "../../lib/docs-search"
import { docGroups, type DocPageId } from "./navigation"

type CommandEntry = {
  key: string
  pageId: DocPageId
  sectionId?: string
  title: string
  subtitle?: string
  groupLabel: string
  isSection: boolean
}

export function DocsCommandSearch({
  open,
  activeId,
  onOpenChange,
  onSelect,
}: {
  open: boolean
  activeId: DocPageId
  onOpenChange: (open: boolean, options?: { silent?: boolean }) => void
  onSelect: (pageId: DocPageId, sectionId?: string, event?: React.MouseEvent<HTMLElement>) => void
}) {
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const { playUi } = useUiSound()

  const trimmed = query.trim()

  const { groups, flatEntries } = useMemo(() => {
    if (!trimmed) {
      const grouped = docGroups.map((group) => ({
        heading: group.label,
        items: group.items.map<CommandEntry>((item) => ({
          key: `page:${item.id}`,
          pageId: item.id,
          title: item.label,
          groupLabel: group.label,
          isSection: false,
        })),
      }))
      return {
        groups: grouped,
        flatEntries: grouped.flatMap((group) => group.items),
      }
    }

    const hits = searchDocs(trimmed, 18)
    const pageHits: CommandEntry[] = []
    const sectionHits: CommandEntry[] = []

    for (const hit of hits) {
      const entry: CommandEntry = {
        key: hit.key,
        pageId: hit.pageId,
        sectionId: hit.sectionId,
        title: hit.sectionHeading ?? hit.pageTitle,
        subtitle: hit.sectionHeading ? `${hit.pageTitle} · ${hit.groupLabel}` : hit.groupLabel,
        groupLabel: hit.groupLabel,
        isSection: Boolean(hit.sectionHeading),
      }
      if (entry.isSection) {
        sectionHits.push(entry)
      } else {
        pageHits.push(entry)
      }
    }

    const grouped: Array<{ heading: string; items: CommandEntry[] }> = []
    if (pageHits.length > 0) grouped.push({ heading: "Pages", items: pageHits })
    if (sectionHits.length > 0) grouped.push({ heading: "Sections", items: sectionHits })

    return {
      groups: grouped,
      flatEntries: [...pageHits, ...sectionHits],
    }
  }, [trimmed])

  const clampedIndex = flatEntries.length > 0 ? Math.min(selectedIndex, flatEntries.length - 1) : 0

  useEffect(() => {
    if (!open) return
    const rafId = window.requestAnimationFrame(() => {
      inputRef.current?.focus()
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [open])

  useEffect(() => {
    if (!open) return
    const selectedEl = listRef.current?.querySelector<HTMLElement>('[data-selected="true"]')
    selectedEl?.scrollIntoView({ block: "nearest" })
  }, [open, clampedIndex])

  function handleDialogOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setQuery("")
      setSelectedIndex(0)
    }
    onOpenChange(nextOpen)
  }

  function handleChoose(entry: CommandEntry, event?: React.MouseEvent<HTMLElement>) {
    setQuery("")
    setSelectedIndex(0)
    onOpenChange(false, { silent: true })
    onSelect(entry.pageId, entry.sectionId, event)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (flatEntries.length === 0) return

    if (event.key === "ArrowDown") {
      event.preventDefault()
      setSelectedIndex((prev) => (prev + 1) % flatEntries.length)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setSelectedIndex((prev) => (prev - 1 + flatEntries.length) % flatEntries.length)
    } else if (event.key === "Home") {
      event.preventDefault()
      setSelectedIndex(0)
    } else if (event.key === "End") {
      event.preventDefault()
      setSelectedIndex(flatEntries.length - 1)
    } else if (event.key === "Enter") {
      event.preventDefault()
      const target = flatEntries[clampedIndex]
      if (target) handleChoose(target)
    }
  }

  let runningIndex = 0

  return (
    <CommandDialog
      open={open}
      onOpenChange={handleDialogOpenChange}
      title="Search documentation"
      description="Type a page title, sound name, API symbol, or framework to jump directly to it."
    >
      <Command>
        <CommandInput
          ref={inputRef}
          value={query}
          placeholder="Search docs, APIs, sounds…"
          aria-label="Search documentation"
          aria-controls="docs-command-listbox"
          onChange={(event) => {
            setQuery(event.currentTarget.value)
            setSelectedIndex(0)
          }}
          onClear={() => {
            setQuery("")
            setSelectedIndex(0)
            playUi("deselect")
            inputRef.current?.focus()
          }}
          onKeyDown={handleKeyDown}
        />

        <span className="sr-only" role="status" aria-live="polite">
          {trimmed
            ? `${flatEntries.length} documentation ${flatEntries.length === 1 ? "result" : "results"}`
            : `${flatEntries.length} documentation pages`}
        </span>

        <CommandList ref={listRef} id="docs-command-listbox" role="listbox" aria-label="Results">
          {flatEntries.length === 0 ? (
            <CommandEmpty>No documentation found for &ldquo;{trimmed}&rdquo;.</CommandEmpty>
          ) : (
            groups.map((group) => (
              <CommandGroup key={group.heading} heading={group.heading}>
                {group.items.map((entry) => {
                  const index = runningIndex++
                  const isSelected = index === clampedIndex
                  const isCurrentPage = !entry.isSection && entry.pageId === activeId
                  return (
                    <CommandItem
                      key={entry.key}
                      selected={isSelected}
                      onMouseEnter={() => setSelectedIndex(index)}
                      onClick={(event) => handleChoose(entry, event)}
                    >
                      {entry.isSection ? (
                        <Hash
                          className="size-4 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      ) : (
                        <FileText
                          className="size-4 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-semibold text-foreground">
                          {entry.title}
                        </span>
                        {entry.subtitle && (
                          <span className="truncate text-[13px] leading-5 text-muted-foreground">
                            {entry.subtitle}
                          </span>
                        )}
                      </span>
                      {isCurrentPage && (
                        <span className="shrink-0 rounded-md bg-black/[0.05] px-1.5 py-0.5 text-[12px] leading-4 text-muted-foreground">
                          Current
                        </span>
                      )}
                      {isSelected && (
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
              Open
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
