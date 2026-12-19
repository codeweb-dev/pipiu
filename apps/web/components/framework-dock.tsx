"use client"

import { memo, useCallback, useEffect, useRef, useState, type PointerEvent } from "react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, cn } from "@pipiu/ui"
import type { SoundId } from "@pipiu/core"
import { useUiSound } from "../hooks/use-ui-sound"
import { spatialFromEvent } from "../lib/spatial"
import { useWebAudioActions } from "./providers"
import { SoundLink } from "./sound-link"

type FrameworkId = "react" | "nextjs" | "vue" | "nuxt" | "typescript" | "html"

type FrameworkStickerSpec = {
  id: FrameworkId
  name: string
  pkg: string
  cue: SoundId
  pitch: number
  href: string
  tilt: number
}

const stickers: readonly FrameworkStickerSpec[] = [
  {
    id: "react",
    name: "React",
    pkg: "@pipiu/react",
    cue: "click",
    pitch: 1,
    href: "/docs/#react",
    tilt: -5,
  },
  {
    id: "nextjs",
    name: "Next.js",
    pkg: "@pipiu/next",
    cue: "tap",
    pitch: 1.04,
    href: "/docs/#nextjs",
    tilt: 4,
  },
  {
    id: "vue",
    name: "Vue",
    pkg: "@pipiu/vue",
    cue: "pop",
    pitch: 1,
    href: "/docs/#vue",
    tilt: -3,
  },
  {
    id: "nuxt",
    name: "Nuxt",
    pkg: "@pipiu/nuxt",
    cue: "bubble",
    pitch: 1.05,
    href: "/docs/#nuxt",
    tilt: 5,
  },
  {
    id: "typescript",
    name: "TS / JS",
    pkg: "@pipiu/core",
    cue: "select",
    pitch: 1.02,
    href: "/docs/#typescript",
    tilt: -4,
  },
  {
    id: "html",
    name: "HTML",
    pkg: "@pipiu/core/browser",
    cue: "sparkle",
    pitch: 1,
    href: "/docs/#no-build-step",
    tilt: 3,
  },
] as const

const DRAG_THRESHOLD_PX = 4
const DRAG_ELASTIC = 0.18
const SPRING_STIFFNESS = 360
const SPRING_DAMPING = 26

function rubberBand(value: number, min: number, max: number): number {
  if (value < min) return min + (value - min) * DRAG_ELASTIC
  if (value > max) return max + (value - max) * DRAG_ELASTIC
  return value
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

const StickerArtwork = memo(function StickerArtwork({
  id,
  animating,
}: {
  id: FrameworkId
  animating: boolean
}) {
  switch (id) {
    case "react":
      return (
        <svg viewBox="0 0 36 36" className="size-9 overflow-visible" aria-hidden="true">
          <g className={animating ? "fw-anim-react-orbits" : undefined}>
            <ellipse
              cx="18"
              cy="18"
              rx="14"
              ry="5.4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            />
            <ellipse
              cx="18"
              cy="18"
              rx="14"
              ry="5.4"
              transform="rotate(60 18 18)"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            />
            <ellipse
              cx="18"
              cy="18"
              rx="14"
              ry="5.4"
              transform="rotate(120 18 18)"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            />
          </g>
          <circle
            cx="18"
            cy="18"
            r="2.8"
            fill="currentColor"
            className={animating ? "fw-anim-react-core" : undefined}
          />
        </svg>
      )
    case "nextjs":
      return (
        <svg viewBox="0 0 36 36" className="size-9 overflow-visible" aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="currentColor" />
          <g className={animating ? "fw-anim-next-n" : undefined}>
            <path
              d="M12.8 24V12.5L24.2 26.8"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M23.2 12.5V19.6"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        </svg>
      )
    case "vue":
      return (
        <svg viewBox="0 0 36 36" className="size-9 overflow-visible" aria-hidden="true">
          <path
            d="M4.5 7.5L18 30.2L31.5 7.5H26L18 20.8L10 7.5H4.5Z"
            fill="currentColor"
            className={animating ? "fw-anim-vue-outer" : undefined}
          />
          <path
            d="M11.6 7.5L18 18.2L24.4 7.5H20.4L18 11.6L15.6 7.5H11.6Z"
            fill="#737373"
            className={animating ? "fw-anim-vue-inner" : undefined}
          />
        </svg>
      )
    case "nuxt":
      return (
        <svg viewBox="0 0 36 36" className="size-9 overflow-visible" aria-hidden="true">
          <path
            d="M4 27.5L13.8 10.2L23.2 27.5H4Z"
            fill="currentColor"
            className={animating ? "fw-anim-nuxt-left" : undefined}
          />
          <path
            d="M14.8 27.5L22.6 14L31.8 27.5H14.8Z"
            fill="#525252"
            className={animating ? "fw-anim-nuxt-right" : undefined}
          />
        </svg>
      )
    case "typescript":
      return (
        <svg viewBox="0 0 36 36" className="size-9 overflow-visible" aria-hidden="true">
          <g className={animating ? "fw-anim-ts-stamp" : undefined}>
            <rect x="4.5" y="4.5" width="27" height="27" rx="7" fill="currentColor" />
            <path
              d="M10.2 15.6H17.2M13.7 15.6V25"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M25.6 17C25 15.9 23.9 15.4 22.5 15.4C20.8 15.4 19.6 16.3 19.6 17.7C19.6 19.1 20.8 19.7 22.6 20.2C24.4 20.7 25.7 21.4 25.7 23C25.7 24.4 24.4 25.3 22.5 25.3C21 25.3 19.8 24.7 19.2 23.6"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        </svg>
      )
    case "html":
      return (
        <svg viewBox="0 0 36 36" className="size-9 overflow-visible" aria-hidden="true">
          <path
            d="M12.4 11L5.2 18L12.4 25"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={animating ? "fw-anim-html-left" : undefined}
          />
          <path
            d="M20.4 9.8L15.6 26.2"
            fill="none"
            stroke="#525252"
            strokeWidth="2.35"
            strokeLinecap="round"
            className={animating ? "fw-anim-html-slash" : undefined}
          />
          <path
            d="M23.6 11L30.8 18L23.6 25"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={animating ? "fw-anim-html-right" : undefined}
          />
        </svg>
      )
  }
})

const DraggableSticker = memo(function DraggableSticker({
  item,
  stageRef,
  isSelected,
  zIndex,
  resetSignal,
  onSelect,
  onMove,
  onBringToFront,
}: {
  item: FrameworkStickerSpec
  stageRef: React.RefObject<HTMLDivElement | null>
  isSelected: boolean
  zIndex: number
  resetSignal: number
  onSelect: (item: FrameworkStickerSpec, element: HTMLElement | null) => void
  onMove: () => void
  onBringToFront: (id: FrameworkId) => void
}) {
  const { playCue, stop } = useWebAudioActions()
  const { onIconHover } = useUiSound()

  const buttonRef = useRef<HTMLButtonElement>(null)
  const posRef = useRef({ x: 0, y: 0 })
  const springRafRef = useRef(0)
  const dragStateRef = useRef<{
    pointerId: number
    startClientX: number
    startClientY: number
    originX: number
    originY: number
    lastClientX: number
    lastClientY: number
    lastTime: number
    vx: number
    vy: number
    minX: number
    maxX: number
    minY: number
    maxY: number
    dragging: boolean
  } | null>(null)
  const suppressClickRef = useRef(false)

  const [isDragging, setIsDragging] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  const [tipOpen, setTipOpen] = useState(false)
  const [animPulse, setAnimPulse] = useState(0)

  const applyPosition = useCallback((x: number, y: number) => {
    posRef.current.x = x
    posRef.current.y = y
    if (buttonRef.current) {
      buttonRef.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`
    }
  }, [])

  const stopSpring = useCallback(() => {
    if (springRafRef.current !== 0) {
      window.cancelAnimationFrame(springRafRef.current)
      springRafRef.current = 0
    }
  }, [])

  const animateSpringTo = useCallback(
    (targetX: number, targetY: number, initialVx = 0, initialVy = 0) => {
      stopSpring()
      if (prefersReducedMotion()) {
        applyPosition(targetX, targetY)
        return
      }

      let x = posRef.current.x
      let y = posRef.current.y
      let vx = initialVx
      let vy = initialVy
      let lastTs = performance.now()

      const step = (now: number) => {
        const dt = Math.min(0.032, Math.max(0.004, (now - lastTs) / 1000))
        lastTs = now

        const ax = (targetX - x) * SPRING_STIFFNESS - vx * SPRING_DAMPING
        const ay = (targetY - y) * SPRING_STIFFNESS - vy * SPRING_DAMPING
        vx += ax * dt
        vy += ay * dt
        x += vx * dt
        y += vy * dt

        if (
          Math.abs(targetX - x) < 0.25 &&
          Math.abs(targetY - y) < 0.25 &&
          Math.abs(vx) < 2 &&
          Math.abs(vy) < 2
        ) {
          springRafRef.current = 0
          applyPosition(targetX, targetY)
          return
        }

        applyPosition(x, y)
        springRafRef.current = window.requestAnimationFrame(step)
      }

      springRafRef.current = window.requestAnimationFrame(step)
    },
    [applyPosition, stopSpring],
  )

  useEffect(() => {
    return stopSpring
  }, [stopSpring])

  useEffect(() => {
    if (resetSignal === 0) return
    animateSpringTo(0, 0)
  }, [animateSpringTo, resetSignal])

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return
    const button = buttonRef.current
    const stage = stageRef.current
    if (!button || !stage) return

    stopSpring()
    suppressClickRef.current = false
    setIsPressed(true)
    onBringToFront(item.id)

    const stageRect = stage.getBoundingClientRect()
    const btnRect = button.getBoundingClientRect()
    const restLeft = btnRect.left - posRef.current.x
    const restTop = btnRect.top - posRef.current.y

    const minX = stageRect.left - restLeft
    const maxX = stageRect.right - (restLeft + btnRect.width)
    const minY = stageRect.top - restTop
    const maxY = stageRect.bottom - (restTop + btnRect.height)

    button.setPointerCapture(event.pointerId)
    dragStateRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      originX: posRef.current.x,
      originY: posRef.current.y,
      lastClientX: event.clientX,
      lastClientY: event.clientY,
      lastTime: performance.now(),
      vx: 0,
      vy: 0,
      minX: Math.min(minX, maxX),
      maxX: Math.max(minX, maxX),
      minY: Math.min(minY, maxY),
      maxY: Math.max(minY, maxY),
      dragging: false,
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragStateRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    const dx = event.clientX - drag.startClientX
    const dy = event.clientY - drag.startClientY

    if (!drag.dragging) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return
      drag.dragging = true
      suppressClickRef.current = true
      setIsDragging(true)
      setTipOpen(false)
      onMove()
      const spatial = spatialFromEvent(buttonRef.current, { distance: 0.24, intensity: 0.9 })
      stop()
      void playCue("tap", { pitch: 1.12, volume: 0.65, spatial }).catch(() => {})
    }

    const now = performance.now()
    const dt = Math.max(4, now - drag.lastTime) / 1000
    const instVx = (event.clientX - drag.lastClientX) / dt
    const instVy = (event.clientY - drag.lastClientY) / dt
    drag.vx = drag.vx * 0.6 + instVx * 0.4
    drag.vy = drag.vy * 0.6 + instVy * 0.4
    drag.lastClientX = event.clientX
    drag.lastClientY = event.clientY
    drag.lastTime = now

    const rawX = drag.originX + dx
    const rawY = drag.originY + dy
    applyPosition(rubberBand(rawX, drag.minX, drag.maxX), rubberBand(rawY, drag.minY, drag.maxY))
  }

  function finishPointer(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragStateRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    dragStateRef.current = null
    setIsPressed(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    if (!drag.dragging) return
    setIsDragging(false)

    const reduced = prefersReducedMotion()
    const throwX = reduced ? 0 : clamp(drag.vx * 0.12, -80, 80)
    const throwY = reduced ? 0 : clamp(drag.vy * 0.12, -60, 60)
    const targetX = clamp(posRef.current.x + throwX, drag.minX, drag.maxX)
    const targetY = clamp(posRef.current.y + throwY, drag.minY, drag.maxY)
    animateSpringTo(targetX, targetY, clamp(drag.vx, -900, 900), clamp(drag.vy, -900, 900))

    setAnimPulse((count) => count + 1)
    onSelect(item, buttonRef.current)
  }

  const poseTransform = isDragging
    ? "rotate(0deg) scale(1.14)"
    : isPressed
      ? `rotate(${item.tilt}deg) scale(0.94)`
      : `rotate(${item.tilt}deg) scale(1)`

  return (
    <Tooltip open={!isDragging && tipOpen} onOpenChange={setTipOpen}>
      <TooltipTrigger asChild>
        <button
          ref={buttonRef}
          type="button"
          style={{ zIndex }}
          aria-label={`${item.name} (${item.pkg}), click to audition or drag to move`}
          aria-pressed={isSelected}
          data-dragging={isDragging || undefined}
          onPointerEnter={isDragging ? undefined : onIconHover}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishPointer}
          onPointerCancel={finishPointer}
          onClick={() => {
            if (suppressClickRef.current) {
              suppressClickRef.current = false
              return
            }
            setAnimPulse((count) => count + 1)
            onSelect(item, buttonRef.current)
          }}
          className={cn(
            "fw-sticker relative inline-flex size-13 touch-none items-center justify-center rounded-2xl border-0 bg-transparent p-0 text-foreground select-none",
            isDragging ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          <span
            className="inline-flex items-center justify-center transition-transform duration-200 ease-[var(--motion-spring-ease)] motion-reduce:transform-none motion-reduce:transition-none"
            style={{ transform: poseTransform }}
          >
            <span
              key={animPulse}
              className="fw-sticker-art inline-flex items-center justify-center"
            >
              <StickerArtwork id={item.id} animating={animPulse > 0} />
            </span>
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>{item.name}</TooltipContent>
    </Tooltip>
  )
})

export function FrameworkDock() {
  const { playCue, stop } = useWebAudioActions()
  const { playUi, onIconHover } = useUiSound()

  const stageRef = useRef<HTMLDivElement>(null)
  const zCounterRef = useRef(10)

  const [activeId, setActiveId] = useState<FrameworkId>("react")
  const [captionSeq, setCaptionSeq] = useState(0)
  const [hasMoved, setHasMoved] = useState(false)
  const [resetSignal, setResetSignal] = useState(0)
  const [zOrders, setZOrders] = useState<Record<FrameworkId, number>>({
    react: 1,
    nextjs: 2,
    vue: 3,
    nuxt: 4,
    typescript: 5,
    html: 6,
  })

  const active = stickers.find((item) => item.id === activeId) ?? stickers[0]!

  const handleBringToFront = useCallback((id: FrameworkId) => {
    zCounterRef.current += 1
    const nextZ = zCounterRef.current
    setZOrders((prev) => ({ ...prev, [id]: nextZ }))
  }, [])

  const handleMove = useCallback(() => {
    setHasMoved(true)
  }, [])

  const handleSelect = useCallback(
    (item: FrameworkStickerSpec, element: HTMLElement | null) => {
      setActiveId(item.id)
      setCaptionSeq((seq) => seq + 1)
      const spatial = spatialFromEvent(element, { distance: 0.24, intensity: 0.9 })
      stop()
      void playCue(item.cue, { pitch: item.pitch, spatial }).catch(() => {})
    },
    [playCue, stop],
  )

  const handleReset = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      setResetSignal((count) => count + 1)
      setHasMoved(false)
      playUi("back", event)
    },
    [playUi],
  )

  return (
    <div className="flex flex-col">
      <div className="flex flex-col items-center justify-center">
        <TooltipProvider delayDuration={200} skipDelayDuration={250}>
          <div
            ref={stageRef}
            role="group"
            aria-label="Interactive framework stickers"
            className="relative flex min-h-[132px] w-full flex-wrap items-center justify-center gap-5 px-2 py-4 sm:gap-7"
          >
            {stickers.map((item) => (
              <DraggableSticker
                key={item.id}
                item={item}
                stageRef={stageRef}
                isSelected={activeId === item.id}
                zIndex={zOrders[item.id]}
                resetSignal={resetSignal}
                onSelect={handleSelect}
                onMove={handleMove}
                onBringToFront={handleBringToFront}
              />
            ))}
          </div>
        </TooltipProvider>

        <div className="mt-1 flex min-h-6 items-center justify-center gap-3">
          <span
            key={`${active.id}-${captionSeq}`}
            className={cn(
              "font-code text-code text-muted-foreground",
              captionSeq > 0 && "fw-caption-in",
            )}
          >
            {active.pkg}
          </span>
          {hasMoved && (
            <button
              type="button"
              onPointerEnter={onIconHover}
              onClick={handleReset}
              className="cursor-pointer font-code text-code text-muted-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:text-foreground"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-semibold text-foreground">Works with every framework</h3>
          <p className="mt-1.5 text-muted-foreground">
            Zero-dependency core for React, Next.js, Vue, Nuxt, TS, and HTML.
          </p>
        </div>
        <SoundLink
          cue="tap"
          hoverSound
          href={active.href}
          stopOnNavigate
          variant="default"
          arrow="right"
          className="shrink-0"
        >
          {active.name} docs
        </SoundLink>
      </div>
    </div>
  )
}
