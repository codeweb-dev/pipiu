"use client"

import Link from "next/link"
import { memo, useState, type MouseEvent } from "react"
import { IconButton, SlidersHorizontal, Tooltip, TooltipContent, TooltipTrigger } from "@pipiu/ui"
import type { Preview } from "@pipiu/react"
import type { Preset, SoundId } from "@pipiu/core"
import { useUiSound } from "../hooks/use-ui-sound"
import { playCode, playgroundHref } from "../lib/sounds"
import { SiteCopy } from "./site-copy"
import { Duration, SoundTileButton, Waveform, playLabel } from "./sound"
import { WavDownload } from "./wav-download"

export const SoundCard = memo(function SoundCard({
  sound,
  preview,
  status,
  onPlay,
}: {
  sound: Preset
  preview?: Preview
  status: string
  onPlay: (soundId: SoundId, event: MouseEvent<HTMLElement>) => void
}) {
  const [playCount, setPlayCount] = useState(0)
  const { playUi } = useUiSound()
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
    onPlay(sound.id, event)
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
        onClick={handlePlay}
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
          <SiteCopy
            iconOnly
            hoverSound={false}
            label={`Copy ${sound.name} code`}
            text={playCode(sound.id)}
          />
          <WavDownload sound={sound} iconOnly />
        </div>
      </div>
    </article>
  )
})
