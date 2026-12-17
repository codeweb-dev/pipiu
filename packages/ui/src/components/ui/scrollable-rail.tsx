"use client"

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react"
import { cn } from "../../lib/utils"

export interface ScrollableRailHandle {
  scrollElementIntoView: (element: HTMLElement | null | undefined, padding?: number) => void
  syncFade: () => void
  rail: HTMLDivElement | null
}

const fadeSurfaceClasses = {
  muted: {
    left: "from-[#F3F3F3] via-[#F3F3F3]/80",
    right: "from-[#F3F3F3] via-[#F3F3F3]/80",
  },
  soft: {
    left: "from-[#EFEFEF] via-[#EFEFEF]/85",
    right: "from-[#EFEFEF] via-[#EFEFEF]/85",
  },
  surface: {
    left: "from-background via-background/85",
    right: "from-background via-background/85",
  },
} as const

export function ScrollableRail({
  children,
  fadeTone = "muted",
  className,
  railClassName,
  onResize,
  ref,
}: {
  children: ReactNode
  fadeTone?: keyof typeof fadeSurfaceClasses
  className?: string
  railClassName?: string
  onResize?: () => void
  ref?: Ref<ScrollableRailHandle>
}) {
  const railRef = useRef<HTMLDivElement>(null)
  const [fade, setFade] = useState({ left: false, right: true })

  const syncFade = useCallback(() => {
    const rail = railRef.current
    if (!rail) return
    const left = rail.scrollLeft > 4
    const right = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4
    setFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }))
  }, [])

  const scrollElementIntoView = useCallback(
    (element: HTMLElement | null | undefined, padding = 8) => {
      const rail = railRef.current
      if (!element || !rail) return
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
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
    },
    [],
  )

  useImperativeHandle(
    ref,
    () => ({
      scrollElementIntoView,
      syncFade,
      get rail() {
        return railRef.current
      },
    }),
    [scrollElementIntoView, syncFade],
  )

  useEffect(() => {
    syncFade()
    const rail = railRef.current
    if (!rail || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() => {
      syncFade()
      onResize?.()
    })
    observer.observe(rail)
    return () => observer.disconnect()
  }, [onResize, syncFade])

  const tone = fadeSurfaceClasses[fadeTone]

  return (
    <div data-slot="scrollable-rail" className={cn("relative min-w-0 overflow-clip", className)}>
      <div
        ref={railRef}
        onScroll={syncFade}
        className={cn("sounds-filter-rail flex w-full min-w-0 overflow-x-auto", railClassName)}
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 z-20 w-7 bg-gradient-to-r to-transparent transition-opacity duration-150",
          tone.left,
          fade.left ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 z-20 w-8 bg-gradient-to-l to-transparent transition-opacity duration-150",
          tone.right,
          fade.right ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  )
}
