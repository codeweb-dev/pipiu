"use client"

import {
  memo,
  type CSSProperties,
  type MouseEvent,
  type PointerEventHandler,
  type RefObject,
} from "react"
import { Button, Play, Tooltip, TooltipContent, TooltipTrigger } from "@pipiu/ui"
import type { Preview } from "@pipiu/react"
import type { Preset, SoundId } from "@pipiu/core"
import waveforms from "../lib/waveforms.json"
import { SoundTileButton } from "./sound-tile"

export { SoundIcon } from "./sound-icons"
export { SoundTileButton } from "./sound-tile"

const waveformPathCache = new WeakMap<readonly number[], string>()

function getWaveformPath(bars: readonly number[]): string {
  const cached = waveformPathCache.get(bars)
  if (cached !== undefined) return cached
  let d = ""
  for (let bin = 0; bin < bars.length; bin++) {
    const height = Math.max(3, bars[bin]! * 0.92)
    d += `M${bin * 3 + 1.5} ${(100 - height) / 2}v${height}`
  }
  waveformPathCache.set(bars, d)
  return d
}

export const Duration = memo(function Duration({ sound }: { sound: Preset }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="duration text-muted-foreground tabular-nums">
          {sound.defaults.duration} ms
        </span>
      </TooltipTrigger>
      <TooltipContent>Sound duration: {sound.defaults.duration} milliseconds</TooltipContent>
    </Tooltip>
  )
})

export const Waveform = memo(function Waveform({
  id,
  preview,
  duration,
  bars = waveforms[id].bars,
  position,
  playheadRef,
  showPositionedPlayhead,
  tooltip,
}: {
  id: SoundId
  preview?: Preview
  duration?: number
  bars?: readonly number[]
  position?: number
  playheadRef?: RefObject<HTMLSpanElement | null>
  showPositionedPlayhead?: boolean
  tooltip?: string
}) {
  if (!bars?.length) return <small className="wave-missing">Waveform unavailable</small>
  const path = getWaveformPath(bars)
  const usePositioned = showPositionedPlayhead || position !== undefined

  const wave = (
    <span className="wave" aria-hidden="true">
      <svg viewBox={`0 0 ${bars.length * 3} 100`} preserveAspectRatio="none">
        <path d={path} />
      </svg>
      {usePositioned ? (
        <span
          ref={playheadRef}
          className="playhead positioned"
          style={
            position !== undefined
              ? { transform: `translate3d(${position}%, 0, 0)` }
              : { transform: "translate3d(0%, 0, 0)" }
          }
        />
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
  if (!tooltip) return wave
  return (
    <Tooltip>
      <TooltipTrigger asChild>{wave}</TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  )
})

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

export const PlayButton = memo(function PlayButton({
  sound,
  preview,
  onPlay,
  onPointerEnter,
  describedBy,
  disabled,
}: {
  sound: Preset
  preview?: Preview
  onPlay: (event: MouseEvent<HTMLButtonElement>) => void
  onPointerEnter?: PointerEventHandler<HTMLButtonElement>
  describedBy?: string
  disabled?: boolean
}) {
  const label = playLabel(sound.name, preview)
  const isPlaying = preview?.state === "playing"
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          className="play group/play relative hover:scale-[1.04] active:scale-[0.94] motion-reduce:hover:scale-100"
          variant="default"
          size="icon-lg"
          aria-label={label}
          aria-describedby={describedBy}
          data-playing={isPlaying ? "true" : undefined}
          disabled={disabled}
          onPointerEnter={onPointerEnter}
          onClick={onPlay}
        >
          <Play
            className="ml-0.5 size-4 fill-current transition-transform duration-150 group-active/play:scale-90 motion-reduce:transition-none motion-reduce:group-active/play:scale-100"
            aria-hidden="true"
          />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
})

export const SoundStageButton = memo(function SoundStageButton({
  sound,
  preview,
  playId,
  duration,
  disabled,
  onPlay,
  onPointerEnter,
}: {
  sound: Preset
  preview?: Preview
  playId: number
  duration?: number
  disabled?: boolean
  onPlay: (event: MouseEvent<HTMLButtonElement>) => void
  onPointerEnter?: PointerEventHandler<HTMLButtonElement>
}) {
  const label = playLabel(sound.name, preview)
  return (
    <SoundTileButton
      soundId={sound.id}
      label={label}
      tooltip={label}
      playId={playId}
      duration={duration ?? sound.defaults.duration}
      size="lg"
      disabled={disabled}
      className="studio-stage-icon"
      onPointerEnter={onPointerEnter}
      onClick={onPlay}
    />
  )
})
