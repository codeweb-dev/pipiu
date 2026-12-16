"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

const LAYERS = [0, 1, 2, 3, 4, 5] as const
const FADE_DISTANCE = 48

export function ScrollBlur() {
  const topRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    let frame = 0
    let mountFrame = 0

    function sync() {
      frame = 0
      const doc = document.documentElement
      const scrollTop = window.scrollY || doc.scrollTop || 0
      const remainingBottom = doc.scrollHeight - (scrollTop + window.innerHeight)
      const hasOverflow = doc.scrollHeight > window.innerHeight + 4
      const topOpacity = hasOverflow ? Math.min(1, Math.max(0, scrollTop / FADE_DISTANCE)) : 0
      const bottomOpacity = hasOverflow
        ? Math.min(1, Math.max(0, remainingBottom / FADE_DISTANCE))
        : 0

      if (topRef.current) {
        topRef.current.style.opacity = topOpacity.toFixed(3)
      }
      if (bottomRef.current) {
        bottomRef.current.style.opacity = bottomOpacity.toFixed(3)
      }
    }

    function scheduleSync() {
      if (frame !== 0) return
      frame = window.requestAnimationFrame(sync)
    }

    sync()
    mountFrame = window.requestAnimationFrame(sync)

    window.addEventListener("scroll", scheduleSync, { passive: true })
    window.addEventListener("resize", scheduleSync, { passive: true })

    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleSync) : null
    observer?.observe(document.body)

    return () => {
      window.removeEventListener("scroll", scheduleSync)
      window.removeEventListener("resize", scheduleSync)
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
        style={{ opacity: 0 }}
        aria-hidden="true"
      >
        {LAYERS.map((layer) => (
          <div key={layer} className="viewport-blur-layer" />
        ))}
      </div>
      <div
        ref={bottomRef}
        className="viewport-blur viewport-blur-bottom"
        style={{ opacity: 0 }}
        aria-hidden="true"
      >
        {LAYERS.map((layer) => (
          <div key={layer} className="viewport-blur-layer" />
        ))}
      </div>
    </>
  )
}
