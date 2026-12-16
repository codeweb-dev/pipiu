"use client"

import { useRef, useState } from "react"
import {
  Button,
  ChevronRight,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  RotateCcw,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
} from "@pipiu/ui"
import type { Preset, SoundOptions } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"

const fields = {
  volume: { label: "Sound volume", step: 0.01, unit: "%" },
  pitch: { label: "Pitch", step: 0.05, unit: "×" },
  duration: { label: "Duration", step: 5, unit: " ms" },
  attack: { label: "Attack", step: 1, unit: " ms" },
  decay: { label: "Decay", step: 1, unit: " ms" },
  sustain: { label: "Sustain", step: 0.01, unit: "%" },
  release: { label: "Release", step: 1, unit: " ms" },
} as const
const basic = ["volume", "pitch", "duration"] as const
const advanced = ["attack", "decay", "sustain", "release"] as const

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
  const { playUi } = useUiSound()
  const advancedTriggerRef = useRef<HTMLButtonElement>(null)
  const waveformTriggerRef = useRef<HTMLButtonElement>(null)
  const waveformJustSelectedRef = useRef(false)

  function control(key: keyof typeof fields) {
    const bounds = sound.parameters[key]
    if (!bounds) return null
    const [min, max] = bounds
    const value = options[key] ?? sound.defaults[key]
    const { label, step, unit } = fields[key]
    const steps = (value - min) / step
    const format = (number: number) =>
      (unit === "%" ? Number((number * 100).toFixed(2)) : number) + unit
    const id = "editor-" + key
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
  const presetValue = sound.defaults.waveform ?? "preset"
  return (
    <section className="editor-settings mt-7 grid gap-4" aria-labelledby="settings">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="settings"
          className="font-sans text-[15px] font-semibold tracking-[-0.015em] text-foreground"
        >
          Customize {sound.name}
        </h2>
        <Button
          variant="ghost"
          size="sm"
          className="group h-8 rounded-full px-3 text-[13px] text-muted-foreground hover:bg-[#F3F3F3] hover:text-foreground"
          disabled={!change || !Object.keys(options).length}
          onClick={(event) => {
            change?.({})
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

      <div className="grid gap-4">{basic.map(control)}</div>

      <Collapsible
        open={advancedOpen}
        onOpenChange={(nextOpen) => {
          setAdvancedOpen(nextOpen)
          playUi(nextOpen ? "open" : "close", advancedTriggerRef.current)
        }}
        className="border-t border-black/[0.06] pt-3"
      >
        <CollapsibleTrigger asChild>
          <Button
            ref={advancedTriggerRef}
            variant="ghost"
            size="sm"
            className="group -ml-2.5 h-8 rounded-full px-2.5 text-[13.5px] font-medium text-secondary-text hover:bg-[#F3F3F3] hover:text-foreground"
          >
            <ChevronRight
              className="size-4 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-90 motion-reduce:transition-none"
              aria-hidden="true"
            />
            Advanced
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="grid gap-4 pt-3">
          {shapes && (
            <div className="grid gap-2">
              <label
                htmlFor="editor-waveform"
                className="text-[13.5px] font-medium text-foreground"
              >
                Waveform
              </label>
              <Select
                value={options.waveform ?? presetValue}
                disabled={!change}
                onOpenChange={(open) => {
                  if (open) {
                    waveformJustSelectedRef.current = false
                    playUi("open", waveformTriggerRef.current)
                  } else if (!waveformJustSelectedRef.current) {
                    playUi("close", waveformTriggerRef.current)
                  }
                }}
                onValueChange={(value) => {
                  waveformJustSelectedRef.current = true
                  const waveform = shapes.find((shape) => shape === value)
                  const { waveform: previous, ...rest } = options
                  playUi("select", waveformTriggerRef.current)
                  if (waveform !== previous) change?.(waveform ? { ...rest, waveform } : rest)
                }}
              >
                <SelectTrigger
                  ref={waveformTriggerRef}
                  id="editor-waveform"
                  aria-describedby="waveform-help"
                  className="h-9 w-full rounded-xl border-black/[0.08] bg-[#FAFAFA] text-[13.5px] hover:border-black/[0.14]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={presetValue}>Preset</SelectItem>
                  {shapes
                    .filter((shape) => shape !== sound.defaults.waveform)
                    .map((shape) => (
                      <SelectItem key={shape} value={shape}>
                        {shape === "sine" ? "Sine" : "Triangle"}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <small id="waveform-help" className="text-xs text-muted-foreground">
                Sine sounds softer. Triangle sounds brighter.
              </small>
            </div>
          )}
          {advanced.map(control)}
          <small className="text-xs text-muted-foreground">
            Attack fades in. Decay lowers the volume to the sustain level. Release fades out. Each
            note fits these stages into its duration.
          </small>
        </CollapsibleContent>
      </Collapsible>

      <small className="text-xs text-muted-foreground">
        Sound volume changes your WAV and code. Use the speaker at the top to mute previews.
      </small>
    </section>
  )
}
