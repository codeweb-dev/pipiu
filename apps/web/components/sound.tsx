"use client"

import Link from "next/link"
import {
  Button,
  CodeCopy,
  actionClass,
  Play,
  SlidersHorizontal,
  MousePointerClick,
  Hand,
  MousePointer2,
  PartyPopper,
  CircleCheck,
  CircleX,
  TriangleAlert,
  CheckCheck,
  FolderOpen,
  Folder,
  ArrowLeft,
  MoveHorizontal,
  ToggleRight,
  ToggleLeft,
  SquareCheck,
  Square,
  Sparkles,
  Bubbles,
  Heart,
  Trophy,
  Bell,
  Send,
  Inbox,
  MessageCircle,
} from "@pipiu/ui"
import type { Preview } from "@pipiu/react"
import type { Preset, SoundId } from "pipiu"
import type { CSSProperties } from "react"
import { playCode, playgroundHref } from "../lib/sounds"
import waveforms from "../lib/waveforms.json"
import { WavDownload } from "./wav-download"

const icons = {
  click: MousePointerClick,
  tap: Hand,
  hover: MousePointer2,
  pop: PartyPopper,
  success: CircleCheck,
  error: CircleX,
  warning: TriangleAlert,
  complete: CheckCheck,
  open: FolderOpen,
  close: Folder,
  back: ArrowLeft,
  swipe: MoveHorizontal,
  "toggle-on": ToggleRight,
  "toggle-off": ToggleLeft,
  select: SquareCheck,
  deselect: Square,
  sparkle: Sparkles,
  bubble: Bubbles,
  heart: Heart,
  achievement: Trophy,
  notification: Bell,
  send: Send,
  receive: Inbox,
  message: MessageCircle,
} satisfies Record<SoundId, typeof Play>

export function SoundIcon({ id }: { id: SoundId }) {
  const Icon = icons[id]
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
          <SoundIcon id={sound.id} />
        </span>
        <div className="info">
          <div className="between">
            <h3 id={title}>{sound.name}</h3>
            <small>{sound.category}</small>
          </div>
          <p>{sound.description}</p>
          <span className="tags">{sound.tags.join(" · ")}</span>
        </div>
      </div>
      <div className="listen">
        <div className="transport">
          <PlayButton sound={sound} preview={preview} describedBy={output} onPlay={onPlay} />
          <Waveform id={sound.id} preview={preview} duration={sound.defaults.duration} />
          <Duration sound={sound} />
        </div>
        <span className="status" id={output} role="status">
          {status}
        </span>
      </div>
      <div className="actions">
        <Link
          className={actionClass("ghost", "edit")}
          href={playgroundHref(sound.id)}
          aria-label={`Customize ${sound.name}`}
          title={`Customize ${sound.name}`}
        >
          <SlidersHorizontal aria-hidden="true" /> <span>Customize</span>
        </Link>
        <CodeCopy iconOnly label={`Copy ${sound.name} code`} text={playCode(sound.id)} />
        <WavDownload sound={sound} iconOnly />
      </div>
    </article>
  )
}
