"use client"

import { useEffect, useRef, useState } from "react"
import { usePipiu } from "@pipiu/react"
import { Button, IconButton, Grid2X2, List, Search, X } from "@pipiu/ui"
import type { Preset } from "pipiu"
import { searchSounds } from "../lib/sounds"
import { playbackText, SoundCard } from "./sound"

export function Library({ sounds }: { sounds: readonly Preset[] }) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("")
  const [list, setList] = useState(false)
  const search = useRef<HTMLInputElement>(null)
  const { play, preview, configuration, stop } = usePipiu()
  const categories = ["", ...new Set(sounds.map((sound) => sound.category))]
  const options = categories.map((value) => ({
    value,
    label: `${value ? value : "All categories"} (${sounds.filter((sound) => !value || sound.category === value).length})`,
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
      <div className="between page-title">
        <h1 tabIndex={-1}>Sound library</h1>
        <div className="search row">
          <label htmlFor="query">
            <Search aria-hidden="true" /> <span>Search</span>
          </label>
          <input
            id="query"
            ref={search}
            type="search"
            aria-label="Search sounds"
            placeholder="Name, description or tag"
            value={query}
            onChange={(event) => updateFilters(event.currentTarget.value, category)}
          />
          {query && (
            <IconButton aria-label="Clear search" onClick={() => clear(category)}>
              <X aria-hidden="true" />
            </IconButton>
          )}
        </div>
      </div>
      <fieldset className="filters">
        <legend className="sr-only">Sound category</legend>
        <div className="row">
          {options.map(({ value, label }) => (
            <label className="choice" key={value}>
              <input
                className="sr-only"
                type="radio"
                name="category"
                value={value}
                checked={category === value}
                onChange={() => updateFilters(query, value)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="compact-filter">
        Category
        <select
          value={category}
          onChange={(event) => updateFilters(query, event.currentTarget.value)}
        >
          {options.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div className="between results">
        <div className="row">
          <strong role="status">
            {matches.length} {matches.length === 1 ? "sound" : "sounds"}
          </strong>
          <small>WAV export in Phase 9</small>
        </div>
        <div className="segment" role="group" aria-label="Sound layout">
          <IconButton
            aria-label="Grid layout"
            title="Grid layout"
            aria-pressed={!list}
            onClick={() => setList(false)}
          >
            <Grid2X2 aria-hidden="true" />
          </IconButton>
          <IconButton
            aria-label="List layout"
            title="List layout"
            aria-pressed={list}
            onClick={() => setList(true)}
          >
            <List aria-hidden="true" />
          </IconButton>
        </div>
      </div>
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
        <div className="panel">
          <h2>No matching sounds</h2>
          <p>Try a shorter search or clear the category.</p>
          <div>
            <Button variant="outline" onClick={() => clear("")}>
              Clear filters
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
