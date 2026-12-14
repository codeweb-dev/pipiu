"use client"

import Link from "next/link"
import {
  Button,
  CodeCopy,
  actionClass,
  Bell,
  ChevronRight,
  MousePointer2,
  Play,
  SlidersHorizontal,
  Sparkles,
  CircleCheck,
} from "@pipiu/ui"
import type { Preview } from "@pipiu/react"
import type { Preset, SoundId } from "pipiu"
import type { CSSProperties } from "react"
import { playCode, playgroundHref } from "../lib/sounds"
import waveforms from "../lib/waveforms.json"
import { WavDownload } from "./wav-download"

const icons = {
  Interaction: MousePointer2,
  Feedback: CircleCheck,
  Navigation: ChevronRight,
  Controls: SlidersHorizontal,
  Delight: Sparkles,
  Communication: Bell,
} satisfies Record<Preset["category"], typeof Play>

export function CategoryIcon({ category }: { category: Preset["category"] }) {
  const Icon = icons[category]
  return <Icon aria-hidden="true" />
}

export function Duration({ sound }: { sound: Preset }) {
  return <span className="duration meta">{sound.defaults.duration} ms</span>
}

export function Waveform({
  id,
  preview,
  duration,
  bars = waveforms[id].bars,
  position,
}: {
  id: SoundId
  preview?: Preview
  duration?: number
  bars?: readonly number[]
  position?: number
}) {
  if (!bars?.length) return <small className="wave-missing">Waveform unavailable</small>
  const path = bars
    .map((peak, bin) => {
      const height = Math.max(3, peak * 0.92)
      return `M${bin * 3 + 1.5} ${(100 - height) / 2}v${height}`
    })
    .join("")
  return (
    <span className="wave" aria-hidden="true">
      <svg viewBox={`0 0 ${bars.length * 3} 100`} preserveAspectRatio="none">
        <path d={path} />
      </svg>
      {position !== undefined ? (
        <span className="playhead positioned" style={{ left: `${position}%` }} />
      ) : (
        preview?.state === "playing" && (
          <span
            className="playhead"
            key={preview.request}
            style={{ "--cue-duration": `${duration}ms` } as CSSProperties}
          />
        )
      )}
    </span>
  )
}

export function playbackText(preview: Preview | undefined, volume: number) {
  switch (preview?.state) {
    case "starting":
      return "Starting preview…"
    case "playing":
      return "Playing"
    case "paused":
      return "Paused"
    case "resuming":
      return "Resuming preview…"
    case "ended":
      return "Finished"
    case "muted":
      return volume === 0 ? "Preview volume is zero" : "Preview muted"
    case "blocked":
      return "Playback was blocked. Try Play again."
    case "unavailable":
      return "Web Audio is unavailable in this browser."
    case "interrupted":
      return "Playback was interrupted. Try Play again."
    case "failed":
    case "disposed":
      return "Playback failed. Try Play again."
    default:
      return ""
  }
}

export function playLabel(name: string, preview: Preview | undefined) {
  const state = preview?.state
  return `${state === "playing" || state === "ended" || state === "starting" ? "Replay" : "Play"} ${name}`
}

export function PlayButton({
  sound,
  preview,
  onPlay,
  describedBy,
  disabled,
}: {
  sound: Preset
  preview?: Preview
  onPlay: () => void
  describedBy?: string
  disabled?: boolean
}) {
  const label = playLabel(sound.name, preview)
  return (
    <Button
      className="play"
      variant="primary"
      title={label}
      aria-label={label}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={onPlay}
    >
      <Play aria-hidden="true" />
    </Button>
  )
}

export function SoundCard({
  sound,
  preview,
  status,
  onPlay,
}: {
  sound: Preset
  preview?: Preview
  status: string
  onPlay: () => void
}) {
  const title = "title-" + sound.id
  const output = "preview-" + sound.id
  return (
    <article className="card" id={sound.id} data-state={preview?.state} aria-labelledby={title}>
      <div className="identity">
        <span className="tile">
          <CategoryIcon category={sound.category} />
        </span>
        <div className="info">
          <div className="between">
            <h3 id={title}>{sound.name}</h3>
            <Duration sound={sound} />
          </div>
          <small>{sound.category}</small>
          <p>{sound.description}</p>
        </div>
      </div>
      <div>
        <div className="transport">
          <PlayButton sound={sound} preview={preview} describedBy={output} onPlay={onPlay} />
          <Waveform id={sound.id} preview={preview} duration={sound.defaults.duration} />
        </div>
        <div className="between">
          <span className="tags">{sound.tags.join(" · ")}</span>
          <span className="status" id={output} role="status">
            {status}
          </span>
        </div>
      </div>
      <div className="actions">
        <Link
          className={actionClass("ghost", "edit")}
          href={playgroundHref(sound.id)}
          aria-label={`Customize ${sound.name}`}
        >
          <SlidersHorizontal aria-hidden="true" /> Customize
        </Link>
        <CodeCopy iconOnly label={`Copy ${sound.name} code`} text={playCode(sound.id)} />
        <WavDownload sound={sound} iconOnly />
      </div>
    </article>
  )
}
