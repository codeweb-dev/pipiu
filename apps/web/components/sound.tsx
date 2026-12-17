"use client"

import Link from "next/link"
import { useState, type CSSProperties, type MouseEvent, type PointerEventHandler } from "react"
import {
  Button,
  IconButton,
  Play,
  SlidersHorizontal,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
} from "@pipiu/ui"
import type { Preview } from "@pipiu/react"
import type { Preset, SoundId } from "@pipiu/core"
import { useUiSound } from "../hooks/use-ui-sound"
import { playCode, playgroundHref } from "../lib/sounds"
import waveforms from "../lib/waveforms.json"
import { SiteCopy } from "./site-copy"
import { SoundIcon } from "./sound-icons"
import { WavDownload } from "./wav-download"

export { SoundIcon } from "./sound-icons"

const soundTileSizeClasses = {
  sm: "size-10",
  md: "size-11",
  lg: "size-12",
} as const

export function SoundTileButton({
  soundId,
  label,
  playId = 0,
  duration,
  size = "sm",
  tooltip,
  disabled,
  dataState,
  describedBy,
  className,
  iconClassName,
  onClick,
  onPointerEnter,
}: {
  soundId: SoundId
  label: string
  playId?: number
  duration?: number
  size?: keyof typeof soundTileSizeClasses
  tooltip?: string
  disabled?: boolean
  dataState?: string
  describedBy?: string
  className?: string
  iconClassName?: string
  onClick: (event: MouseEvent<HTMLButtonElement>) => void
  onPointerEnter?: PointerEventHandler<HTMLButtonElement>
}) {
  const button = (
    <button
      type="button"
      disabled={disabled}
      aria-label={label}
      aria-describedby={describedBy}
      data-state={dataState}
      onPointerEnter={onPointerEnter}
      onClick={onClick}
      className={cn(
        "home-tile-icon-btn relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-black/[0.08] bg-[#FAFAFA] text-foreground shadow-[0_1px_1px_rgba(0,0,0,0.02)] transition-[border-color,box-shadow,transform] duration-150 hover:border-black/[0.16] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100",
        soundTileSizeClasses[size],
        className,
      )}
    >
      <span className="home-tile-icon inline-flex items-center justify-center">
        <SoundIcon
          id={soundId}
          playId={playId}
          duration={duration}
          className={cn(size === "sm" && "size-5", iconClassName)}
        />
      </span>
    </button>
  )

  if (!tooltip) return button

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent sideOffset={6}>{tooltip}</TooltipContent>
    </Tooltip>
  )
}

export function Duration({ sound }: { sound: Preset }) {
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
}

export function Waveform({
  id,
  preview,
  duration,
  bars = waveforms[id].bars,
  position,
  tooltip,
}: {
  id: SoundId
  preview?: Preview
  duration?: number
  bars?: readonly number[]
  position?: number
  tooltip?: string
}) {
  if (!bars?.length) return <small className="wave-missing">Waveform unavailable</small>
  const path = bars
    .map((peak, bin) => {
      const height = Math.max(3, peak * 0.92)
      return `M${bin * 3 + 1.5} ${(100 - height) / 2}v${height}`
    })
    .join("")
  const wave = (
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
  if (!tooltip) return wave
  return (
    <Tooltip>
      <TooltipTrigger asChild>{wave}</TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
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
}

export function SoundStageButton({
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
  onPlay: (event: MouseEvent<HTMLElement>) => void
}) {
  const [playCount, setPlayCount] = useState(0)
  const { playUi, onIconHover } = useUiSound()
  const title = "title-" + sound.id
  const output = "preview-" + sound.id
  const label = playLabel(sound.name, preview)
  const isNotice =
    preview?.state === "muted" ||
    preview?.state === "blocked" ||
    preview?.state === "unavailable" ||
    preview?.state === "interrupted" ||
    preview?.state === "failed" ||
    preview?.state === "disposed"

  function handlePlay(event: MouseEvent<HTMLElement>) {
    setPlayCount((count) => count + 1)
    onPlay(event)
  }

  return (
    <article
      className="card sounds-item group cursor-pointer"
      id={sound.id}
      data-state={preview?.state}
      aria-labelledby={title}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("a, button, pre, input")) return
        handlePlay(event)
      }}
    >
      <SoundTileButton
        soundId={sound.id}
        label={label}
        tooltip={label}
        playId={playCount}
        duration={sound.defaults.duration}
        size="md"
        describedBy={output}
        dataState={preview?.state}
        className="play sounds-tile"
        onPointerEnter={onIconHover}
        onClick={(event) => handlePlay(event)}
      />

      <div className="sounds-identity min-w-0">
        <div className="flex min-w-0 items-center gap-2">
          <h3 id={title} className="truncate font-semibold text-foreground">
            {sound.name}
          </h3>
          {preview?.state === "playing" && (
            <span
              aria-hidden="true"
              className="playground-live-dot size-1.5 shrink-0 rounded-full bg-foreground"
            />
          )}
        </div>
        <p className="mt-0.5 truncate text-muted-foreground">{sound.description}</p>
      </div>

      <div className="sounds-preview min-w-0">
        <Waveform
          id={sound.id}
          preview={preview}
          duration={sound.defaults.duration}
          tooltip="Waveform: a visual representation of the sound's amplitude over time."
        />
        <Duration sound={sound} />
      </div>

      <span
        className={isNotice ? "sounds-status text-muted-foreground" : "sr-only"}
        id={output}
        role="status"
      >
        {status}
      </span>

      <div className="sounds-footer">
        <span className="sounds-category text-muted-foreground">{sound.category}</span>
        <div className="actions">
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                asChild
                size="sm"
                variant="ghost"
                aria-label={`Customize ${sound.name}`}
                className="group/edit edit"
              >
                <Link href={playgroundHref(sound.id)} onClick={(event) => playUi("tap", event)}>
                  <SlidersHorizontal
                    className="size-4 transition-transform duration-150 group-hover/edit:scale-105 motion-reduce:transition-none motion-reduce:group-hover/edit:scale-100"
                    aria-hidden="true"
                  />
                </Link>
              </IconButton>
            </TooltipTrigger>
            <TooltipContent>Customize in Playground</TooltipContent>
          </Tooltip>
          <SiteCopy iconOnly label={`Copy ${sound.name} code`} text={playCode(sound.id)} />
          <WavDownload sound={sound} iconOnly />
        </div>
      </div>
    </article>
  )
}
