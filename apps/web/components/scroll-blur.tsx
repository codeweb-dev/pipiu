"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

const LAYERS = [0, 1, 2, 3, 4, 5] as const
const FADE_DISTANCE = 48

function applyEdgeStyle(el: HTMLDivElement | null, opacity: number, lastOpacity: number): number {
  if (!el) return lastOpacity
  const rounded = Math.round(opacity * 100) / 100
  if (rounded === lastOpacity) return lastOpacity
  el.style.opacity = String(rounded)
  const visible = rounded > 0
  el.style.visibility = visible ? "visible" : "hidden"
  if (visible) el.dataset.visible = "true"
  else delete el.dataset.visible
  return rounded
}

export function ScrollBlur() {
  const topRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    let frame = 0
    let mountFrame = 0
    let maxScroll = 0
    let hasOverflow = false
    let lastTop = -1
    let lastBottom = -1

    function measureBounds() {
      const docHeight = document.documentElement.scrollHeight
      const viewHeight = window.innerHeight
      maxScroll = Math.max(0, docHeight - viewHeight)
      hasOverflow = maxScroll > 4
    }

    function sync() {
      frame = 0
      const scrollTop = window.scrollY || 0
      const topOpacity = hasOverflow ? Math.min(1, Math.max(0, scrollTop / FADE_DISTANCE)) : 0
      const bottomOpacity = hasOverflow
        ? Math.min(1, Math.max(0, (maxScroll - scrollTop) / FADE_DISTANCE))
        : 0

      lastTop = applyEdgeStyle(topRef.current, topOpacity, lastTop)
      lastBottom = applyEdgeStyle(bottomRef.current, bottomOpacity, lastBottom)
    }

    function scheduleSync() {
      if (frame !== 0) return
      frame = window.requestAnimationFrame(sync)
    }

    function handleResize() {
      measureBounds()
      scheduleSync()
    }

    measureBounds()
    sync()
    mountFrame = window.requestAnimationFrame(() => {
      measureBounds()
      sync()
    })

    window.addEventListener("scroll", scheduleSync, { passive: true })
    window.addEventListener("resize", handleResize, { passive: true })

    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null
    observer?.observe(document.body)

    return () => {
      window.removeEventListener("scroll", scheduleSync)
      window.removeEventListener("resize", handleResize)
      observer?.disconnect()
      if (frame !== 0) window.cancelAnimationFrame(frame)
      if (mountFrame !== 0) window.cancelAnimationFrame(mountFrame)
    }
  }, [pathname])

  return (
    <>
      <div
        ref={topRef}
        className="viewport-blur viewport-blur-top"
        style={{ opacity: 0, visibility: "hidden" }}
        aria-hidden="true"
      >
        {LAYERS.map((layer) => (
          <div key={layer} className="viewport-blur-layer" />
        ))}
      </div>
      <div
        ref={bottomRef}
        className="viewport-blur viewport-blur-bottom"
        style={{ opacity: 0, visibility: "hidden" }}
        aria-hidden="true"
      >
        {LAYERS.map((layer) => (
          <div key={layer} className="viewport-blur-layer" />
        ))}
      </div>
    </>
  )
}
