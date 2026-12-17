"use client"

import { memo, useEffect, useRef, type CSSProperties, type ReactNode, type SVGProps } from "react"
import { getSoundIconDuration, type SoundIconId } from "./timing"

let reducedMotionQuery: MediaQueryList | undefined
function isReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false
  if (!reducedMotionQuery) {
    reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
  }
  return reducedMotionQuery.matches
}

const activeStopCallbacks = new Map<Element, () => void>()
let sharedVisibilityBound = false
let sharedObserver: IntersectionObserver | undefined

function handleDocumentVisibility() {
  if (document.visibilityState !== "hidden") return
  for (const stop of Array.from(activeStopCallbacks.values())) stop()
}

function trackActiveAnimation(el: SVGSVGElement, onStop: () => void): () => void {
  activeStopCallbacks.set(el, onStop)
  if (!sharedVisibilityBound && typeof document !== "undefined") {
    sharedVisibilityBound = true
    document.addEventListener("visibilitychange", handleDocumentVisibility)
  }
  if (!sharedObserver && typeof IntersectionObserver !== "undefined") {
    sharedObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          activeStopCallbacks.get(entry.target)?.()
        }
      }
    })
  }
  sharedObserver?.observe(el)

  return () => {
    activeStopCallbacks.delete(el)
    sharedObserver?.unobserve(el)
  }
}

export interface SoundIconShellProps extends Omit<SVGProps<SVGSVGElement>, "id" | "children"> {
  id: SoundIconId
  artwork: () => ReactNode
  playId?: number
  duration?: number
  animated?: boolean
  title?: string
}

export const SoundIconShell = memo(function SoundIconShell({
  id,
  artwork: Artwork,
  playId = 0,
  duration,
  animated = true,
  title,
  className,
  style,
  ...rest
}: SoundIconShellProps) {
  const visualDuration = getSoundIconDuration(id, duration)
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg || !animated || playId <= 0) return
    if (isReducedMotion() || document.visibilityState === "hidden") {
      delete svg.dataset.animate
      return
    }

    let rafId = 0
    let timerId = 0
    let untrack: (() => void) | undefined

    const stopAnimation = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      if (timerId !== 0) {
        window.clearTimeout(timerId)
        timerId = 0
      }
      untrack?.()
      untrack = undefined
      delete svg.dataset.animate
    }

    const wasAnimating = svg.dataset.animate === "true"
    if (wasAnimating) {
      const animations =
        typeof svg.getAnimations === "function" ? svg.getAnimations({ subtree: true }) : []
      if (animations.length > 0) {
        for (const anim of animations) {
          anim.currentTime = 0
          anim.play()
        }
      } else {
        delete svg.dataset.animate
        rafId = window.requestAnimationFrame(() => {
          rafId = 0
          svg.dataset.animate = "true"
        })
      }
    } else {
      svg.dataset.animate = "true"
    }

    untrack = trackActiveAnimation(svg, stopAnimation)
    timerId = window.setTimeout(stopAnimation, visualDuration + 40)

    return stopAnimation
  }, [animated, id, playId, visualDuration])

  const mergedStyle = style
    ? ({ "--pi-dur": `${visualDuration}ms`, ...style } as CSSProperties)
    : ({ "--pi-dur": `${visualDuration}ms` } as CSSProperties)

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 32 32"
      overflow="visible"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      aria-label={title}
      focusable="false"
      data-icon={id}
      style={mergedStyle}
      className={className ? `pipiu-sound-icon ${className}` : "pipiu-sound-icon"}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      <Artwork />
    </svg>
  )
})
