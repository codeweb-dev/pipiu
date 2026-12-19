"use client"

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react"
import { usePipiu } from "@pipiu/react"
import {
  Badge,
  Button,
  Chip,
  Grid2X2,
  IconButton,
  InfoTooltip,
  Input,
  List,
  PageContainer,
  ScrollableRail,
  Search,
  Surface,
  Toggle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  X,
  type ScrollableRailHandle,
  cn,
} from "@pipiu/ui"
import type { Preset, SoundId } from "@pipiu/core"
import { useUiSound } from "../hooks/use-ui-sound"
import { spatialFromEvent } from "../lib/spatial"
import { playbackText, SoundIcon } from "./sound"
import { SoundCard } from "./sound-card"

const categorySoundIcons: Record<string, SoundId> = {
  Interaction: "click",
  Feedback: "success",
  Navigation: "swipe",
  Controls: "toggle-on",
  Delight: "sparkle",
  Communication: "message",
}

export function Library({ sounds }: { sounds: readonly Preset[] }) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("")
  const [list, setList] = useState(true)
  const [categoryPulse, setCategoryPulse] = useState<Record<string, number>>({})
  const search = useRef<HTMLInputElement>(null)
  const railRef = useRef<ScrollableRailHandle>(null)
  const labelRefs = useRef<Record<string, HTMLLabelElement | null>>({})
  const mountedRef = useRef(false)
  const [indicator, setIndicator] = useState<{
    left: number
    width: number
    animated: boolean
  } | null>(null)
  const { play, preview, configuration, stop } = usePipiu()
  const { playUi, onIconHover } = useUiSound()
  const deferredQuery = useDeferredValue(query)

  const { options, indexedSounds } = useMemo(() => {
    const counts = new Map<string, number>()
    const indexed = sounds.map((sound) => {
      counts.set(sound.category, (counts.get(sound.category) ?? 0) + 1)
      return {
        sound,
        haystack: [sound.id, sound.name, sound.description, sound.category, ...sound.tags]
          .join("\0")
          .toLowerCase(),
      }
    })
    const opts = [
      { value: "", name: "All", count: sounds.length },
      ...Array.from(counts, ([value, count]) => ({ value, name: value, count })),
    ]
    return { options: opts, indexedSounds: indexed }
  }, [sounds])

  const matches = useMemo(() => {
    const term = deferredQuery.trim().toLowerCase()
    if (!category && !term) return sounds
    const filtered: Preset[] = []
    for (const entry of indexedSounds) {
      if (category && entry.sound.category !== category) continue
      if (term && !entry.haystack.includes(term)) continue
      filtered.push(entry.sound)
    }
    return filtered
  }, [category, deferredQuery, indexedSounds, sounds])

  const handleCardPlay = useCallback(
    (soundId: SoundId, event: MouseEvent<HTMLElement>) => {
      void play(soundId, { spatial: spatialFromEvent(event) }).catch(() => {})
    },
    [play],
  )
  const trimmedQuery = query.trim()
  const hasActiveFilters = category !== "" || trimmedQuery !== ""
  const activeCategoryIcon = category ? categorySoundIcons[category] : undefined

  const syncIndicator = useCallback(
    (animated: boolean) => {
      const el = labelRefs.current[category]
      if (!el) return
      const left = el.offsetLeft
      const width = el.offsetWidth
      setIndicator((prev) =>
        prev && prev.left === left && prev.width === width ? prev : { left, width, animated },
      )
    },
    [category],
  )

  const handleRailResize = useCallback(() => {
    syncIndicator(false)
  }, [syncIndicator])

  useEffect(() => {
    const animated = mountedRef.current
    mountedRef.current = true
    syncIndicator(animated)
  }, [syncIndicator])

  useEffect(() => {
    let cancelled = false
    void document.fonts?.ready.then(() => {
      if (!cancelled) syncIndicator(false)
    })
    return () => {
      cancelled = true
    }
  }, [syncIndicator])

  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (sounds.some((sound) => sound.id === id)) {
      document.getElementById(id)?.querySelector<HTMLAnchorElement>(".edit")?.focus()
    }
  }, [sounds])

  function updateFilters(nextQuery: string, nextCategory: string) {
    stop()
    setQuery(nextQuery)
    setCategory(nextCategory)
  }

  function clear(nextCategory: string) {
    updateFilters("", nextCategory)
    search.current?.focus()
  }

  function pulseCategory(value: string, element?: HTMLElement | null) {
    if (value) {
      setCategoryPulse((prev) => ({ ...prev, [value]: (prev[value] ?? 0) + 1 }))
    }
    railRef.current?.scrollElementIntoView(element, 12)
  }

  return (
    <PageContainer className="sounds-page">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <h1 tabIndex={-1} className="text-foreground">
            Sound library
          </h1>
          <Badge
            key={matches.length}
            variant="subtle"
            size="md"
            className="selection-reveal"
            aria-hidden="true"
          >
            {matches.length === sounds.length
              ? sounds.length
              : `${matches.length} / ${sounds.length}`}
          </Badge>
        </div>

        <div
          className="relative inline-grid h-9 shrink-0 grid-cols-2 items-center rounded-full border border-black/[0.08] bg-[#EFEFEF] p-0.5"
          role="group"
          aria-label="Sound layout"
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-primary shadow-[0_1px_2px_rgba(0,0,0,0.16)] transition-transform duration-200 ease-[var(--motion-ease-out)] motion-reduce:transition-none",
              list ? "translate-x-full" : "translate-x-0",
            )}
          />
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                variant="segment"
                size="icon-sm"
                className={cn(
                  "relative z-10 bg-transparent shadow-none active:scale-[0.94] data-[state=on]:bg-transparent data-[state=on]:shadow-none",
                  !list
                    ? "text-primary-foreground hover:text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-label="Grid layout"
                pressed={!list}
                onPointerEnter={onIconHover}
                onClick={(event) => {
                  if (!list) return
                  setList(false)
                  playUi("select", event)
                }}
                onPressedChange={(pressed) => {
                  if (pressed && list) setList(false)
                }}
              >
                <Grid2X2 className="size-4" aria-hidden="true" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>Grid view: compare waveforms in cards</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                variant="segment"
                size="icon-sm"
                className={cn(
                  "relative z-10 bg-transparent shadow-none active:scale-[0.94] data-[state=on]:bg-transparent data-[state=on]:shadow-none",
                  list
                    ? "text-primary-foreground hover:text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-label="List layout"
                pressed={list}
                onPointerEnter={onIconHover}
                onClick={(event) => {
                  if (list) return
                  setList(true)
                  playUi("select", event)
                }}
                onPressedChange={(pressed) => {
                  if (pressed && !list) setList(true)
                }}
              >
                <List className="size-4" aria-hidden="true" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>List view: compact rows for fast scanning</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <p className="mt-1.5 text-secondary-text">
        Tap any sound to preview. Copy the call, customize it, or download a WAV.{" "}
        <InfoTooltip
          label="About Sound Library controls"
          content="Each sound shows a waveform preview of its amplitude over time, its duration in milliseconds, and actions to customize, copy code, or download an uncompressed WAV file."
          className="align-[-3px]"
        />
      </p>

      <Surface variant="subtle" padding="sm" className="mt-5 grid gap-3">
        <div className="relative flex w-full items-center">
          <label
            htmlFor="query"
            className="pointer-events-none absolute left-3.5 flex items-center text-muted-foreground"
          >
            <Search className="size-4" aria-hidden="true" />
            <span className="sr-only">Search sounds</span>
          </label>
          <Input
            id="query"
            ref={search}
            type="search"
            size="md"
            shape="rounded"
            aria-label="Search sounds"
            placeholder="Search 24 sounds…"
            value={query}
            onChange={(event) => updateFilters(event.currentTarget.value, category)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && matches.length === 0) {
                playUi("warning", event)
              }
            }}
            className="pr-10 pl-10"
          />
          {query && (
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton
                  size="sm"
                  variant="ghost"
                  aria-label="Clear search"
                  className="absolute right-1.5"
                  onClick={(event) => {
                    playUi("deselect", event)
                    clear(category)
                  }}
                >
                  <X className="size-4" aria-hidden="true" />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent>Clear search</TooltipContent>
            </Tooltip>
          )}
        </div>

        <fieldset className="sounds-filters w-full max-w-full min-w-0">
          <legend className="sr-only">Sound category</legend>
          <ScrollableRail
            ref={railRef}
            fadeTone="soft"
            onResize={handleRailResize}
            className="w-full rounded-full border border-black/[0.06] bg-[#EFEFEF]"
            railClassName="relative flex-nowrap items-center gap-0.5 p-1"
          >
            {indicator && (
              <span
                aria-hidden="true"
                style={{
                  transform: `translateX(${indicator.left}px)`,
                  width: `${indicator.width}px`,
                }}
                className={cn(
                  "pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-primary shadow-[0_1px_3px_rgba(0,0,0,0.14)]",
                  indicator.animated &&
                    "transition-[transform,width] duration-200 ease-[var(--motion-ease-out)] motion-reduce:transition-none",
                )}
              />
            )}
            {options.map(({ value, name, count }) => {
              const active = category === value
              const soundIconId = categorySoundIcons[value]
              return (
                <label
                  key={value}
                  ref={(node) => {
                    labelRefs.current[value] = node
                  }}
                  onClick={(event) => {
                    if (active && value !== "") {
                      event.preventDefault()
                      updateFilters(query, "")
                      playUi("deselect", event)
                    }
                  }}
                  className={cn(
                    "choice relative z-10 inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 whitespace-nowrap transition-[color,transform] duration-150 select-none active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
                    active
                      ? indicator
                        ? "text-primary-foreground"
                        : "bg-primary text-primary-foreground shadow-[0_1px_3px_rgba(0,0,0,0.14)]"
                      : "text-secondary-text hover:text-foreground",
                  )}
                >
                  <input
                    className="sr-only"
                    type="radio"
                    name="category"
                    value={value}
                    checked={active}
                    onChange={(event) => {
                      if (value === category) return
                      updateFilters(query, value)
                      pulseCategory(value, event.currentTarget.parentElement)
                      playUi(
                        value === "" ? "deselect" : "select",
                        event.currentTarget.parentElement,
                      )
                    }}
                  />
                  {soundIconId ? (
                    <SoundIcon
                      id={soundIconId}
                      playId={categoryPulse[value] ?? 0}
                      className={cn(
                        "size-4 shrink-0",
                        active ? "text-primary-foreground" : "text-muted-foreground",
                      )}
                    />
                  ) : (
                    <Grid2X2
                      className={cn(
                        "size-3.5 shrink-0",
                        active ? "text-primary-foreground" : "text-muted-foreground",
                      )}
                      aria-hidden="true"
                    />
                  )}
                  <span>{name}</span>
                  <span
                    className={cn(
                      "tabular-nums",
                      active ? "text-primary-foreground/75" : "text-muted-foreground",
                    )}
                  >
                    {count}
                  </span>
                </label>
              )
            })}
          </ScrollableRail>
        </fieldset>

        {hasActiveFilters && (
          <div className="playground-reveal flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-muted-foreground">Active</span>
              {category !== "" && (
                <Chip
                  variant="default"
                  size="sm"
                  onClick={(event) => {
                    updateFilters(query, "")
                    pulseCategory("", labelRefs.current[""])
                    playUi("deselect", event)
                  }}
                  aria-label={`Clear ${category} category filter`}
                  className="text-foreground"
                >
                  {activeCategoryIcon && (
                    <SoundIcon
                      id={activeCategoryIcon}
                      playId={0}
                      className="size-3.5 shrink-0 text-muted-foreground"
                    />
                  )}
                  <span>{category}</span>
                  <X className="size-3.5 text-muted-foreground" aria-hidden="true" />
                </Chip>
              )}
              {trimmedQuery !== "" && (
                <Chip
                  variant="default"
                  size="sm"
                  onClick={(event) => {
                    playUi("deselect", event)
                    clear(category)
                  }}
                  aria-label={`Clear search query ${trimmedQuery}`}
                  className="text-foreground"
                >
                  <span>“{trimmedQuery}”</span>
                  <X className="size-3.5 text-muted-foreground" aria-hidden="true" />
                </Chip>
              )}
            </div>
            {category !== "" && trimmedQuery !== "" && (
              <Button
                variant="ghost"
                size="xs"
                onPointerEnter={onIconHover}
                onClick={(event) => {
                  playUi("deselect", event)
                  clear("")
                  pulseCategory("", labelRefs.current[""])
                }}
              >
                Clear all
              </Button>
            )}
          </div>
        )}
      </Surface>

      <strong className="sr-only" role="status">
        {matches.length} {matches.length === 1 ? "sound" : "sounds"}
      </strong>
      <h2 className="sr-only">Sounds</h2>
      <div
        key={list ? "list" : "grid"}
        className={cn("sound-grid sounds-collection playground-reveal mt-5", list && "list")}
      >
        {matches.map((sound) => {
          const current = preview?.id === sound.id ? preview : undefined
          return (
            <SoundCard
              key={sound.id}
              sound={sound}
              preview={current}
              status={playbackText(current, configuration.volume)}
              onPlay={handleCardPlay}
            />
          )
        })}
      </div>

      {matches.length === 0 && (
        <Surface
          variant="subtle"
          padding="none"
          className="playground-reveal mt-5 px-6 py-12 text-center"
        >
          <h2 className="text-foreground">No matching sounds</h2>
          <p className="mt-1 text-muted-foreground">Try a shorter name or clear your filters.</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onPointerEnter={onIconHover}
            onClick={(event) => {
              playUi("deselect", event)
              clear("")
            }}
          >
            Clear filters
          </Button>
        </Surface>
      )}
    </PageContainer>
  )
}
