"use client"

import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import { usePipiu } from "@pipiu/react"
import { ArrowRight, cn } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { countPostLiveCues, getBlogTopics, type BlogPost } from "../lib/blog"

export function BlogIndexView({ posts }: { posts: readonly BlogPost[] }) {
  const [activeTopic, setActiveTopic] = useState("")
  const [fade, setFade] = useState({ left: false, right: true })
  const [indicator, setIndicator] = useState<{
    left: number
    width: number
    animated: boolean
  } | null>(null)

  const railRef = useRef<HTMLDivElement>(null)
  const labelRefs = useRef<Record<string, HTMLLabelElement | null>>({})
  const mountedRef = useRef(false)

  const { stop } = usePipiu()
  const { playUi } = useUiSound()

  const topics = getBlogTopics(posts)
  const topicOptions = ["", ...topics].map((value) => ({
    value,
    name: value || "All",
    count: posts.filter((post) => !value || post.topic === value).length,
  }))

  const visiblePosts = activeTopic ? posts.filter((post) => post.topic === activeTopic) : posts
  const latest = posts[0]

  const syncFade = useCallback(() => {
    const rail = railRef.current
    if (!rail) return
    const left = rail.scrollLeft > 4
    const right = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4
    setFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }))
  }, [])

  const syncIndicator = useCallback(
    (animated: boolean) => {
      const el = labelRefs.current[activeTopic]
      if (!el) return
      const left = el.offsetLeft
      const width = el.offsetWidth
      setIndicator((prev) =>
        prev && prev.left === left && prev.width === width ? prev : { left, width, animated },
      )
    },
    [activeTopic],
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

  function scrollTopicIntoView(element?: HTMLElement | null) {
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

  const filterStatusText = activeTopic
    ? `Showing ${visiblePosts.length} ${visiblePosts.length === 1 ? "article" : "articles"} in ${activeTopic}`
    : `Showing all ${visiblePosts.length} ${visiblePosts.length === 1 ? "article" : "articles"}`

  return (
    <article className="blog-page mx-auto w-full max-w-[640px] px-5 sm:px-6">
      <header>
        <h1 tabIndex={-1} className="text-foreground">
          Blog
        </h1>
        {latest && (
          <p className="mt-1.5 text-muted-foreground">
            Latest article <time dateTime={latest.date}>{latest.dateLabel}</time> · {posts.length}{" "}
            {posts.length === 1 ? "article" : "articles"}
          </p>
        )}
        <p className="mt-4 text-secondary-text">
          Notes on procedural UI sound design, native Web Audio spatialization, accessible feedback,
          and building tactile interfaces with Pipiu.
        </p>
      </header>

      <fieldset className="sounds-filters mt-6 w-full max-w-full min-w-0">
        <legend className="sr-only">Filter articles by topic</legend>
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
            {topicOptions.map(({ value, name, count }) => {
              const active = activeTopic === value
              return (
                <label
                  key={value}
                  ref={(node) => {
                    labelRefs.current[value] = node
                  }}
                  onClick={(event) => {
                    if (active && value !== "") {
                      event.preventDefault()
                      setActiveTopic("")
                      scrollTopicIntoView(labelRefs.current[""])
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
                    name="blog-topic"
                    value={value}
                    checked={active}
                    onChange={(event) => {
                      if (value === activeTopic) return
                      setActiveTopic(value)
                      scrollTopicIntoView(event.currentTarget.parentElement)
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
      </fieldset>

      <div className="mt-8 grid">
        {visiblePosts.map((post) => {
          const liveCueCount = countPostLiveCues(post)
          return (
            <section
              key={post.slug}
              aria-labelledby={`post-${post.slug}-title`}
              className="grid min-w-0 gap-3 border-t border-black/[0.06] py-8"
            >
              <div className="flex flex-wrap items-center gap-2">
                <time dateTime={post.date} className="text-muted-foreground">
                  {post.dateLabel}
                </time>
                <span className="text-muted-foreground" aria-hidden="true">
                  ·
                </span>
                <span className="text-muted-foreground tabular-nums">{post.readingTime}</span>
                <span className="inline-flex items-center rounded-full border border-black/[0.07] bg-[#FAFAFA] px-2.5 py-0.5 font-code text-code text-foreground">
                  {post.topic}
                </span>
              </div>

              <h2 id={`post-${post.slug}-title`} className="text-foreground">
                <Link
                  href={`/blog/${post.slug}/`}
                  onNavigate={stop}
                  onClick={(event) => playUi("tap", event)}
                  className="text-foreground no-underline decoration-black/20 underline-offset-4 transition-colors hover:underline hover:decoration-foreground"
                >
                  {post.title}
                </Link>
              </h2>

              <p className="text-secondary-text">{post.excerpt}</p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <Link
                  href={`/blog/${post.slug}/`}
                  onNavigate={stop}
                  onClick={(event) => playUi("tap", event)}
                  className="group inline-flex min-h-9 items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
                >
                  Read article
                  <ArrowRight
                    className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                    aria-hidden="true"
                  />
                </Link>
                {liveCueCount > 0 && (
                  <span className="font-code text-code text-muted-foreground tabular-nums">
                    {liveCueCount} live {liveCueCount === 1 ? "cue" : "cues"}
                  </span>
                )}
              </div>
            </section>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.06] pt-6">
        <Link
          href="/releases/"
          onNavigate={stop}
          onClick={(event) => playUi("tap", event)}
          className="group inline-flex min-h-9 items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
        >
          View release notes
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
