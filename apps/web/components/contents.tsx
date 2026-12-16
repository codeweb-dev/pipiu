"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { CircleCheck, SlidersHorizontal, Sparkles, cn } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"

export type DocGroup = {
  id: string
  label: string
  icon: "start" | "customize" | "behavior"
  items: readonly { id: string; label: string }[]
}

const groupIcons = {
  start: Sparkles,
  customize: SlidersHorizontal,
  behavior: CircleCheck,
} as const

export function Contents({
  groups,
  variant = "sidebar",
}: {
  groups: readonly DocGroup[]
  variant?: "sidebar" | "rail"
}) {
  const firstId = groups[0]?.items[0]?.id ?? "overview"
  const [activeId, setActiveId] = useState(firstId)
  const [openGroup, setOpenGroup] = useState(groups[0]?.id ?? "start")
  const [fade, setFade] = useState({ left: false, right: true })
  const railRef = useRef<HTMLDivElement>(null)
  const suppressObserverUntil = useRef(0)
  const { playUi } = useUiSound()

  const syncFade = useCallback(() => {
    const rail = railRef.current
    if (!rail) return
    const left = rail.scrollLeft > 4
    const right = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4
    setFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }))
  }, [])

  useEffect(() => {
    if (variant !== "rail") return
    syncFade()
    const rail = railRef.current
    if (!rail || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(syncFade)
    observer.observe(rail)
    return () => observer.disconnect()
  }, [syncFade, variant])

  useEffect(() => {
    if (variant !== "sidebar") return

    function findGroup(sectionId: string) {
      return groups.find((group) => group.items.some((item) => item.id === sectionId))?.id
    }

    function onHashChange() {
      const hash = window.location.hash.slice(1)
      if (!hash) return
      const group = findGroup(hash)
      if (group) {
        setActiveId(hash)
        setOpenGroup(group)
      }
    }

    onHashChange()
    window.addEventListener("hashchange", onHashChange)

    const elements = groups
      .flatMap((group) => group.items)
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null)

    if (typeof IntersectionObserver === "undefined" || elements.length === 0) {
      return () => window.removeEventListener("hashchange", onHashChange)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < suppressObserverUntil.current) return
        const visible = entries.find((entry) => entry.isIntersecting)
        if (!visible) return
        const id = visible.target.id
        const group = findGroup(id)
        setActiveId(id)
        if (group) setOpenGroup(group)
      },
      { rootMargin: "-15% 0px -65% 0px", threshold: 0 },
    )

    for (const element of elements) observer.observe(element)
    return () => {
      observer.disconnect()
      window.removeEventListener("hashchange", onHashChange)
    }
  }, [groups, variant])

  if (variant === "rail") {
    const allItems = groups.flatMap((group) => group.items)
    return (
      <nav
        aria-label="Documentation sections"
        className="docs-mobile-nav relative mt-5 w-full max-w-full min-w-0 overflow-hidden md:hidden"
      >
        <div
          ref={railRef}
          onScroll={syncFade}
          className="sounds-filter-rail flex w-full min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto py-0.5 pr-14"
        >
          {allItems.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(event) => playUi("tap", event)}
              className="inline-flex h-8 shrink-0 items-center rounded-full border border-black/[0.07] bg-[#F5F5F5] px-3 font-sans text-[13px] font-medium whitespace-nowrap tracking-[-0.008em] text-secondary-text no-underline transition-[color,background-color,border-color,transform] duration-150 hover:border-black/[0.12] hover:bg-[#ECECEC] hover:text-foreground active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              {label}
            </a>
          ))}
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
      </nav>
    )
  }

  return (
    <nav
      aria-label="Documentation"
      id="topics"
      className="docs-sidebar sticky top-10 hidden md:block"
    >
      <div className="space-y-4">
        {groups.map((group) => {
          const Icon = groupIcons[group.icon]
          const isOpen = openGroup === group.id
          const hasActive = group.items.some((item) => item.id === activeId)
          return (
            <div key={group.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={(event) => {
                  const first = group.items[0]
                  suppressObserverUntil.current = Date.now() + 800
                  playUi(isOpen ? "tap" : "open", event)
                  setOpenGroup(group.id)
                  if (first) {
                    setActiveId(first.id)
                    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
                    document
                      .getElementById(first.id)
                      ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })
                    window.history.replaceState(null, "", `#${first.id}`)
                  }
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2.5 py-0.5 text-left font-sans text-[13.5px] tracking-[-0.01em] transition-colors",
                  isOpen || hasActive
                    ? "font-medium text-foreground"
                    : "font-normal text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "size-3.5 shrink-0",
                    isOpen || hasActive ? "text-foreground" : "text-muted-foreground",
                  )}
                  aria-hidden="true"
                />
                <span>{group.label}</span>
              </button>
              {isOpen && (
                <div className="mt-2 ml-[22px] flex flex-col gap-2 border-l border-black/[0.07] pl-2.5">
                  {group.items.map((item) => {
                    const isActive = activeId === item.id
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={(event) => {
                          suppressObserverUntil.current = Date.now() + 800
                          setActiveId(item.id)
                          setOpenGroup(group.id)
                          playUi("tap", event)
                        }}
                        className={cn(
                          "font-sans text-[13.5px] leading-snug tracking-[-0.01em] no-underline transition-colors",
                          isActive
                            ? "font-medium text-foreground"
                            : "font-normal text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {item.label}
                      </a>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </nav>
  )
}
