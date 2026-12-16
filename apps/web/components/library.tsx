"use client"

import { useEffect, useRef, useState } from "react"
import { usePipiu } from "@pipiu/react"
import {
  Button,
  Card,
  Grid2X2,
  IconButton,
  Input,
  List,
  NativeSelect,
  NativeSelectOption,
  Search,
  Toggle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  X,
  cn,
} from "@pipiu/ui"
import type { Preset } from "pipiu"
import { searchSounds } from "../lib/sounds"
import { Mascot } from "./mascot"
import { playbackText, SoundCard } from "./sound"

export function Library({ sounds }: { sounds: readonly Preset[] }) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("")
  const [list, setList] = useState(true)
  const search = useRef<HTMLInputElement>(null)
  const { play, preview, configuration, stop } = usePipiu()
  const categories = ["", ...new Set(sounds.map((sound) => sound.category))]
  const options = categories.map((value) => ({
    value,
    label: `${value ? value : "All"} (${sounds.filter((sound) => !value || sound.category === value).length})`,
  }))
  const matches = searchSounds(sounds, query, category)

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
    <>
      <div className="page-title library-title flex flex-wrap items-center justify-between gap-3">
        <div className="title-with-count mr-auto inline-flex items-baseline gap-2">
          <h1 tabIndex={-1}>Sound library</h1>
          <span
            className="text-sm font-medium text-muted-foreground tabular-nums"
            aria-hidden="true"
          >
            /{" "}
            {matches.length === sounds.length
              ? sounds.length
              : `${matches.length} of ${sounds.length}`}
          </span>
        </div>

        <div className="search-field relative flex w-full items-center sm:w-72">
          <label
            htmlFor="query"
            className="pointer-events-none absolute left-3 flex items-center text-muted-foreground"
          >
            <Search className="size-4" aria-hidden="true" />
          </label>
          <Input
            id="query"
            ref={search}
            type="search"
            aria-label="Search sounds"
            placeholder="Search sounds"
            value={query}
            onChange={(event) => updateFilters(event.currentTarget.value, category)}
            className="pr-9 pl-9"
          />
          {query && (
            <IconButton
              size="icon-sm"
              aria-label="Clear search"
              className="absolute right-1 size-7 text-muted-foreground hover:text-foreground"
              onClick={() => clear(category)}
            >
              <X className="size-4" aria-hidden="true" />
            </IconButton>
          )}
        </div>

        <div
          className="inline-flex h-9 items-center rounded-lg bg-muted p-[3px]"
          role="group"
          aria-label="Sound layout"
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                variant="segment"
                size="icon"
                className="h-[calc(100%-1px)] w-8"
                aria-label="Grid layout"
                pressed={!list}
                onPressedChange={() => setList(false)}
              >
                <Grid2X2 className="size-4" aria-hidden="true" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>Grid layout</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                variant="segment"
                size="icon"
                className="h-[calc(100%-1px)] w-8"
                aria-label="List layout"
                pressed={list}
                onPressedChange={() => setList(true)}
              >
                <List className="size-4" aria-hidden="true" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>List layout</TooltipContent>
          </Tooltip>
        </div>
        <Mascot size="compact" className="page-mascot ml-1" />
      </div>

      <fieldset className="filters mb-5">
        <legend className="sr-only">Sound category</legend>
        <div className="flex flex-wrap items-center gap-1.5">
          {options.map(({ value, label }) => {
            const active = category === value
            return (
              <label
                key={value}
                className={cn(
                  "choice inline-flex h-8 cursor-pointer items-center rounded-md border px-3 text-[13px] font-medium transition-colors duration-150 select-none",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-input bg-background text-secondary-text shadow-xs hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <input
                  className="sr-only"
                  type="radio"
                  name="category"
                  value={value}
                  checked={active}
                  onChange={() => updateFilters(query, value)}
                />
                <span>{label}</span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <label className="compact-filter mb-5 flex items-center gap-2 text-sm font-medium">
        Category
        <NativeSelect
          wrapperClassName="flex-1"
          value={category}
          onChange={(event) => updateFilters(query, event.currentTarget.value)}
        >
          {options.map(({ value, label }) => (
            <NativeSelectOption key={value} value={value}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </label>

      <strong className="sr-only" role="status">
        {matches.length} {matches.length === 1 ? "sound" : "sounds"}
      </strong>
      <h2 className="sr-only">Sounds</h2>
      <div className={`sound-grid ${list ? "list" : ""}`}>
        {matches.map((sound) => {
          const current = preview?.id === sound.id ? preview : undefined
          return (
            <SoundCard
              key={sound.id}
              sound={sound}
              preview={current}
              status={playbackText(current, configuration.volume)}
              onPlay={() => {
                void play(sound.id).catch(console.error)
              }}
            />
          )
        })}
      </div>

      {matches.length === 0 && (
        <Card className="mt-4 items-center gap-3 px-6 py-10 text-center">
          <Mascot size="compact" />
          <h2 className="text-lg font-semibold tracking-tight">No matching sounds</h2>
          <p className="text-sm text-muted-foreground">Try a shorter name or clear your filters.</p>
          <Button variant="outline" className="mt-1" onClick={() => clear("")}>
            Clear filters
          </Button>
        </Card>
      )}
    </>
  )
}
