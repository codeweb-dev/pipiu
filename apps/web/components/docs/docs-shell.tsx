"use client"

import dynamic from "next/dynamic"
import { useCallback, useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  ChevronDown,
  Code2,
  FolderOpen,
  IconButton,
  List,
  PageContainer,
  Search,
  Sparkles,
  Surface,
  Zap,
  cn,
} from "@pipiu/ui"
import type { Preset } from "@pipiu/core"
import { useUiSound } from "../../hooks/use-ui-sound"
import { getLoadedDocPage, loadDocPage, prefetchDocPage } from "../../lib/docs-loader"
import { introductionPage } from "../../lib/docs/introduction"
import type { DocPageDefinition } from "../../lib/docs/types"
import { DocPageActions } from "./doc-page-actions"
import { DocPageRenderer } from "./doc-page-renderer"
import { DocsPartnerSpotlight } from "./docs-partner-spotlight"

const loadCommandSearch = () => import("./docs-command-search")
const DocsCommandSearch = dynamic(() => loadCommandSearch().then((mod) => mod.DocsCommandSearch), {
  ssr: false,
})
import {
  DOCS_NAVIGATE_EVENT,
  docGroups,
  flatDocItems,
  formatDocHash,
  parseDocHash,
  type DocPageId,
  type DocsNavigateDetail,
} from "./navigation"

const docGroupIcons: Record<string, typeof Zap> = {
  "getting-started": Zap,
  frameworks: Code2,
  audio: AudioLines,
  guides: Sparkles,
  reference: List,
  project: FolderOpen,
}

function getScrollBehavior(mode: "auto" | "smooth"): ScrollBehavior {
  if (mode === "smooth" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "smooth"
  }
  return "auto"
}

function scrollWindowToTop(mode: "auto" | "smooth") {
  window.scrollTo({ top: 0, left: 0, behavior: getScrollBehavior(mode) })
}

function scrollToSectionElement(sectionId: string, mode: "auto" | "smooth"): boolean {
  const target = document.getElementById(`section-${sectionId}`)
  if (!target) return false
  target.scrollIntoView({ behavior: getScrollBehavior(mode), block: "start" })
  return true
}

export function DocsShell({ sounds }: { sounds: readonly Preset[] }) {
  const [activeId, setActiveId] = useState<DocPageId>("introduction")
  const [loadedPage, setLoadedPage] = useState<DocPageDefinition>(introductionPage)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)

  const articleRef = useRef<HTMLElement>(null)
  const pendingSectionRef = useRef<{ id: string; mode: "auto" | "smooth" } | null>(null)
  const { playUi, onIconHover } = useUiSound()

  useEffect(() => {
    if (getLoadedDocPage(activeId)) return
    let cancelled = false
    void loadDocPage(activeId).then((page) => {
      if (!cancelled) setLoadedPage(page)
    })
    return () => {
      cancelled = true
    }
  }, [activeId])

  const currentIndex = Math.max(
    0,
    flatDocItems.findIndex((item) => item.id === activeId),
  )
  const currentMeta = flatDocItems[currentIndex] ?? flatDocItems[0]!
  const currentPage = getLoadedDocPage(activeId) ?? loadedPage
  const ActiveGroupIcon = docGroupIcons[currentMeta.groupId] ?? FolderOpen
  const prevItem = currentIndex > 0 ? flatDocItems[currentIndex - 1] : undefined
  const nextItem =
    currentIndex < flatDocItems.length - 1 ? flatDocItems[currentIndex + 1] : undefined

  const openCommand = useCallback(
    (event?: React.MouseEvent<HTMLElement>) => {
      setMobileOpen(false)
      setCommandOpen(true)
      playUi("pop", event)
    },
    [playUi],
  )

  const handleCommandOpenChange = useCallback(
    (nextOpen: boolean, options?: { silent?: boolean }) => {
      setCommandOpen(nextOpen)
      if (!nextOpen && !options?.silent) {
        playUi("close")
      }
    },
    [playUi],
  )

  const selectPage = useCallback(
    (
      id: DocPageId,
      event?: React.MouseEvent<HTMLElement>,
      cue: "tap" | "back" | "swipe" = "tap",
      sectionId?: string,
    ) => {
      const samePage = id === activeId
      setActiveId(id)
      setMobileOpen(false)
      playUi(cue, event)

      const nextHash = formatDocHash(id, sectionId)
      window.history.replaceState(null, "", nextHash)

      if (sectionId) {
        if (samePage) {
          scrollToSectionElement(sectionId, "smooth")
        } else {
          pendingSectionRef.current = { id: sectionId, mode: "smooth" }
        }
        return
      }

      pendingSectionRef.current = null
      scrollWindowToTop("smooth")
      window.requestAnimationFrame(() => {
        articleRef.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true })
      })
    },
    [activeId, playUi],
  )

  const selectSection = useCallback(
    (sectionId: string, event?: React.MouseEvent<HTMLElement>) => {
      playUi("tap", event)
      window.history.replaceState(null, "", formatDocHash(activeId, sectionId))
      scrollToSectionElement(sectionId, "smooth")
    },
    [activeId, playUi],
  )

  // Scroll to a deferred section target after page change renders
  useEffect(() => {
    if (currentPage.id !== activeId) return
    const pending = pendingSectionRef.current
    if (!pending) return
    pendingSectionRef.current = null
    const rafId = window.requestAnimationFrame(() => {
      scrollToSectionElement(pending.id, pending.mode)
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [activeId, currentPage.id])

  // Sync URL hash and custom navigation events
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
      if (!rawHash) {
        setActiveId("introduction")
        setMobileOpen(false)
        if (scrollMode !== "none") scheduleTopScroll(scrollMode)
        return
      }
      const { pageId, sectionId } = parseDocHash(rawHash)
      setActiveId(pageId)
      setMobileOpen(false)

      if (sectionId) {
        pendingSectionRef.current = {
          id: sectionId,
          mode: scrollMode === "smooth" ? "smooth" : "auto",
        }
        window.requestAnimationFrame(() => {
          if (scrollToSectionElement(sectionId, scrollMode === "smooth" ? "smooth" : "auto")) {
            pendingSectionRef.current = null
          }
        })
      } else if (scrollMode !== "none") {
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
      const nextUrl = detail.clearHash
        ? window.location.pathname
        : formatDocHash(detail.pageId, detail.sectionId)
      window.history.replaceState(null, "", nextUrl)
      if (detail.sectionId) {
        pendingSectionRef.current = { id: detail.sectionId, mode: "smooth" }
      } else {
        scheduleTopScroll("smooth")
        window.requestAnimationFrame(() => {
          articleRef.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true })
        })
      }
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

  // Keyboard shortcuts (`⌘K` / `Ctrl+K` / `/`) to open Command search dialog
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setMobileOpen(false)
        setCommandOpen((prev) => {
          const next = !prev
          playUi(next ? "pop" : "close")
          return next
        })
        return
      }

      if (
        event.key === "/" &&
        !isTyping &&
        !commandOpen &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault()
        setMobileOpen(false)
        setCommandOpen(true)
        playUi("pop")
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [commandOpen, playUi])

  function renderNavGroups(compact = false) {
    return docGroups.map((group) => {
      const GroupIcon = docGroupIcons[group.id] ?? FolderOpen
      return (
        <div key={group.id} className={compact ? "grid gap-1" : "grid gap-1.5"}>
          <div
            className={cn(
              "flex items-center gap-2 font-semibold text-foreground",
              compact ? "px-2" : "px-2.5",
            )}
          >
            <GroupIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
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
                    onPointerEnter={(event) => {
                      prefetchDocPage(item.id)
                      onIconHover(event)
                    }}
                    onFocus={() => prefetchDocPage(item.id)}
                    onClick={(event) => {
                      event.preventDefault()
                      selectPage(item.id, event)
                    }}
                    className={cn(
                      "flex min-h-9 items-center rounded-lg py-1.5 no-underline transition-[background-color,color] duration-150",
                      compact ? "px-2" : "px-2.5",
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
    })
  }

  return (
    <PageContainer size="lg" className="docs-page">
      <div className="docs-layout">
        <aside className="docs-sidebar sticky top-8 hidden md:block">
          <div className="grid gap-5 p-1 pr-3 pb-8">
            <button
              type="button"
              onPointerEnter={(event) => {
                void loadCommandSearch()
                onIconHover(event)
              }}
              onFocus={() => void loadCommandSearch()}
              onClick={openCommand}
              aria-label="Search documentation (Command+K)"
              className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-black/[0.08] bg-[#FAFAFA] px-3 py-1.5 text-left text-muted-foreground transition-[border-color,background-color,color] duration-150 hover:border-black/[0.15] hover:bg-background hover:text-foreground"
            >
              <span className="inline-flex min-w-0 items-center gap-2 truncate">
                <Search className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Search docs…</span>
              </span>
              <kbd
                aria-hidden="true"
                className="shrink-0 rounded-md border border-black/[0.08] bg-background px-1.5 py-0.5 font-code text-[11px] leading-4 text-muted-foreground"
              >
                ⌘K
              </kbd>
            </button>

            <nav aria-label="Documentation" className="grid gap-5">
              {renderNavGroups(false)}
            </nav>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-6 flex items-center gap-2 md:hidden">
            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="docs-mobile-nav"
              onPointerEnter={onIconHover}
              onClick={(event) => {
                const next = !mobileOpen
                setMobileOpen(next)
                playUi(next ? "open" : "close", event)
              }}
              className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-[#FAFAFA] px-4 py-2.5 text-left text-foreground transition-colors hover:border-black/[0.15]"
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

            <IconButton
              variant="subtle"
              size="lg"
              shape="rounded"
              aria-label="Search documentation"
              onPointerEnter={onIconHover}
              onClick={openCommand}
              className="size-11 shrink-0 rounded-xl border-black/[0.08] bg-[#FAFAFA]"
            >
              <Search className="size-4" aria-hidden="true" />
            </IconButton>
          </div>

          {mobileOpen && (
            <Surface
              asChild
              variant="default"
              padding="none"
              radius="xl"
              className="mb-6 grid grid-cols-1 gap-4 border-black/[0.08] p-4 md:hidden"
            >
              <nav id="docs-mobile-nav" aria-label="Documentation sections">
                {renderNavGroups(true)}
              </nav>
            </Surface>
          )}

          <p className="sr-only" role="status" aria-live="polite">
            {currentMeta.groupLabel}: {currentMeta.label}
          </p>

          <article ref={articleRef} className="developer docs-content min-w-0 max-w-[660px]">
            <DocPageRenderer
              page={currentPage}
              groupLabel={currentMeta.groupLabel}
              sounds={sounds}
              onNavigate={selectPage}
              onSelectSection={selectSection}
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

            <nav
              aria-label="Documentation pagination"
              className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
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
                    onPointerEnter={(event) => {
                      prefetchDocPage(prevItem.id)
                      onIconHover(event)
                    }}
                    onFocus={() => prefetchDocPage(prevItem.id)}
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
                <div aria-hidden="true" className="hidden sm:block" />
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
                    onPointerEnter={(event) => {
                      prefetchDocPage(nextItem.id)
                      onIconHover(event)
                    }}
                    onFocus={() => prefetchDocPage(nextItem.id)}
                    onClick={(event) => {
                      event.preventDefault()
                      selectPage(nextItem.id, event, "swipe")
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

      {commandOpen && (
        <DocsCommandSearch
          open={commandOpen}
          activeId={activeId}
          onOpenChange={handleCommandOpenChange}
          onSelect={(pageId, sectionId, event) => selectPage(pageId, event, "tap", sectionId)}
        />
      )}
    </PageContainer>
  )
}
