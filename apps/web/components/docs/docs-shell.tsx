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
  PageContainer,
  Surface,
  Zap,
  cn,
} from "@pipiu/ui"
import type { Preset } from "@pipiu/core"
import { useUiSound } from "../../hooks/use-ui-sound"
import { getDocPage } from "../../lib/docs-content"
import { DocPageActions } from "./doc-page-actions"
import { DocPageRenderer } from "./doc-page-renderer"
import { DocsPartnerSpotlight } from "./docs-partner-spotlight"
import {
  DOCS_NAVIGATE_EVENT,
  docGroups,
  flatDocItems,
  resolveDocPageId,
  type DocPageId,
  type DocsNavigateDetail,
} from "./navigation"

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

  function selectPage(
    id: DocPageId,
    event?: React.MouseEvent<HTMLElement>,
    cue: "tap" | "back" = "tap",
  ) {
    setActiveId(id)
    setMobileOpen(false)
    playUi(cue, event)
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
  const currentPage = getDocPage(activeId)
  const ActiveGroupIcon = docGroupIcons[currentMeta.groupId] ?? FolderOpen
  const prevItem = currentIndex > 0 ? flatDocItems[currentIndex - 1] : undefined
  const nextItem =
    currentIndex < flatDocItems.length - 1 ? flatDocItems[currentIndex + 1] : undefined

  return (
    <PageContainer size="lg" className="docs-page">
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
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-[#FAFAFA] px-4 py-2.5 text-left text-foreground transition-colors hover:border-black/[0.15]"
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
              <Surface
                asChild
                variant="default"
                padding="none"
                radius="xl"
                className="mt-2 grid gap-4 border-black/[0.08] p-4"
              >
                <nav id="docs-mobile-nav" aria-label="Documentation sections">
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
              </Surface>
            )}
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            {currentMeta.groupLabel}: {currentMeta.label}
          </p>

          <article ref={articleRef} className="developer docs-content min-w-0 max-w-[640px]">
            <DocPageRenderer
              page={currentPage}
              groupLabel={currentMeta.groupLabel}
              sounds={sounds}
              onNavigate={selectPage}
              actions={
                <DocPageActions
                  key={activeId}
                  pageId={activeId}
                  pageTitle={currentPage.title}
                  prevItem={prevItem}
                  nextItem={nextItem}
                  onNavigate={selectPage}
                  sounds={sounds}
                />
              }
            />

            <nav aria-label="Documentation pagination" className="mt-12 grid gap-3 sm:grid-cols-2">
              {prevItem ? (
                <Surface
                  asChild
                  variant="subtle"
                  padding="bar"
                  radius="xl"
                  className="group flex min-h-14 flex-col justify-center no-underline transition-[border-color,background-color] duration-150 hover:border-black/[0.16] hover:bg-background"
                >
                  <a
                    href={`#${prevItem.id}`}
                    onClick={(event) => {
                      event.preventDefault()
                      selectPage(prevItem.id, event, "back")
                    }}
                  >
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <ArrowLeft className="size-3.5" aria-hidden="true" />
                      Previous
                    </span>
                    <span className="mt-0.5 font-semibold text-foreground">{prevItem.label}</span>
                  </a>
                </Surface>
              ) : (
                <div aria-hidden="true" />
              )}

              {nextItem && (
                <Surface
                  asChild
                  variant="subtle"
                  padding="bar"
                  radius="xl"
                  className="group flex min-h-14 flex-col items-end justify-center text-right no-underline transition-[border-color,background-color] duration-150 hover:border-black/[0.16] hover:bg-background"
                >
                  <a
                    href={`#${nextItem.id}`}
                    onClick={(event) => {
                      event.preventDefault()
                      selectPage(nextItem.id, event, "tap")
                    }}
                  >
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      Next
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </span>
                    <span className="mt-0.5 font-semibold text-foreground">{nextItem.label}</span>
                  </a>
                </Surface>
              )}
            </nav>

            <DocsPartnerSpotlight />
          </article>
        </div>
      </div>
    </PageContainer>
  )
}
