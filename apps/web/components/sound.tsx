"use client"

import Link from "next/link"
import type { CSSProperties, MouseEvent } from "react"
import {
  ArrowLeft,
  Bell,
  Bubbles,
  Button,
  CheckCheck,
  CircleCheck,
  CircleX,
  Folder,
  FolderOpen,
  Hand,
  Heart,
  Inbox,
  MessageCircle,
  MousePointer2,
  MousePointerClick,
  MoveHorizontal,
  PartyPopper,
  Play,
  Send,
  SlidersHorizontal,
  Sparkles,
  Square,
  SquareCheck,
  ToggleLeft,
  ToggleRight,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TriangleAlert,
  Trophy,
  buttonVariants,
  cn,
} from "@pipiu/ui"
import type { Preview } from "@pipiu/react"
import type { Preset, SoundId } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import { playCode, playgroundHref } from "../lib/sounds"
import waveforms from "../lib/waveforms.json"
import { SiteCopy } from "./site-copy"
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

export const tileMotion: Record<SoundId, "tap" | "pop" | "nudge" | "shake"> = {
  click: "tap",
  tap: "tap",
  hover: "tap",
  pop: "pop",
  success: "pop",
  error: "shake",
  warning: "shake",
  complete: "pop",
  open: "nudge",
  close: "nudge",
  back: "nudge",
  swipe: "nudge",
  "toggle-on": "tap",
  "toggle-off": "tap",
  select: "tap",
  deselect: "tap",
  sparkle: "pop",
  bubble: "pop",
  heart: "pop",
  achievement: "pop",
  notification: "shake",
  send: "nudge",
  receive: "nudge",
  message: "shake",
}

export function SoundIcon({ id }: { id: SoundId }) {
  const Icon = icons[id]
  return <Icon aria-hidden="true" />
}

export function Duration({ sound }: { sound: Preset }) {
  return (
    <span className="duration text-[12px] leading-4 text-muted-foreground tabular-nums">
      {sound.defaults.duration} ms
    </span>
  )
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
      className="play relative size-10 shrink-0 rounded-full p-0 hover:scale-[1.04] active:scale-[0.94] motion-reduce:hover:scale-100 motion-reduce:active:scale-100"
      variant="default"
      size="icon"
      title={label}
      aria-label={label}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={onPlay}
    >
      <Play className="ml-0.5 size-4 fill-current" aria-hidden="true" />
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
  onPlay: (event: MouseEvent<HTMLElement>) => void
}) {
  const { playUi, onIconHover } = useUiSound()
  const title = "title-" + sound.id
  const output = "preview-" + sound.id
  const label = playLabel(sound.name, preview)
  const isPlaying = preview?.state === "playing"
  const isNotice =
    preview?.state === "muted" ||
    preview?.state === "blocked" ||
    preview?.state === "unavailable" ||
    preview?.state === "interrupted" ||
    preview?.state === "failed" ||
    preview?.state === "disposed"

  return (
    <article
      className={cn("card sounds-item group cursor-pointer")}
      id={sound.id}
      data-state={preview?.state}
      aria-labelledby={title}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("a, button, pre, input")) return
        onPlay(event)
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="secondary"
            size="icon"
            className={cn(
              "play sounds-tile relative size-10 shrink-0 rounded-xl border border-black/[0.07] bg-[#FAFAFA] p-0 text-[#262626] shadow-[0_1px_1px_rgba(0,0,0,0.02)] hover:border-black/[0.13] hover:bg-[#F3F3F3] hover:text-foreground hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] active:scale-[0.93]",
              !isPlaying &&
                "group-hover:border-black/[0.13] group-hover:bg-[#F3F3F3] group-hover:text-foreground",
              isPlaying &&
                "border-primary bg-primary text-primary-foreground shadow-[0_2px_8px_rgba(0,0,0,0.12)] hover:border-primary hover:bg-primary hover:text-primary-foreground",
            )}
            aria-label={label}
            aria-describedby={output}
            data-state={preview?.state}
            data-motion={tileMotion[sound.id]}
            onPointerEnter={onIconHover}
            onClick={(event) => onPlay(event)}
          >
            <span
              key={preview?.request ?? 0}
              className="home-tile-icon inline-flex items-center justify-center"
            >
              <SoundIcon id={sound.id} />
            </span>
          </Button>
        </TooltipTrigger>
        <TooltipContent
          sideOffset={6}
          className="rounded-lg px-2.5 py-1 font-sans text-[12.5px] font-medium shadow-sm"
        >
          {label}
        </TooltipContent>
      </Tooltip>

      <div className="sounds-identity min-w-0">
        <h3
          id={title}
          className="truncate font-sans text-[14.5px] leading-5 font-medium tracking-[-0.012em] text-foreground"
        >
          {sound.name}
        </h3>
        <p className="mt-0.5 truncate font-sans text-[13px] leading-[1.45] tracking-[-0.008em] text-muted-foreground">
          {sound.description}
        </p>
      </div>

      <div className="sounds-preview min-w-0">
        <Waveform id={sound.id} preview={preview} duration={sound.defaults.duration} />
        <Duration sound={sound} />
      </div>

      <span
        className={
          isNotice ? "sounds-status text-[12px] leading-4 text-muted-foreground" : "sr-only"
        }
        id={output}
        role="status"
      >
        {status}
      </span>

      <div className="sounds-footer">
        <span className="sounds-category text-[12px] text-muted-foreground">{sound.category}</span>
        <div className="actions">
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon-sm" }),
                  "group/edit edit rounded-full text-muted-foreground hover:text-foreground",
                )}
                href={playgroundHref(sound.id)}
                aria-label={`Customize ${sound.name}`}
                onPointerEnter={onIconHover}
                onClick={(event) => playUi("tap", event)}
              >
                <SlidersHorizontal
                  className="size-4 transition-transform duration-150 group-hover/edit:scale-105 motion-reduce:transition-none motion-reduce:group-hover/edit:scale-100"
                  aria-hidden="true"
                />
              </Link>
            </TooltipTrigger>
            <TooltipContent>Open in Playground</TooltipContent>
          </Tooltip>
          <SiteCopy iconOnly label={`Copy ${sound.name} code`} text={playCode(sound.id)} />
          <WavDownload sound={sound} iconOnly />
        </div>
      </div>
    </article>
  )
}
