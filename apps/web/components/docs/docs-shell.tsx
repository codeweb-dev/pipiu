"use client"

import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  ChevronDown,
  Code2,
  FolderOpen,
  List,
  Zap,
  cn,
} from "@pipiu/ui"
import type { Preset } from "pipiu"
import { useUiSound } from "../../hooks/use-ui-sound"
import {
  DOCS_NAVIGATE_EVENT,
  docGroups,
  flatDocItems,
  resolveDocPageId,
  type DocPageId,
  type DocsNavigateDetail,
} from "./navigation"
import { AudioPage, type AudioPageId } from "./pages-audio"
import { FrameworkPage, type FrameworkPageId } from "./pages-frameworks"
import { GettingStartedPage } from "./pages-getting-started"
import { ResourcePage, type ResourcePageId } from "./pages-resources"

const docGroupIcons: Record<string, typeof Zap> = {
  "getting-started": Zap,
  frameworks: Code2,
  audio: AudioLines,
  reference: List,
  project: FolderOpen,
}

function scrollWindowToTop(mode: "auto" | "smooth") {
  const behavior =
    mode === "smooth" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "smooth"
      : "auto"
  window.scrollTo({ top: 0, left: 0, behavior })
}

export function DocsShell({ sounds }: { sounds: readonly Preset[] }) {
  const [activeId, setActiveId] = useState<DocPageId>("introduction")
  const [mobileOpen, setMobileOpen] = useState(false)
  const articleRef = useRef<HTMLElement>(null)
  const { playUi } = useUiSound()

  useEffect(() => {
    let rafId: number | null = null

    function scheduleTopScroll(mode: "auto" | "smooth") {
      scrollWindowToTop(mode)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      rafId = window.requestAnimationFrame(() => {
        rafId = null
        scrollWindowToTop(mode)
      })
    }

    function syncFromLocation(scrollMode: "none" | "auto" | "smooth") {
      const rawHash = window.location.hash
      const nextId: DocPageId = rawHash ? resolveDocPageId(rawHash) : "introduction"
      setActiveId(nextId)
      setMobileOpen(false)
      if (scrollMode !== "none") {
        scheduleTopScroll(scrollMode)
      }
    }

    function handleHashChange() {
      syncFromLocation("smooth")
    }

    function handlePopState() {
      syncFromLocation("auto")
    }

    function handleDocsNavigate(event: Event) {
      const detail = (event as CustomEvent<DocsNavigateDetail>).detail
      if (!detail) return
      setActiveId(detail.pageId)
      setMobileOpen(false)
      const nextUrl = detail.clearHash ? window.location.pathname : `#${detail.pageId}`
      window.history.replaceState(null, "", nextUrl)
      scheduleTopScroll("smooth")
      window.requestAnimationFrame(() => {
        articleRef.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true })
      })
    }

    if (window.location.hash) {
      syncFromLocation("auto")
    }

    window.addEventListener("hashchange", handleHashChange)
    window.addEventListener("popstate", handlePopState)
    window.addEventListener(DOCS_NAVIGATE_EVENT, handleDocsNavigate)
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener("hashchange", handleHashChange)
      window.removeEventListener("popstate", handlePopState)
      window.removeEventListener(DOCS_NAVIGATE_EVENT, handleDocsNavigate)
    }
  }, [])

  function selectPage(id: DocPageId, event?: React.MouseEvent<HTMLElement>) {
    setActiveId(id)
    setMobileOpen(false)
    playUi("tap", event)
    window.history.replaceState(null, "", `#${id}`)
    scrollWindowToTop("smooth")
    window.requestAnimationFrame(() => {
      articleRef.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true })
    })
  }

  const currentIndex = Math.max(
    0,
    flatDocItems.findIndex((item) => item.id === activeId),
  )
  const currentMeta = flatDocItems[currentIndex] ?? flatDocItems[0]!
  const ActiveGroupIcon = docGroupIcons[currentMeta.groupId] ?? FolderOpen
  const prevItem = currentIndex > 0 ? flatDocItems[currentIndex - 1] : undefined
  const nextItem =
    currentIndex < flatDocItems.length - 1 ? flatDocItems[currentIndex + 1] : undefined

  return (
    <div className="docs-page mx-auto w-full max-w-[960px] px-5 sm:px-6">
      <div className="docs-layout">
        <aside className="docs-sidebar sticky top-8 hidden md:block">
          <nav aria-label="Documentation" className="grid gap-5 pr-4">
            {docGroups.map((group) => {
              const GroupIcon = docGroupIcons[group.id] ?? FolderOpen
              return (
                <div key={group.id} className="grid gap-1.5">
                  <div className="flex items-center gap-2 px-2.5 font-semibold text-foreground">
                    <GroupIcon
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span>{group.label}</span>
                  </div>
                  <ul className="grid gap-0.5 pl-6">
                    {group.items.map((item) => {
                      const isCurrent = item.id === activeId
                      return (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            aria-current={isCurrent ? "page" : undefined}
                            onClick={(event) => {
                              event.preventDefault()
                              selectPage(item.id, event)
                            }}
                            className={cn(
                              "flex min-h-9 items-center rounded-lg px-2.5 py-1.5 no-underline transition-[background-color,color] duration-150",
                              isCurrent
                                ? "bg-[#F3F3F3] font-semibold text-foreground"
                                : "text-muted-foreground hover:bg-[#FAFAFA] hover:text-foreground",
                            )}
                          >
                            {item.label}
                          </a>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )
            })}
          </nav>
        </aside>

        <div className="min-w-0">
          <div className="mb-6 md:hidden">
            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="docs-mobile-nav"
              onClick={(event) => {
                const next = !mobileOpen
                setMobileOpen(next)
                playUi(next ? "open" : "close", event)
              }}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-[#FAFAFA] px-4 py-2.5 text-left text-foreground"
            >
              <span className="flex min-w-0 items-center gap-2 truncate">
                <ActiveGroupIcon
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="truncate">
                  <span className="text-muted-foreground">{currentMeta.groupLabel} / </span>
                  <span className="font-semibold text-foreground">{currentMeta.label}</span>
                </span>
              </span>
              <ChevronDown
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform duration-150",
                  mobileOpen && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>

            {mobileOpen && (
              <nav
                id="docs-mobile-nav"
                aria-label="Documentation sections"
                className="mt-2 grid gap-4 rounded-xl border border-black/[0.08] bg-background p-4"
              >
                {docGroups.map((group) => {
                  const GroupIcon = docGroupIcons[group.id] ?? FolderOpen
                  return (
                    <div key={group.id} className="grid gap-1">
                      <div className="flex items-center gap-2 px-2 font-semibold text-foreground">
                        <GroupIcon
                          className="size-4 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <span>{group.label}</span>
                      </div>
                      <ul className="grid gap-0.5 pl-6">
                        {group.items.map((item) => {
                          const isCurrent = item.id === activeId
                          return (
                            <li key={item.id}>
                              <a
                                href={`#${item.id}`}
                                aria-current={isCurrent ? "page" : undefined}
                                onClick={(event) => {
                                  event.preventDefault()
                                  selectPage(item.id, event)
                                }}
                                className={cn(
                                  "flex min-h-9 items-center rounded-lg px-2 py-1.5 no-underline",
                                  isCurrent
                                    ? "bg-[#F3F3F3] font-semibold text-foreground"
                                    : "text-muted-foreground hover:text-foreground",
                                )}
                              >
                                {item.label}
                              </a>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  )
                })}
              </nav>
            )}
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            {currentMeta.groupLabel}: {currentMeta.label}
          </p>

          <article ref={articleRef} className="developer docs-content min-w-0 max-w-[640px]">
            {(activeId === "introduction" ||
              activeId === "installation" ||
              activeId === "quick-start") && (
              <GettingStartedPage
                pageId={activeId}
                sounds={sounds}
                onNavigate={(id) => selectPage(id)}
              />
            )}

            {(activeId === "react" ||
              activeId === "nextjs" ||
              activeId === "vue" ||
              activeId === "nuxt" ||
              activeId === "javascript" ||
              activeId === "typescript" ||
              activeId === "no-build-step") && (
              <FrameworkPage pageId={activeId as FrameworkPageId} />
            )}

            {(activeId === "sound-library" ||
              activeId === "playback" ||
              activeId === "spatial-audio" ||
              activeId === "customization" ||
              activeId === "global-preferences" ||
              activeId === "wav-export") && (
              <AudioPage pageId={activeId as AudioPageId} sounds={sounds} />
            )}

            {(activeId === "api-reference" ||
              activeId === "typescript-types" ||
              activeId === "browser-compatibility" ||
              activeId === "troubleshooting" ||
              activeId === "license" ||
              activeId === "contributing" ||
              activeId === "changelog" ||
              activeId === "github") && <ResourcePage pageId={activeId as ResourcePageId} />}

            <nav aria-label="Documentation pagination" className="mt-12 grid gap-3 sm:grid-cols-2">
              {prevItem ? (
                <a
                  href={`#${prevItem.id}`}
                  onClick={(event) => {
                    event.preventDefault()
                    selectPage(prevItem.id, event)
                  }}
                  className="group flex min-h-14 flex-col justify-center rounded-xl border border-black/[0.07] bg-[#FAFAFA] px-4 py-3 no-underline transition-[border-color,background-color] duration-150 hover:border-black/[0.16] hover:bg-background"
                >
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <ArrowLeft className="size-3.5" aria-hidden="true" />
                    Previous
                  </span>
                  <span className="mt-0.5 font-semibold text-foreground">{prevItem.label}</span>
                </a>
              ) : (
                <div aria-hidden="true" />
              )}

              {nextItem && (
                <a
                  href={`#${nextItem.id}`}
                  onClick={(event) => {
                    event.preventDefault()
                    selectPage(nextItem.id, event)
                  }}
                  className="group flex min-h-14 flex-col items-end justify-center rounded-xl border border-black/[0.07] bg-[#FAFAFA] px-4 py-3 text-right no-underline transition-[border-color,background-color] duration-150 hover:border-black/[0.16] hover:bg-background"
                >
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    Next
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-0.5 font-semibold text-foreground">{nextItem.label}</span>
                </a>
              )}
            </nav>
          </article>
        </div>
      </div>
    </div>
  )
}
