"use client"

import Link from "next/link"
import { useEffect, useRef, useState, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, cn } from "@pipiu/ui"
import { catalog, type Preset, type SoundId } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import type { BlogBlock, BlogPost } from "../lib/blog"
import { spatialFromEvent } from "../lib/spatial"
import { DocCodeCard } from "./docs/code-card"
import { playbackText } from "./sound"
import { SoundIcon } from "./sound-icons"

const catalogById = new Map<SoundId, Preset>(catalog.map((preset) => [preset.id, preset]))

export function BlogPostView({
  post,
  previous,
  next,
}: {
  post: BlogPost
  previous?: BlogPost
  next?: BlogPost
}) {
  const [copied, setCopied] = useState(false)
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({})
  const [activeAuditionKey, setActiveAuditionKey] = useState<string>()
  const copyTimerRef = useRef<number | undefined>(undefined)

  const { play, preview, stop, configuration } = usePipiu()
  const { playUi, onIconHover } = useUiSound()

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  async function handleCopyUrl(event: MouseEvent<HTMLButtonElement>) {
    try {
      if (typeof window === "undefined" || !navigator.clipboard?.writeText) {
        playUi("error", event)
        return
      }
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      playUi("success", event)
      if (copyTimerRef.current !== undefined) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
        copyTimerRef.current = undefined
      }, 1600)
    } catch {
      playUi("error", event)
    }
  }

  function handleAuditionSound(
    blockIndex: number,
    soundId: SoundId,
    event: MouseEvent<HTMLButtonElement>,
  ) {
    const key = `${blockIndex}:${soundId}`
    setActiveAuditionKey(key)
    setPlayCounts((counts) => ({ ...counts, [key]: (counts[key] ?? 0) + 1 }))
    void play(soundId, {
      spatial: spatialFromEvent(event, { distance: 0.28, intensity: 0.85 }),
    }).catch(() => {})
  }

  const headings = post.blocks.filter(
    (block): block is Extract<BlogBlock, { type: "heading" }> => block.type === "heading",
  )

  const livePlaybackStatus = playbackText(preview, configuration.volume)

  return (
    <article className="blog-page mx-auto w-full max-w-[640px] px-5 sm:px-6">
      <div className="mb-6">
        <Link
          href="/blog/"
          onNavigate={stop}
          onClick={(event) => playUi("back", event)}
          className="group inline-flex min-h-9 items-center gap-1.5 text-muted-foreground no-underline transition-colors duration-150 hover:text-foreground"
        >
          <ArrowLeft
            className="size-3.5 transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
            aria-hidden="true"
          />
          <span>All articles</span>
        </Link>
      </div>

      <header>
        <div className="flex flex-wrap items-center justify-between gap-2">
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

          <button
            type="button"
            onPointerEnter={onIconHover}
            onClick={(event) => void handleCopyUrl(event)}
            aria-label={copied ? `Copied link to ${post.title}` : `Copy link to ${post.title}`}
            className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-transparent px-2.5 py-1 text-muted-foreground transition-colors duration-150 hover:bg-[#F3F3F3] hover:text-foreground"
          >
            {copied ? (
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

        <h1 tabIndex={-1} className="mt-3 text-foreground">
          {post.title}
        </h1>
        <p className="mt-3 text-secondary-text">{post.excerpt}</p>
        <p className="mt-3 text-muted-foreground">
          By{" "}
          <a
            href={post.author.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => playUi("click", event)}
            className="group inline-flex items-center gap-0.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            {post.author.name}
            <ArrowUpRight
              className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </a>
        </p>
      </header>

      {headings.length > 1 && (
        <nav aria-label="On this page" className="mt-6 flex flex-wrap items-center gap-1.5">
          {headings.map((heading) => (
            <a
              key={heading.id}
              href={`#${heading.id}`}
              onClick={(event) => {
                event.preventDefault()
                playUi("tap", event)
                const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
                document
                  .getElementById(heading.id)
                  ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })
                window.history.replaceState(null, "", `#${heading.id}`)
              }}
              className="inline-flex min-h-9 items-center rounded-full border border-black/[0.06] bg-[#F5F5F5] px-3.5 py-1 text-secondary-text no-underline transition-colors duration-150 hover:border-black/[0.1] hover:bg-[#ECECEC] hover:text-foreground"
            >
              {heading.text}
            </a>
          ))}
        </nav>
      )}

      <p className="sr-only" aria-live="polite">
        {livePlaybackStatus}
      </p>

      <div className="mt-8 grid gap-5">
        {post.blocks.map((block, index) => {
          if (block.type === "paragraph") {
            return (
              <p key={index} className="text-secondary-text">
                {block.text}
              </p>
            )
          }

          if (block.type === "heading") {
            return (
              <h2 key={block.id} id={block.id} tabIndex={-1} className="mt-4 text-foreground">
                {block.text}
              </h2>
            )
          }

          if (block.type === "list") {
            const ListTag = block.ordered ? "ol" : "ul"
            return (
              <ListTag
                key={index}
                className={cn(
                  "grid gap-2.5 pl-5 text-secondary-text",
                  block.ordered ? "list-decimal" : "list-disc",
                )}
              >
                {block.items.map((item) => (
                  <li key={`${item.title ?? ""}-${item.text}`}>
                    {item.title && (
                      <strong className="font-semibold text-foreground">{item.title}:</strong>
                    )}{" "}
                    <span>{item.text}</span>
                    {item.code && (
                      <>
                        {" "}
                        <code>{item.code}</code>
                      </>
                    )}
                  </li>
                ))}
              </ListTag>
            )
          }

          if (block.type === "code") {
            return (
              <div key={index} className="my-1 min-w-0">
                <DocCodeCard title={block.title} text={block.code} label={block.label} />
              </div>
            )
          }

          if (block.type === "callout") {
            return (
              <aside
                key={index}
                className="rounded-2xl border border-black/[0.06] bg-[#FAFAFA] p-4"
              >
                <p className="font-semibold text-foreground">{block.title}</p>
                <p className="mt-1 text-secondary-text">{block.text}</p>
              </aside>
            )
          }

          const presets = block.soundIds
            .map((soundId) => catalogById.get(soundId))
            .filter((preset): preset is Preset => preset !== undefined)

          if (presets.length === 0) return null

          return (
            <section
              key={index}
              aria-label={block.title}
              className="my-1 rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-foreground">{block.title}</span>
                <span className="font-code text-code text-muted-foreground">
                  {presets.length} {presets.length === 1 ? "cue" : "cues"}
                </span>
              </div>
              {block.description && <p className="mt-1 text-secondary-text">{block.description}</p>}
              <div className="mt-2.5 flex flex-wrap gap-2">
                {presets.map((preset) => {
                  const key = `${index}:${preset.id}`
                  const isPlaying = activeAuditionKey === key && preview?.state === "playing"
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={isPlaying}
                      aria-label={`Play ${preset.name} (${preset.defaults.duration} ms)`}
                      onPointerEnter={onIconHover}
                      onClick={(event) => handleAuditionSound(index, preset.id, event)}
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
            </section>
          )
        })}
      </div>

      {(previous || next) && (
        <nav
          aria-label="More articles"
          className="mt-12 grid gap-4 border-t border-black/[0.06] pt-8 sm:grid-cols-2"
        >
          {previous ? (
            <Link
              href={`/blog/${previous.slug}/`}
              onNavigate={stop}
              onClick={(event) => playUi("tap", event)}
              className="group grid gap-1 rounded-2xl border border-black/[0.06] bg-[#FAFAFA] p-4 no-underline transition-colors hover:border-black/[0.14]"
            >
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <ArrowLeft
                  className="size-3.5 transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                  aria-hidden="true"
                />
                Newer article
              </span>
              <span className="font-semibold text-foreground">{previous.title}</span>
            </Link>
          ) : (
            <div className="hidden sm:block" aria-hidden="true" />
          )}

          {next && (
            <Link
              href={`/blog/${next.slug}/`}
              onNavigate={stop}
              onClick={(event) => playUi("tap", event)}
              className="group grid gap-1 rounded-2xl border border-black/[0.06] bg-[#FAFAFA] p-4 no-underline transition-colors hover:border-black/[0.14] sm:text-right"
            >
              <span className="inline-flex items-center gap-1 text-muted-foreground sm:justify-end">
                Older article
                <ArrowRight
                  className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                  aria-hidden="true"
                />
              </span>
              <span className="font-semibold text-foreground">{next.title}</span>
            </Link>
          )}
        </nav>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.06] pt-6">
        <div className="flex flex-wrap items-center gap-5">
          <Link
            href="/blog/"
            onNavigate={stop}
            onClick={(event) => playUi("back", event)}
            className="group inline-flex min-h-9 items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            <ArrowLeft
              className="size-3.5 transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
            All articles
          </Link>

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
        </div>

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
