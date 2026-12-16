"use client"

import { useState } from "react"
import {
  Badge,
  Button,
  ChevronRight,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  NativeSelect,
  NativeSelectOption,
  RotateCcw,
  Separator,
  Slider,
} from "@pipiu/ui"
import type { Preset, SoundOptions } from "pipiu"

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
          <label htmlFor={id} className="text-sm font-medium text-foreground">
            {label}
          </label>
          <Badge variant="secondary" aria-hidden="true">
            {format(value)}
          </Badge>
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
  return (
    <section className="editor-settings mt-6 grid gap-4 pt-5" aria-labelledby="settings">
      <Separator />
      <div className="flex items-center justify-between gap-3">
        <h2 id="settings" className="text-lg font-semibold tracking-tight text-foreground">
          Customize {sound.name}
        </h2>
        <Button
          variant="outline"
          size="sm"
          className="group"
          disabled={!change || !Object.keys(options).length}
          onClick={() => change?.({})}
        >
          <RotateCcw
            className="size-3.5 transition-transform duration-150 group-hover:-rotate-45 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
            aria-hidden="true"
          />{" "}
          Reset
        </Button>
      </div>

      <div className="grid gap-3">{basic.map(control)}</div>

      <Collapsible
        open={advancedOpen}
        onOpenChange={setAdvancedOpen}
        className="border-t border-border pt-3"
      >
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="group -ml-2 px-2 text-sm font-medium text-foreground"
          >
            <ChevronRight
              className="size-4 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-90 motion-reduce:transition-none"
              aria-hidden="true"
            />
            Advanced
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="grid gap-3 pt-3">
          {shapes && (
            <div className="grid gap-2">
              <label htmlFor="editor-waveform" className="text-sm font-medium text-foreground">
                Waveform
              </label>
              <NativeSelect
                id="editor-waveform"
                wrapperClassName="w-full"
                aria-describedby="waveform-help"
                value={options.waveform ?? sound.defaults.waveform ?? ""}
                disabled={!change}
                onChange={(event) => {
                  const waveform = shapes.find((shape) => shape === event.currentTarget.value)
                  const { waveform: previous, ...rest } = options
                  if (waveform !== previous) change?.(waveform ? { ...rest, waveform } : rest)
                }}
              >
                <NativeSelectOption value={sound.defaults.waveform ?? ""}>
                  Preset
                </NativeSelectOption>
                {shapes
                  .filter((shape) => shape !== sound.defaults.waveform)
                  .map((shape) => (
                    <NativeSelectOption key={shape} value={shape}>
                      {shape === "sine" ? "Sine" : "Triangle"}
                    </NativeSelectOption>
                  ))}
              </NativeSelect>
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
        Sound volume changes your WAV and code. Use the speaker at the top to adjust previews.
      </small>
    </section>
  )
}
