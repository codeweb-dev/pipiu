import type { CSSProperties } from "react"
import { Button, RotateCcw } from "@pipiu/ui"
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
      <div key={key} className="editor-field">
        <div className="between">
          <label htmlFor={id}>{label}</label>
          <span className="meta" aria-hidden="true">
            {format(value)}
          </span>
        </div>
        <input
          type="range"
          id={id}
          min={min}
          max={max}
          step={Math.abs(steps - Math.round(steps)) < 1e-8 ? step : "any"}
          value={value}
          disabled={!change}
          aria-valuetext={format(value)}
          aria-describedby={id + "-range"}
          style={{ "--range-value": `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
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
    <section className="panel editor-settings" aria-labelledby="settings">
      <div className="between">
        <h2 id="settings">Customize {sound.name}</h2>
        <Button
          variant="secondary"
          disabled={!change || !Object.keys(options).length}
          onClick={() => change?.({})}
        >
          <RotateCcw aria-hidden="true" /> Reset
        </Button>
      </div>
      <div>
        <small>{sound.category}</small>
        <p>{sound.description}</p>
      </div>
      <div className="editor-fields">{basic.map(control)}</div>
      <details>
        <summary>Advanced</summary>
        <div className="editor-fields">
          {shapes && (
            <div className="editor-fields">
              <label htmlFor="editor-waveform">Waveform</label>
              <select
                id="editor-waveform"
                aria-describedby="waveform-help"
                value={options.waveform ?? sound.defaults.waveform ?? ""}
                disabled={!change}
                onChange={(event) => {
                  const waveform = shapes.find((shape) => shape === event.currentTarget.value)
                  const { waveform: previous, ...rest } = options
                  if (waveform !== previous) change?.(waveform ? { ...rest, waveform } : rest)
                }}
              >
                <option value={sound.defaults.waveform ?? ""}>Preset</option>
                {shapes
                  .filter((shape) => shape !== sound.defaults.waveform)
                  .map((shape) => (
                    <option key={shape} value={shape}>
                      {shape === "sine" ? "Sine" : "Triangle"}
                    </option>
                  ))}
              </select>
              <small id="waveform-help">
                Changes the tone’s shape. Sine sounds softer. Triangle adds overtones.
              </small>
            </div>
          )}
          {advanced.map(control)}
          <small>
            Attack is the fade in. Decay settles to the sustain level. Release fades out. The timed
            stages scale to fit each note.
          </small>
        </div>
      </details>
      <small>
        Sound volume changes the code and WAV. Preview volume and mute affect listening here.
      </small>
    </section>
  )
}
