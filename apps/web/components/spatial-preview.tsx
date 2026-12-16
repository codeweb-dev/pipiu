"use client"

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { Button, RotateCcw, Slider, cn } from "@pipiu/ui"
import { spatialBounds, type Preset, type SpatialOptions } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import {
  formatHorizontal,
  formatHorizontalLabel,
  formatPercent,
  formatVertical,
  formatVerticalLabel,
} from "../lib/spatial"

export type SpatialValues = {
  x: number
  y: number
  distance: number
  intensity: number
}

const spatialSliders = [
  {
    key: "x",
    label: "Horizontal",
    step: 0.05,
    format: formatHorizontal,
    spoken: formatHorizontalLabel,
  },
  {
    key: "y",
    label: "Vertical",
    step: 0.05,
    format: formatVertical,
    spoken: formatVerticalLabel,
  },
  {
    key: "distance",
    label: "Distance",
    step: 0.05,
    format: formatPercent,
    spoken: formatPercent,
  },
  {
    key: "intensity",
    label: "Intensity",
    step: 0.05,
    format: formatPercent,
    spoken: formatPercent,
  },
] as const

function snap(value: number, min: number, max: number) {
  const clamped = Math.min(max, Math.max(min, value))
  return Math.round(clamped * 20) / 20
}

export function SpatialPreview({
  sound,
  spatial,
  isPlaying,
  disabled,
  canReset,
  onChange,
  onPreview,
  onReset,
}: {
  sound: Preset
  spatial: SpatialValues
  isPlaying: boolean
  disabled?: boolean
  canReset: boolean
  onChange: (next: SpatialOptions) => void
  onPreview: (coords: SpatialOptions) => void
  onReset: () => void
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const { playUi } = useUiSound()
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    moved: boolean
  } | null>(null)

  function coordsFromPointer(clientX: number, clientY: number) {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect || rect.width <= 0 || rect.height <= 0) return { x: spatial.x, y: spatial.y }
    const x = snap(((clientX - rect.left) / rect.width) * 2 - 1, -1, 1)
    const y = snap(1 - ((clientY - rect.top) / rect.height) * 2, -1, 1)
    return { x, y }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (disabled || (event.pointerType === "mouse" && event.button !== 0)) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsDragging(true)
    const nextCoords = coordsFromPointer(event.clientX, event.clientY)
    const next: SpatialOptions = { ...spatial, ...nextCoords }
    dragRef.current = {
      pointerId: event.pointerId,
      startX: nextCoords.x,
      startY: nextCoords.y,
      moved: false,
    }
    onChange(next)
    onPreview(next)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const nextCoords = coordsFromPointer(event.clientX, event.clientY)
    if (nextCoords.x === spatial.x && nextCoords.y === spatial.y) return
    if (
      Math.abs(nextCoords.x - drag.startX) >= 0.08 ||
      Math.abs(nextCoords.y - drag.startY) >= 0.08
    ) {
      drag.moved = true
    }
    onChange({ ...spatial, ...nextCoords })
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    dragRef.current = null
    setIsDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (drag.moved) {
      const nextCoords = coordsFromPointer(event.clientX, event.clientY)
      const next: SpatialOptions = { ...spatial, ...nextCoords }
      onChange(next)
      onPreview(next)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return
    const delta = event.shiftKey ? 0.2 : 0.05
    let nextX = spatial.x
    let nextY = spatial.y
    let isMove = false
    if (event.key === "ArrowLeft") {
      nextX = snap(spatial.x - delta, -1, 1)
      isMove = true
    } else if (event.key === "ArrowRight") {
      nextX = snap(spatial.x + delta, -1, 1)
      isMove = true
    } else if (event.key === "ArrowUp") {
      nextY = snap(spatial.y + delta, -1, 1)
      isMove = true
    } else if (event.key === "ArrowDown") {
      nextY = snap(spatial.y - delta, -1, 1)
      isMove = true
    } else if (event.key === "Home" || event.key === "0") {
      nextX = 0
      nextY = 0
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault()
      onPreview(spatial)
      return
    } else return

    event.preventDefault()
    if (isMove && nextX === spatial.x && nextY === spatial.y) {
      playUi("error", stageRef.current)
      return
    }
    const next: SpatialOptions = { ...spatial, x: nextX, y: nextY }
    onChange(next)
    onPreview(next)
  }

  const leftPercent = ((spatial.x + 1) / 2) * 100
  const topPercent = ((1 - spatial.y) / 2) * 100
  const puckScale = 1.12 - spatial.distance * 0.34

  return (
    <section className="spatial-settings mt-7 grid gap-4" aria-labelledby="spatial-heading">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <h2
            id="spatial-heading"
            className="font-sans text-[15px] font-semibold tracking-[-0.015em] text-foreground"
          >
            Spatial position
          </h2>
          <span className="text-[12.5px] text-muted-foreground">{sound.spatial.label}</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="group h-8 rounded-full px-3 text-[13px] text-muted-foreground hover:bg-[#F3F3F3] hover:text-foreground"
          disabled={disabled || !canReset}
          onClick={(event) => {
            onReset()
            playUi("click", event)
          }}
        >
          <RotateCcw
            className="size-3.5 transition-transform duration-150 group-hover:-rotate-45 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
            aria-hidden="true"
          />{" "}
          Reset
        </Button>
      </div>

      <div
        ref={stageRef}
        role="application"
        tabIndex={disabled ? -1 : 0}
        aria-label={`Interactive spatial preview for ${sound.name}. Position ${formatHorizontalLabel(spatial.x)}, ${formatVerticalLabel(spatial.y)}. Drag or use arrow keys to position, press Space to play.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className={cn(
          "relative h-[184px] w-full overflow-hidden rounded-2xl border border-black/[0.07] bg-[#FAFAFA] touch-none select-none transition-[border-color,background-color] duration-150 focus-visible:border-black/25 sm:h-[196px]",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-crosshair hover:border-black/[0.13]",
        )}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/[0.05]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/[0.05]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 size-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-black/[0.08]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 size-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/[0.05]"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/25 bg-background"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 text-[11px] font-medium tracking-[-0.005em] text-muted-foreground/75"
          aria-hidden="true"
        >
          Up
        </span>
        <span
          className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 text-[11px] font-medium tracking-[-0.005em] text-muted-foreground/75"
          aria-hidden="true"
        >
          Down
        </span>
        <span
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[11px] font-medium tracking-[-0.005em] text-muted-foreground/75"
          aria-hidden="true"
        >
          Left
        </span>
        <span
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] font-medium tracking-[-0.005em] text-muted-foreground/75"
          aria-hidden="true"
        >
          Right
        </span>

        <span
          data-playing={isPlaying ? "true" : undefined}
          style={{
            left: `${leftPercent}%`,
            top: `${topPercent}%`,
            transform: `translate(-50%, -50%) scale(${puckScale})`,
          }}
          className={cn(
            "spatial-puck pointer-events-none absolute flex size-6 items-center justify-center rounded-full border border-primary bg-primary text-primary-foreground shadow-[0_2px_6px_rgba(0,0,0,0.12)] motion-reduce:transition-none",
            isDragging
              ? "transition-none"
              : "transition-[left,top,transform] duration-150 ease-[var(--motion-ease-out)]",
          )}
          aria-hidden="true"
        >
          <span className="size-2 rounded-full bg-primary-foreground" />
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-x-6">
        {spatialSliders.map(({ key, label, step, format, spoken }) => {
          const [min, max] = spatialBounds[key]
          const value = spatial[key]
          const id = `spatial-${key}`
          return (
            <div key={key} className="editor-field grid gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={id} className="text-[13.5px] font-medium text-foreground">
                  {label}
                </label>
                <span
                  className="text-[13px] font-medium text-muted-foreground tabular-nums"
                  aria-hidden="true"
                >
                  {format(value)}
                </span>
              </div>
              <Slider
                id={id}
                min={min}
                max={max}
                step={step}
                value={value}
                disabled={disabled}
                aria-valuetext={spoken(value)}
                onChange={(event) =>
                  onChange({ ...spatial, [key]: event.currentTarget.valueAsNumber })
                }
              />
            </div>
          )
        })}
      </div>
    </section>
  )
}
