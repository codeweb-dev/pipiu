"use client"

import Link from "next/link"
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Copy,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from "@pipiu/ui"
import { catalog, type Preset, type SoundId } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import {
  currentWorkspacePackages,
  getReleaseScopes,
  releaseChangeKindLabels,
  releaseStatusLabels,
  type ReleaseEntry,
} from "../lib/releases"
import { SITE_GITHUB_URL } from "../lib/site"
import { spatialFromEvent } from "../lib/spatial"
import { playbackText } from "./sound"
import { SoundIcon } from "./sound-icons"

const catalogById = new Map<SoundId, Preset>(catalog.map((preset) => [preset.id, preset]))

export function ReleasesView({ entries }: { entries: readonly ReleaseEntry[] }) {
  const [activeScope, setActiveScope] = useState("")
  const [packagesOpen, setPackagesOpen] = useState(false)
  const [copiedId, setCopiedId] = useState<string>()
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({})
  const [activeAuditionKey, setActiveAuditionKey] = useState<string>()
  const [fade, setFade] = useState({ left: false, right: true })
  const [indicator, setIndicator] = useState<{
    left: number
    width: number
    animated: boolean
  } | null>(null)

  const packagesTriggerRef = useRef<HTMLButtonElement>(null)
  const copyTimerRef = useRef<number | undefined>(undefined)
  const railRef = useRef<HTMLDivElement>(null)
  const labelRefs = useRef<Record<string, HTMLLabelElement | null>>({})
  const mountedRef = useRef(false)

  const { play, preview, stop, configuration } = usePipiu()
  const { playUi, onIconHover } = useUiSound()

  const scopes = getReleaseScopes(entries)
  const scopeOptions = ["", ...scopes].map((value) => ({
    value,
    name: value || "All",
    count: entries.filter((entry) => !value || entry.scopes.includes(value)).length,
  }))
  const visibleEntries = activeScope
    ? entries.filter((entry) => entry.scopes.includes(activeScope))
    : entries
  const latest = entries[0]

  const syncFade = useCallback(() => {
    const rail = railRef.current
    if (!rail) return
    const left = rail.scrollLeft > 4
    const right = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4
    setFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }))
  }, [])

  const syncIndicator = useCallback(
    (animated: boolean) => {
      const el = labelRefs.current[activeScope]
      if (!el) return
      const left = el.offsetLeft
      const width = el.offsetWidth
      setIndicator((prev) =>
        prev && prev.left === left && prev.width === width ? prev : { left, width, animated },
      )
    },
    [activeScope],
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
    return () => {
      if (copyTimerRef.current !== undefined) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  function scrollScopeIntoView(element?: HTMLElement | null) {
    const rail = railRef.current
    if (!element || !rail) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const padding = 16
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

  function handlePackagesOpenChange(nextOpen: boolean) {
    setPackagesOpen(nextOpen)
    playUi(nextOpen ? "open" : "close", packagesTriggerRef.current)
  }

  async function handleCopyAnchor(id: string, event: MouseEvent<HTMLButtonElement>) {
    try {
      if (typeof window === "undefined" || !navigator.clipboard?.writeText) {
        playUi("error", event)
        return
      }
      const url = new URL(`#${id}`, window.location.href).toString()
      await navigator.clipboard.writeText(url)
      setCopiedId(id)
      playUi("success", event)
      if (copyTimerRef.current !== undefined) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId((current) => (current === id ? undefined : current))
        copyTimerRef.current = undefined
      }, 1600)
    } catch {
      playUi("error", event)
    }
  }

  function handleAuditionSound(
    releaseId: string,
    soundId: SoundId,
    event: MouseEvent<HTMLButtonElement>,
  ) {
    const key = `${releaseId}:${soundId}`
    setActiveAuditionKey(key)
    setPlayCounts((counts) => ({ ...counts, [key]: (counts[key] ?? 0) + 1 }))
    void play(soundId, {
      spatial: spatialFromEvent(event, { distance: 0.28, intensity: 0.85 }),
    }).catch(() => {})
  }

  const filterStatusText = activeScope
    ? `Showing ${visibleEntries.length} ${visibleEntries.length === 1 ? "update" : "updates"} for ${activeScope}`
    : `Showing all ${visibleEntries.length} ${visibleEntries.length === 1 ? "update" : "updates"}`

  const livePlaybackStatus = playbackText(preview, configuration.volume)

  return (
    <article className="releases-page mx-auto w-full max-w-[640px] px-5 sm:px-6">
      <header>
        <h1 tabIndex={-1} className="text-foreground">
          Releases
        </h1>
        {latest && (
          <p className="mt-1.5 text-muted-foreground">
            Latest update <time dateTime={latest.date}>{latest.dateLabel}</time> · {entries.length}{" "}
            {entries.length === 1 ? "update" : "updates"}
          </p>
        )}
        <p className="mt-4 text-secondary-text">
          Product updates, sound library refinements, core synthesis improvements, and version
          milestones across the Pipiu workspace.
        </p>
        <div className="mt-4">
          <a
            href={SITE_GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            onPointerEnter={onIconHover}
            onClick={(event) => playUi("click", event)}
            className="group inline-flex w-fit items-center gap-1 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            View repository on GitHub
            <ArrowUpRight
              className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </a>
        </div>
      </header>

      <Collapsible
        open={packagesOpen}
        onOpenChange={handlePackagesOpenChange}
        className="mt-6 rounded-2xl border border-black/[0.06] bg-[#FAFAFA] px-4 py-3"
      >
        <CollapsibleTrigger asChild>
          <button
            ref={packagesTriggerRef}
            type="button"
            className="group flex min-h-9 w-full cursor-pointer items-center justify-between gap-3 text-left text-foreground"
          >
            <span>Workspace packages ({currentWorkspacePackages.length} at 0.1.0)</span>
            <ChevronRight
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform duration-150 motion-reduce:transition-none",
                packagesOpen && "rotate-90",
              )}
              aria-hidden="true"
            />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p className="mt-3 text-secondary-text">
            All five workspace sound packages remain <code>private: true</code> until owner npm
            release authorization.
          </p>
          <div className="mt-3">
            <Table>
              <TableCaption className="sr-only">
                Current Pipiu workspace packages and release status
              </TableCaption>
              <TableHeader className="bg-transparent [&_tr]:border-black/[0.06]">
                <TableRow className="border-black/[0.06] hover:bg-transparent">
                  <TableHead scope="col" className="pl-0 text-muted-foreground">
                    Package
                  </TableHead>
                  <TableHead scope="col" className="text-muted-foreground">
                    Version
                  </TableHead>
                  <TableHead scope="col" className="pr-0 text-muted-foreground">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentWorkspacePackages.map((pkg) => (
                  <TableRow key={pkg.name} className="border-black/[0.06] hover:bg-transparent">
                    <th
                      scope="row"
                      className="py-2.5 pr-3 pl-0 text-left align-middle font-code text-code font-medium text-foreground"
                    >
                      {pkg.name}
                    </th>
                    <TableCell className="py-2.5 align-middle font-code text-code text-secondary-text tabular-nums">
                      {pkg.version}
                    </TableCell>
                    <TableCell className="py-2.5 pr-0 align-middle text-muted-foreground">
                      {pkg.private ? "Private (pre-release)" : "Public"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CollapsibleContent>
      </Collapsible>

      <fieldset className="sounds-filters mt-6 w-full max-w-full min-w-0">
        <legend className="sr-only">Filter updates by area</legend>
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
            {scopeOptions.map(({ value, name, count }) => {
              const active = activeScope === value
              return (
                <label
                  key={value}
                  ref={(node) => {
                    labelRefs.current[value] = node
                  }}
                  onClick={(event) => {
                    if (active && value !== "") {
                      event.preventDefault()
                      setActiveScope("")
                      scrollScopeIntoView(labelRefs.current[""])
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
                    name="release-scope"
                    value={value}
                    checked={active}
                    onChange={(event) => {
                      if (value === activeScope) return
                      setActiveScope(value)
                      scrollScopeIntoView(event.currentTarget.parentElement)
                      playUi(
                        value === "" ? "deselect" : "select",
                        event.currentTarget.parentElement,
                      )
                    }}
                  />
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
        <p className="sr-only" aria-live="polite">
          {filterStatusText}
        </p>
        <p className="sr-only" aria-live="polite">
          {livePlaybackStatus}
        </p>
      </fieldset>

      <div className="mt-8 grid gap-10">
        {visibleEntries.map((release, index) => {
          const isLatest = index === 0 && activeScope === ""
          const isCopied = copiedId === release.id
          const featuredPresets = (release.featuredSounds ?? [])
            .map((soundId) => catalogById.get(soundId))
            .filter((preset): preset is Preset => preset !== undefined)

          return (
            <section
              key={release.id}
              id={release.id}
              aria-labelledby={`${release.id}-title`}
              tabIndex={-1}
              className="grid min-w-0 gap-4 border-t border-black/[0.06] pt-9"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <time dateTime={release.date} className="text-muted-foreground">
                    {release.dateLabel}
                  </time>
                  <span className="inline-flex items-center rounded-full border border-black/[0.07] bg-[#FAFAFA] px-2.5 py-0.5 font-code text-code text-foreground">
                    {release.version}
                  </span>
                  {isLatest ? (
                    <span className="inline-flex items-center rounded-full border border-black/[0.07] bg-[#F3F3F3] px-2.5 py-0.5 font-code text-code text-foreground">
                      Latest
                    </span>
                  ) : (
                    release.status === "beta" && (
                      <span className="inline-flex items-center rounded-full border border-black/[0.07] bg-[#F3F3F3] px-2.5 py-0.5 font-code text-code text-secondary-text">
                        {releaseStatusLabels[release.status]}
                      </span>
                    )
                  )}
                </div>

                <button
                  type="button"
                  onPointerEnter={onIconHover}
                  onClick={(event) => void handleCopyAnchor(release.id, event)}
                  aria-label={
                    isCopied ? `Copied link to ${release.title}` : `Copy link to ${release.title}`
                  }
                  className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-transparent px-2.5 py-1 text-muted-foreground transition-colors duration-150 hover:bg-[#F3F3F3] hover:text-foreground"
                >
                  {isCopied ? (
                    <>
                      <Check className="size-3.5 text-foreground" aria-hidden="true" />
                      <span className="text-foreground">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" aria-hidden="true" />
                      <span>Copy link</span>
                    </>
                  )}
                </button>
              </div>

              <div>
                <h2 id={`${release.id}-title`} className="text-foreground">
                  {release.title}
                </h2>
                <p className="mt-2 text-secondary-text">{release.summary}</p>
              </div>

              {featuredPresets.length > 0 && (
                <div className="rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">Audition updated cues</span>
                    <span className="font-code text-code text-muted-foreground">
                      {featuredPresets.length} {featuredPresets.length === 1 ? "cue" : "cues"}
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {featuredPresets.map((preset) => {
                      const key = `${release.id}:${preset.id}`
                      const isPlaying = activeAuditionKey === key && preview?.state === "playing"
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={isPlaying}
                          aria-label={`Play ${preset.name} (${preset.defaults.duration} ms)`}
                          onPointerEnter={onIconHover}
                          onClick={(event) => handleAuditionSound(release.id, preset.id, event)}
                          className={cn(
                            "home-tile-icon-btn inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border bg-background px-3 py-1.5 text-foreground transition-[border-color,box-shadow,transform] duration-150 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
                            isPlaying
                              ? "border-foreground shadow-[0_2px_5px_rgba(0,0,0,0.06)]"
                              : "border-black/[0.07] hover:border-black/[0.15] hover:shadow-[0_2px_5px_rgba(0,0,0,0.04)]",
                          )}
                        >
                          <span className="home-tile-icon inline-flex items-center justify-center">
                            <SoundIcon
                              id={preset.id}
                              playId={playCounts[key] ?? 0}
                              className="size-4"
                            />
                          </span>
                          <span>{preset.name}</span>
                          <span className="text-muted-foreground tabular-nums">
                            {preset.defaults.duration} ms
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              <ul className="grid gap-2.5">
                {release.changes.map((change) => (
                  <li key={`${change.kind}-${change.title}`} className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex shrink-0 items-center rounded-full border border-black/[0.07] bg-[#FAFAFA] px-2 py-0.5 font-code text-code text-muted-foreground">
                      {releaseChangeKindLabels[change.kind]}
                    </span>
                    <div className="min-w-0 text-secondary-text">
                      <strong className="font-semibold text-foreground">{change.title}:</strong>{" "}
                      <span>{change.detail}</span>
                      {change.code && (
                        <>
                          {" "}
                          <code>{change.code}</code>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              {release.githubUrl && (
                <div>
                  <a
                    href={release.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onPointerEnter={onIconHover}
                    onClick={(event) => playUi("click", event)}
                    className="group inline-flex w-fit items-center gap-1 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
                  >
                    View release notes on GitHub
                    <ArrowUpRight
                      className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              )}
            </section>
          )
        })}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.06] pt-6">
        <Link
          href="/sounds/"
          onNavigate={stop}
          onClick={(event) => playUi("tap", event)}
          className="group inline-flex min-h-9 items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
        >
          Explore all 24 sounds
          <ArrowRight
            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
            aria-hidden="true"
          />
        </Link>

        <button
          type="button"
          onClick={(event) => {
            playUi("back", event)
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
            window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })
          }}
          className="inline-flex min-h-9 cursor-pointer items-center gap-1 text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          Back to top
        </button>
      </div>
    </article>
  )
}
