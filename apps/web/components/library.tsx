"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { usePipiu } from "@pipiu/react"
import {
  ArrowRight,
  Button,
  CircleCheck,
  Grid2X2,
  IconButton,
  Input,
  List,
  MessageCircle,
  MousePointerClick,
  Search,
  Sparkles,
  Toggle,
  ToggleRight,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  X,
  cn,
} from "@pipiu/ui"
import type { Preset } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import { searchSounds } from "../lib/sounds"
import { spatialFromEvent } from "../lib/spatial"
import { playbackText, SoundCard } from "./sound"

const categoryIcons: Record<string, typeof Grid2X2> = {
  "": Grid2X2,
  Interaction: MousePointerClick,
  Feedback: CircleCheck,
  Navigation: ArrowRight,
  Controls: ToggleRight,
  Delight: Sparkles,
  Communication: MessageCircle,
}

export function Library({ sounds }: { sounds: readonly Preset[] }) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("")
  const [list, setList] = useState(true)
  const [fade, setFade] = useState({ left: false, right: true })
  const search = useRef<HTMLInputElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const { play, preview, configuration, stop } = usePipiu()
  const { playUi, onIconHover } = useUiSound()
  const categories = ["", ...new Set(sounds.map((sound) => sound.category))]
  const options = categories.map((value) => ({
    value,
    name: value || "All",
    count: sounds.filter((sound) => !value || sound.category === value).length,
  }))
  const matches = searchSounds(sounds, query, category)

  const syncFade = useCallback(() => {
    const rail = railRef.current
    if (!rail) return
    const left = rail.scrollLeft > 4
    const right = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4
    setFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }))
  }, [])

  useEffect(() => {
    syncFade()
    const rail = railRef.current
    if (!rail || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(syncFade)
    observer.observe(rail)
    return () => observer.disconnect()
  }, [syncFade])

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

  return (
    <div className="sounds-page mx-auto w-full max-w-[640px] px-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-baseline gap-2">
          <h1
            tabIndex={-1}
            className="font-sans text-[20px] leading-tight font-semibold tracking-[-0.02em] text-foreground"
          >
            Sound library
          </h1>
          <span
            className="text-[13.5px] font-normal text-muted-foreground tabular-nums"
            aria-hidden="true"
          >
            {matches.length === sounds.length
              ? sounds.length
              : `${matches.length} / ${sounds.length}`}
          </span>
        </div>

        <div
          className="inline-flex h-8 shrink-0 items-center rounded-full border border-black/[0.07] bg-[#FAFAFA] p-0.5"
          role="group"
          aria-label="Sound layout"
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                variant="segment"
                size="icon"
                className="size-7 rounded-full"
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
                <Grid2X2 className="size-3.5" aria-hidden="true" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>Grid layout</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                variant="segment"
                size="icon"
                className="size-7 rounded-full"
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
                <List className="size-3.5" aria-hidden="true" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>List layout</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <p className="mt-1.5 font-sans text-[14.5px] leading-[1.55] tracking-[-0.01em] text-secondary-text">
        Tap any sound to preview. Copy the call, customize it, or download a WAV.
      </p>

      <div className="relative mt-5 flex w-full items-center">
        <label
          htmlFor="query"
          className="pointer-events-none absolute left-3.5 flex items-center text-muted-foreground"
        >
          <Search className="size-4" aria-hidden="true" />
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
          className="h-10 rounded-full border-black/[0.08] bg-[#FAFAFA] pr-9 pl-10 text-[14.5px] tracking-[-0.01em] shadow-none transition-[border-color,background-color] duration-150 placeholder:text-muted-foreground hover:border-black/[0.14] focus-visible:bg-background"
        />
        {query && (
          <IconButton
            size="icon-sm"
            aria-label="Clear search"
            className="absolute right-1.5 size-7 rounded-full text-muted-foreground hover:text-foreground"
            onPointerEnter={onIconHover}
            onClick={(event) => {
              playUi("deselect", event)
              clear(category)
            }}
          >
            <X className="size-4" aria-hidden="true" />
          </IconButton>
        )}
      </div>

      <fieldset className="sounds-filters mt-3 w-full max-w-full min-w-0">
        <legend className="sr-only">Sound category</legend>
        <div className="relative w-full min-w-0 overflow-hidden">
          <div
            ref={railRef}
            onScroll={syncFade}
            className="sounds-filter-rail flex w-full min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto py-0.5 pr-14"
          >
            {options.map(({ value, name, count }) => {
              const active = category === value
              const Icon = categoryIcons[value] ?? Grid2X2
              return (
                <label
                  key={value}
                  onClick={(event) => {
                    if (active && value !== "") {
                      event.preventDefault()
                      updateFilters(query, "")
                      playUi("deselect", event)
                    }
                  }}
                  className={cn(
                    "choice inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium whitespace-nowrap tracking-[-0.008em] transition-[color,background-color,border-color,transform] duration-150 select-none active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-black/[0.07] bg-[#F5F5F5] text-secondary-text hover:border-black/[0.12] hover:bg-[#ECECEC] hover:text-foreground",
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
                      playUi(
                        value === "" ? "deselect" : "select",
                        event.currentTarget.parentElement,
                      )
                    }}
                  />
                  <Icon
                    className={cn(
                      "size-3.5 shrink-0",
                      active ? "text-primary-foreground" : "text-muted-foreground",
                    )}
                    aria-hidden="true"
                  />
                  <span>{name}</span>
                  <span
                    className={cn(
                      "text-[12px] tabular-nums",
                      active ? "text-primary-foreground/70" : "text-muted-foreground",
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
              "sounds-filter-blur sounds-filter-blur-left pointer-events-none absolute inset-y-0 left-0 w-14 transition-opacity duration-200",
              fade.left ? "opacity-100" : "opacity-0",
            )}
            aria-hidden="true"
          />
          <div
            className={cn(
              "sounds-filter-blur sounds-filter-blur-right pointer-events-none absolute inset-y-0 right-0 w-20 transition-opacity duration-200",
              fade.right ? "opacity-100" : "opacity-0",
            )}
            aria-hidden="true"
          />
        </div>
      </fieldset>

      <strong className="sr-only" role="status">
        {matches.length} {matches.length === 1 ? "sound" : "sounds"}
      </strong>
      <h2 className="sr-only">Sounds</h2>
      <div className={cn("sound-grid sounds-collection mt-5", list && "list")}>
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
        <div className="mt-5 rounded-2xl border border-black/[0.07] bg-[#FAFAFA]/60 px-6 py-12 text-center">
          <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-foreground">
            No matching sounds
          </h2>
          <p className="mt-1 text-[13.5px] text-muted-foreground">
            Try a shorter name or clear your filters.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 h-9 rounded-full border-black/[0.09] px-4 text-[13.5px]"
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
