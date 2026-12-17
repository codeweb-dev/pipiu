"use client"

import { useRef, useState } from "react"
import {
  Button,
  ChevronRight,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  InfoTooltip,
  RotateCcw,
  Slider,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
} from "@pipiu/ui"
import type { Preset, SoundOptions } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"

const fields = {
  volume: {
    label: "Sound volume",
    step: 0.01,
    unit: "%",
    help: "Sets this sound's output volume in exported WAV files and code snippets, separate from the header mute toggle.",
  },
  pitch: {
    label: "Pitch",
    step: 0.05,
    unit: "×",
    help: "Changes how high or low the sound feels by scaling its frequencies.",
  },
  duration: {
    label: "Duration",
    step: 5,
    unit: " ms",
    help: "Controls the total length of the sound in milliseconds, including its fade-out.",
  },
  attack: {
    label: "Attack",
    step: 1,
    unit: " ms",
    help: "Controls how quickly the sound reaches its initial volume.",
  },
  decay: {
    label: "Decay",
    step: 1,
    unit: " ms",
    help: "Controls how quickly the sound decreases after its initial peak.",
  },
  sustain: {
    label: "Sustain",
    step: 0.01,
    unit: "%",
    help: "Sets the steady volume level the sound holds between decay and release.",
  },
  release: {
    label: "Release",
    step: 1,
    unit: " ms",
    help: "Controls how quickly the sound fades out at the end.",
  },
} as const
const basic = ["volume", "pitch", "duration"] as const
const advanced = ["attack", "decay", "sustain", "release"] as const

function buildEnvelopePoints({
  duration,
  attack,
  decay,
  sustain,
  release,
}: {
  duration: number
  attack: number
  decay: number
  sustain: number
  release: number
}) {
  const total = Math.max(10, duration)
  const edge = Math.min(2, total / 4)
  const a = Math.max(0, attack - edge)
  const d = Math.max(0.5, decay)
  const r = Math.max(0, release - edge)
  const scale = Math.min(1, (total - 2 * edge) / (a + d + r))
  const peak = (edge + a * scale) / total
  const hold = peak + (d * scale) / total
  const tail = 1 - (edge + r * scale) / total

  const width = 240
  const padX = 6
  const innerW = width - padX * 2
  const top = 7
  const bottom = 45
  const height = bottom - top

  const mapX = (t: number) => Number((padX + Math.min(1, Math.max(0, t)) * innerW).toFixed(1))
  const mapY = (v: number) => Number((bottom - Math.min(1, Math.max(0, v)) * height).toFixed(1))

  const pts: [number, number][] = [
    [mapX(0), mapY(0)],
    [mapX(peak), mapY(1)],
    [mapX(hold), mapY(sustain)],
  ]
  if (tail - hold > 1e-4) pts.push([mapX(tail), mapY(sustain)])
  pts.push([mapX(1), mapY(0)])

  const line = pts.map(([x, y], idx) => `${idx === 0 ? "M" : "L"}${x} ${y}`).join(" ")
  const area = `${line} L${mapX(1)} ${bottom} L${mapX(0)} ${bottom} Z`
  return { line, area, peakPt: pts[1]!, holdPt: pts[2]! }
}

export function PlaygroundSettings({
  sound,
  options,
  change,
}: {
  sound: Preset
  options: SoundOptions
  change?: (options: SoundOptions) => void
}) {
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [resetSpin, setResetSpin] = useState(0)
  const { playUi } = useUiSound()
  const advancedTriggerRef = useRef<HTMLButtonElement>(null)

  const modifiedCount = Object.keys(options).length

  function control(key: keyof typeof fields) {
    const bounds = sound.parameters[key]
    if (!bounds) return null
    const [min, max] = bounds
    const value = options[key] ?? sound.defaults[key]
    const isModified = options[key] !== undefined && options[key] !== sound.defaults[key]
    const { label, step, unit, help } = fields[key]
    const steps = (value - min) / step
    const format = (number: number) =>
      (unit === "%" ? Number((number * 100).toFixed(2)) : number) + unit
    const id = "editor-" + key
    return (
      <div key={key} className="editor-field grid gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5">
            <label htmlFor={id} className="inline-flex items-center gap-1.5 text-foreground">
              <span>{label}</span>
              {isModified && (
                <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
              )}
            </label>
            <InfoTooltip label={`About ${label.toLowerCase()}`} content={help} align="start" />
          </div>
          <span className="text-muted-foreground tabular-nums" aria-hidden="true">
            {format(value)}
          </span>
        </div>
        <Slider
          id={id}
          min={min}
          max={max}
          step={Math.abs(steps - Math.round(steps)) < 1e-8 ? step : "any"}
          value={value}
          disabled={!change}
          aria-valuetext={format(value)}
          aria-describedby={id + "-range"}
          onChange={(event) => change?.({ ...options, [key]: event.currentTarget.valueAsNumber })}
        />
        <small className="sr-only" id={id + "-range"}>
          {format(min)} to {format(max)}
        </small>
      </div>
    )
  }

  const shapes = sound.parameters.waveform
  const activeShape = options.waveform ?? "preset"
  const envelopeCurve = buildEnvelopePoints({
    duration: options.duration ?? sound.defaults.duration,
    attack: options.attack ?? sound.defaults.attack,
    decay: options.decay ?? sound.defaults.decay,
    sustain: options.sustain ?? sound.defaults.sustain,
    release: options.release ?? sound.defaults.release,
  })

  return (
    <section
      className="editor-settings mt-5 grid gap-4 rounded-2xl border border-black/[0.08] bg-[#FAFAFA] p-4 sm:p-5"
      aria-labelledby="settings"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <h2 id="settings" className="text-foreground">
            Customize {sound.name}
          </h2>
          {modifiedCount > 0 && (
            <span className="selection-reveal text-muted-foreground tabular-nums">
              {modifiedCount} {modifiedCount === 1 ? "edit" : "edits"}
            </span>
          )}
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="group rounded-full px-3 text-muted-foreground hover:bg-[#EFEFEF] hover:text-foreground active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
              disabled={!change || !modifiedCount}
              onClick={(event) => {
                setResetSpin((count) => count + 1)
                change?.({})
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
            Reset volume, pitch, duration, and envelope to preset defaults
          </TooltipContent>
        </Tooltip>
      </div>

      <div className="grid gap-4 rounded-xl border border-black/[0.06] bg-background p-4">
        {basic.map(control)}
      </div>

      <Collapsible
        open={advancedOpen}
        onOpenChange={(nextOpen) => {
          setAdvancedOpen(nextOpen)
          playUi(nextOpen ? "open" : "close", advancedTriggerRef.current)
        }}
        className="pt-1"
      >
        <CollapsibleTrigger asChild>
          <Button
            ref={advancedTriggerRef}
            variant="ghost"
            size="sm"
            className="group -ml-2 rounded-full px-2.5 text-secondary-text hover:bg-[#EFEFEF] hover:text-foreground"
          >
            <ChevronRight
              className="size-4 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-90 motion-reduce:transition-none"
              aria-hidden="true"
            />
            Envelope &amp; waveform
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="playground-reveal grid gap-4 pt-3">
          {shapes && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.06] bg-background px-4 py-3">
              <span className="inline-flex items-center gap-1.5">
                <span id="editor-waveform-label" className="text-foreground">
                  Waveform
                </span>
                <InfoTooltip
                  label="About waveform"
                  content="Changes the tone shape of melodic layers: Sine is smooth, while Triangle adds brighter harmonics."
                  align="start"
                />
              </span>
              <div
                role="group"
                aria-labelledby="editor-waveform-label"
                className="inline-flex items-center rounded-full bg-[#F3F3F3] p-0.5"
              >
                {(
                  [
                    { id: "preset", label: "Preset" },
                    ...shapes
                      .filter((shape) => shape !== sound.defaults.waveform)
                      .map((shape) => ({
                        id: shape,
                        label: shape === "sine" ? "Sine" : "Triangle",
                      })),
                  ] as const
                ).map((item) => {
                  const active = activeShape === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!change}
                      aria-pressed={active}
                      onClick={(event) => {
                        const waveform = shapes.find((shape) => shape === item.id)
                        const { waveform: previous, ...rest } = options
                        playUi("select", event)
                        if (waveform !== previous) change?.(waveform ? { ...rest, waveform } : rest)
                      }}
                      className={cn(
                        "min-h-8 cursor-pointer rounded-full px-3 transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100",
                        active
                          ? "bg-background font-semibold text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-black/[0.06] bg-background p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <span className="text-foreground">Envelope curve</span>
                <InfoTooltip
                  label="About ADSR envelope"
                  content="ADSR (Attack, Decay, Sustain, Release) shapes how the sound's volume rises, holds, and fades over time."
                  align="start"
                />
              </span>
              <span className="text-muted-foreground tabular-nums">ADSR</span>
            </div>
            <svg
              viewBox="0 0 240 52"
              className="h-[52px] w-full overflow-visible"
              aria-hidden="true"
            >
              <line x1="6" y1="45" x2="234" y2="45" stroke="rgba(15,15,15,0.1)" strokeWidth="1" />
              <path d={envelopeCurve.area} fill="rgba(15,15,15,0.05)" />
              <path
                d={envelopeCurve.line}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx={envelopeCurve.peakPt[0]}
                cy={envelopeCurve.peakPt[1]}
                r="2.5"
                fill="currentColor"
              />
              <circle
                cx={envelopeCurve.holdPt[0]}
                cy={envelopeCurve.holdPt[1]}
                r="2.5"
                fill="currentColor"
              />
            </svg>

            <div className="mt-3 grid gap-4 sm:grid-cols-2 sm:gap-x-6">{advanced.map(control)}</div>
          </div>

          <small className="text-muted-foreground">
            Sound volume changes your WAV and code. Use the speaker at the top to mute previews.
          </small>
        </CollapsibleContent>
      </Collapsible>
    </section>
  )
}
