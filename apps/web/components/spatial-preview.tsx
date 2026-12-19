"use client"

import { memo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import {
  Button,
  Chip,
  InfoTooltip,
  RotateCcw,
  SliderField,
  Surface,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
} from "@pipiu/ui"
import { spatialBounds, spatialDefaults, type Preset, type SpatialOptions } from "@pipiu/core"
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
    help: "Moves the sound left, center, or right relative to the listener.",
  },
  {
    key: "y",
    label: "Vertical",
    step: 0.05,
    format: formatVertical,
    spoken: formatVerticalLabel,
    help: "Raises or lowers the sound's perceived vertical height.",
  },
  {
    key: "distance",
    label: "Distance",
    step: 0.05,
    format: formatPercent,
    spoken: formatPercent,
    help: "Adjusts how near or far away the sound appears.",
  },
  {
    key: "intensity",
    label: "Intensity",
    step: 0.05,
    format: formatPercent,
    spoken: formatPercent,
    help: "Controls how strongly directional audio effects are applied.",
  },
] as const

const quickPositions = [
  { label: "Left", coords: { x: -0.8, y: 0, distance: 0.3, intensity: 0.9 } },
  { label: "Center", coords: { x: 0, y: 0, distance: 0.35, intensity: 0.75 } },
  { label: "Right", coords: { x: 0.8, y: 0, distance: 0.3, intensity: 0.9 } },
  { label: "Near", coords: { x: 0, y: 0.1, distance: 0.1, intensity: 0.85 } },
  { label: "Far", coords: { x: 0, y: 0.25, distance: 0.85, intensity: 0.95 } },
] as const

function snap(value: number, min: number, max: number) {
  const clamped = Math.min(max, Math.max(min, value))
  return Math.round(clamped * 20) / 20
}

export const SpatialPreview = memo(function SpatialPreview({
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
  const [ripple, setRipple] = useState<{ seq: number; left: number; top: number }>({
    seq: 0,
    left: 50,
    top: 50,
  })
  const [resetSpin, setResetSpin] = useState(0)
  const { playUi, onIconHover } = useUiSound()
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    moved: boolean
    rect: DOMRect
  } | null>(null)

  function emitPreview(coords: SpatialOptions) {
    const x = coords.x ?? spatial.x
    const y = coords.y ?? spatial.y
    setRipple((prev) => ({
      seq: prev.seq + 1,
      left: ((x + 1) / 2) * 100,
      top: ((1 - y) / 2) * 100,
    }))
    onPreview(coords)
  }

  function coordsFromRect(rect: DOMRect | undefined, clientX: number, clientY: number) {
    if (!rect || rect.width <= 0 || rect.height <= 0) return { x: spatial.x, y: spatial.y }
    const x = snap(((clientX - rect.left) / rect.width) * 2 - 1, -1, 1)
    const y = snap(1 - ((clientY - rect.top) / rect.height) * 2, -1, 1)
    return { x, y }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (disabled || (event.pointerType === "mouse" && event.button !== 0)) return
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsDragging(true)
    const nextCoords = coordsFromRect(rect, event.clientX, event.clientY)
    const next: SpatialOptions = { ...spatial, ...nextCoords }
    dragRef.current = {
      pointerId: event.pointerId,
      startX: nextCoords.x,
      startY: nextCoords.y,
      moved: false,
      rect,
    }
    onChange(next)
    emitPreview(next)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const nextCoords = coordsFromRect(drag.rect, event.clientX, event.clientY)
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
      const nextCoords = coordsFromRect(drag.rect, event.clientX, event.clientY)
      const next: SpatialOptions = { ...spatial, ...nextCoords }
      onChange(next)
      emitPreview(next)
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
      emitPreview(spatial)
      return
    } else return

    event.preventDefault()
    if (isMove && nextX === spatial.x && nextY === spatial.y) {
      playUi("warning", stageRef.current)
      return
    }
    const next: SpatialOptions = { ...spatial, x: nextX, y: nextY }
    onChange(next)
    emitPreview(next)
  }

  const leftPercent = ((spatial.x + 1) / 2) * 100
  const topPercent = ((1 - spatial.y) / 2) * 100
  const puckScale = 1.12 - spatial.distance * 0.34
  const auraScale = 1.3 + spatial.intensity * 0.9

  return (
    <Surface asChild variant="subtle" padding="md" className="spatial-settings mt-5 grid gap-4">
      <section aria-labelledby="spatial-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5">
            <span className="inline-flex items-center gap-1.5">
              <h2 id="spatial-heading" className="text-foreground">
                Spatial position
              </h2>
              <InfoTooltip
                label="About spatial position"
                content="Shows where the sound is positioned relative to the listener. Drag the pad or use arrow keys to move it."
                align="start"
              />
            </span>
            <span className="text-muted-foreground">{sound.spatial.label}</span>
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="group px-3"
                disabled={disabled || !canReset}
                onPointerEnter={onIconHover}
                onClick={(event) => {
                  setResetSpin((count) => count + 1)
                  onReset()
                  playUi("click", event)
                }}
              >
                <RotateCcw
                  key={resetSpin}
                  className={cn(
                    "size-3.5 transition-transform duration-150 group-hover:-rotate-45 motion-reduce:transition-none motion-reduce:group-hover:rotate-0",
                    resetSpin > 0 && "playground-reset-spin",
                  )}
                  aria-hidden="true"
                />{" "}
                Reset
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              Reset spatial position, distance, and intensity to defaults
            </TooltipContent>
          </Tooltip>
        </div>

        <div
          ref={stageRef}
          role="application"
          aria-roledescription="2D spatial audio pad"
          tabIndex={disabled ? -1 : 0}
          aria-label={`Interactive spatial preview for ${sound.name}. Position ${formatHorizontalLabel(spatial.x)}, ${formatVerticalLabel(spatial.y)}. Drag or use arrow keys to position, press Space to play.`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          className={cn(
            "relative h-[184px] w-full overflow-hidden rounded-xl border border-black/[0.07] bg-background touch-none select-none transition-[border-color] duration-150 focus-visible:border-black/25 sm:h-[196px]",
            disabled
              ? "cursor-not-allowed opacity-50"
              : "cursor-crosshair hover:border-black/[0.15]",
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
            className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 text-muted-foreground"
            aria-hidden="true"
          >
            Up
          </span>
          <span
            className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 text-muted-foreground"
            aria-hidden="true"
          >
            Down
          </span>
          <span
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          >
            Left
          </span>
          <span
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          >
            Right
          </span>

          {ripple.seq > 0 && (
            <span
              key={ripple.seq}
              style={{ transform: `translate3d(${ripple.left}%, ${ripple.top}%, 0)` }}
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
            >
              <span className="spatial-ripple absolute top-0 left-0 size-8 rounded-full border border-black/45" />
            </span>
          )}

          <span
            style={{ transform: `translate3d(${leftPercent}%, ${topPercent}%, 0)` }}
            className={cn(
              "pointer-events-none absolute inset-0 motion-reduce:transition-none",
              isDragging
                ? "transition-none"
                : "transition-transform duration-150 ease-[var(--motion-ease-out)]",
            )}
            aria-hidden="true"
          >
            <span
              style={{
                opacity: 0.08 + spatial.intensity * 0.14,
                transform: `translate(-50%, -50%) scale(${auraScale})`,
              }}
              className={cn(
                "absolute top-0 left-0 size-7 rounded-full border border-foreground/40 motion-reduce:transition-none",
                isDragging
                  ? "transition-none"
                  : "transition-[transform,opacity] duration-150 ease-[var(--motion-ease-out)]",
              )}
            />
            <span
              data-playing={isPlaying ? "true" : undefined}
              style={{ transform: `translate(-50%, -50%) scale(${puckScale})` }}
              className={cn(
                "spatial-puck absolute top-0 left-0 flex size-6 items-center justify-center rounded-full border border-primary bg-primary text-primary-foreground shadow-[0_2px_6px_rgba(0,0,0,0.12)] motion-reduce:transition-none",
                isDragging
                  ? "transition-none"
                  : "transition-transform duration-150 ease-[var(--motion-ease-out)]",
              )}
            >
              <span className="size-2 rounded-full bg-primary-foreground" />
            </span>
          </span>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          Spatial position: {formatHorizontalLabel(spatial.x)}, {formatVerticalLabel(spatial.y)},
          distance {formatPercent(spatial.distance)}, intensity {formatPercent(spatial.intensity)}.
        </p>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Quick spatial presets"
        >
          {quickPositions.map((preset) => {
            const active =
              spatial.x === preset.coords.x &&
              spatial.y === preset.coords.y &&
              spatial.distance === preset.coords.distance &&
              spatial.intensity === preset.coords.intensity
            return (
              <Chip
                key={preset.label}
                variant="surface"
                size="sm"
                disabled={disabled}
                active={active}
                onClick={() => {
                  onChange(preset.coords)
                  emitPreview(preset.coords)
                }}
              >
                {preset.label}
              </Chip>
            )
          })}
        </div>

        <Surface
          variant="default"
          padding="none"
          radius="xl"
          className="grid gap-4 p-4 sm:grid-cols-2 sm:gap-x-6"
        >
          {spatialSliders.map(({ key, label, step, format, spoken, help }) => {
            const [min, max] = spatialBounds[key]
            const value = spatial[key]
            const isModified = value !== spatialDefaults[key]
            const id = `spatial-${key}`
            return (
              <SliderField
                key={key}
                id={id}
                label={label}
                valueDisplay={format(value)}
                modified={isModified}
                tooltip={{ label: `About ${label.toLowerCase()}`, content: help }}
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
            )
          })}
        </Surface>
      </section>
    </Surface>
  )
})
