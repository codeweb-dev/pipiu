"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { usePipiu } from "@pipiu/react"
import {
  Button,
  Grid2X2,
  IconButton,
  InfoTooltip,
  Input,
  List,
  Search,
  Toggle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  X,
  cn,
} from "@pipiu/ui"
import type { Preset, SoundId } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import { searchSounds } from "../lib/sounds"
import { spatialFromEvent } from "../lib/spatial"
import { playbackText, SoundCard, SoundIcon } from "./sound"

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
  const [fade, setFade] = useState({ left: false, right: true })
  const [categoryPulse, setCategoryPulse] = useState<Record<string, number>>({})
  const search = useRef<HTMLInputElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const labelRefs = useRef<Record<string, HTMLLabelElement | null>>({})
  const mountedRef = useRef(false)
  const [indicator, setIndicator] = useState<{
    left: number
    width: number
    animated: boolean
  } | null>(null)
  const { play, preview, configuration, stop } = usePipiu()
  const { playUi } = useUiSound()
  const categories = ["", ...new Set(sounds.map((sound) => sound.category))]
  const options = categories.map((value) => ({
    value,
    name: value || "All",
    count: sounds.filter((sound) => !value || sound.category === value).length,
  }))
  const matches = searchSounds(sounds, query, category)
  const trimmedQuery = query.trim()
  const hasActiveFilters = category !== "" || trimmedQuery !== ""
  const activeCategoryIcon = category ? categorySoundIcons[category] : undefined

  const syncFade = useCallback(() => {
    const rail = railRef.current
    if (!rail) return
    const left = rail.scrollLeft > 4
    const right = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4
    setFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }))
  }, [])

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

  useEffect(() => {
    const animated = mountedRef.current
    mountedRef.current = true
    syncIndicator(animated)
  }, [syncIndicator])

  useEffect(() => {
    let cancelled = false
    syncFade()
    const rail = railRef.current
    if (!rail || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() => {
      syncFade()
      syncIndicator(false)
    })
    observer.observe(rail)
    void document.fonts?.ready.then(() => {
      if (!cancelled) syncIndicator(false)
    })
    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [syncFade, syncIndicator])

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
    const rail = railRef.current
    if (element && rail) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      const padding = 12
      const railRect = rail.getBoundingClientRect()
      const elementRect = element.getBoundingClientRect()
      const elementLeft = elementRect.left - railRect.left + rail.scrollLeft
      const elementRight = elementLeft + elementRect.width
      let nextLeft: number | null = null
      if (elementLeft < rail.scrollLeft + padding) {
        nextLeft = elementLeft - padding
      } else if (elementRight > rail.scrollLeft + rail.clientWidth - padding) {
        nextLeft = elementRight - rail.clientWidth + padding
      }
      if (nextLeft !== null) {
        const maxLeft = Math.max(0, rail.scrollWidth - rail.clientWidth)
        rail.scrollTo({
          left: Math.min(Math.max(0, nextLeft), maxLeft),
          behavior: reduced ? "auto" : "smooth",
        })
      }
    }
  }

  return (
    <div className="sounds-page mx-auto w-full max-w-[640px] px-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <h1 tabIndex={-1} className="text-foreground">
            Sound library
          </h1>
          <span
            key={matches.length}
            className="selection-reveal inline-flex items-center rounded-full border border-black/[0.07] bg-[#FAFAFA] px-2.5 py-0.5 text-muted-foreground tabular-nums"
            aria-hidden="true"
          >
            {matches.length === sounds.length
              ? sounds.length
              : `${matches.length} / ${sounds.length}`}
          </span>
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
                size="icon"
                className={cn(
                  "relative z-10 size-8 rounded-full bg-transparent shadow-none transition-[color,transform] duration-150 active:scale-[0.94] data-[state=on]:bg-transparent data-[state=on]:shadow-none motion-reduce:transition-none motion-reduce:active:scale-100",
                  !list
                    ? "text-primary-foreground hover:text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-label="Grid layout"
                pressed={!list}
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
            <TooltipContent>Grid view — compare waveforms in cards</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                variant="segment"
                size="icon"
                className={cn(
                  "relative z-10 size-8 rounded-full bg-transparent shadow-none transition-[color,transform] duration-150 active:scale-[0.94] data-[state=on]:bg-transparent data-[state=on]:shadow-none motion-reduce:transition-none motion-reduce:active:scale-100",
                  list
                    ? "text-primary-foreground hover:text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-label="List layout"
                pressed={list}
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
            <TooltipContent>List view — compact rows for fast scanning</TooltipContent>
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

      <div className="mt-5 grid gap-3 rounded-2xl border border-black/[0.08] bg-[#FAFAFA] p-3 sm:p-3.5">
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
            aria-label="Search sounds"
            placeholder="Search 24 sounds…"
            value={query}
            onChange={(event) => updateFilters(event.currentTarget.value, category)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && matches.length === 0) {
                playUi("error", event)
              }
            }}
            className="h-10 rounded-xl border-black/[0.07] bg-background pr-10 pl-10 shadow-none transition-[border-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:border-black/[0.15] focus-visible:border-black/[0.25]"
          />
          {query && (
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton
                  size="icon-sm"
                  aria-label="Clear search"
                  className="absolute right-1.5 size-8 rounded-full text-muted-foreground transition-[color,transform] duration-150 hover:text-foreground active:scale-[0.92] motion-reduce:transition-none motion-reduce:active:scale-100"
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
          <div className="relative w-full min-w-0 overflow-clip rounded-full border border-black/[0.06] bg-[#EFEFEF] p-1">
            <div
              ref={railRef}
              onScroll={syncFade}
              className="sounds-filter-rail relative flex w-full min-w-0 flex-nowrap items-center gap-0.5 overflow-x-auto"
            >
              {indicator && (
                <span
                  aria-hidden="true"
                  style={{
                    transform: `translateX(${indicator.left}px)`,
                    width: `${indicator.width}px`,
                  }}
                  className={cn(
                    "pointer-events-none absolute top-0 bottom-0 left-0 rounded-full bg-primary shadow-[0_1px_3px_rgba(0,0,0,0.14)]",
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
            </div>
            <div
              className={cn(
                "pointer-events-none absolute inset-y-1 left-1 z-20 w-8 rounded-l-full bg-gradient-to-r from-[#EFEFEF] via-[#EFEFEF]/85 to-transparent transition-opacity duration-200",
                fade.left ? "opacity-100" : "opacity-0",
              )}
              aria-hidden="true"
            />
            <div
              className={cn(
                "pointer-events-none absolute inset-y-1 right-1 z-20 w-10 rounded-r-full bg-gradient-to-l from-[#EFEFEF] via-[#EFEFEF]/85 to-transparent transition-opacity duration-200",
                fade.right ? "opacity-100" : "opacity-0",
              )}
              aria-hidden="true"
            />
          </div>
        </fieldset>

        {hasActiveFilters && (
          <div className="playground-reveal flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-muted-foreground">Active</span>
              {category !== "" && (
                <button
                  type="button"
                  onClick={(event) => {
                    updateFilters(query, "")
                    pulseCategory("", labelRefs.current[""])
                    playUi("deselect", event)
                  }}
                  aria-label={`Clear ${category} category filter`}
                  className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.08] bg-background px-2.5 py-0.5 text-foreground transition-[border-color,background-color,transform] duration-150 hover:border-black/[0.18] active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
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
                </button>
              )}
              {trimmedQuery !== "" && (
                <button
                  type="button"
                  onClick={(event) => {
                    playUi("deselect", event)
                    clear(category)
                  }}
                  aria-label={`Clear search query ${trimmedQuery}`}
                  className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.08] bg-background px-2.5 py-0.5 text-foreground transition-[border-color,background-color,transform] duration-150 hover:border-black/[0.18] active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <span>“{trimmedQuery}”</span>
                  <X className="size-3.5 text-muted-foreground" aria-hidden="true" />
                </button>
              )}
            </div>
            {category !== "" && trimmedQuery !== "" && (
              <button
                type="button"
                onClick={(event) => {
                  playUi("deselect", event)
                  clear("")
                  pulseCategory("", labelRefs.current[""])
                }}
                className="cursor-pointer rounded-full px-2 py-0.5 text-muted-foreground transition-colors duration-150 hover:text-foreground"
              >
                Clear all
              </button>
            )}
          </div>
        )}
      </div>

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
              onPlay={(event) => {
                void play(sound.id, { spatial: spatialFromEvent(event) }).catch(console.error)
              }}
            />
          )
        })}
      </div>

      {matches.length === 0 && (
        <div className="playground-reveal mt-5 rounded-2xl border border-black/[0.08] bg-[#FAFAFA] px-6 py-12 text-center">
          <h2 className="text-foreground">No matching sounds</h2>
          <p className="mt-1 text-muted-foreground">Try a shorter name or clear your filters.</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 rounded-full border-black/[0.09] bg-background px-4 shadow-none transition-[background-color,transform] duration-150 hover:bg-[#F3F3F3] active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
            onClick={(event) => {
              playUi("deselect", event)
              clear("")
            }}
          >
            Clear filters
          </Button>
        </div>
      )}
    </div>
  )
}
