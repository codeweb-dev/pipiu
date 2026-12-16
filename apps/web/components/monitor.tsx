"use client"

import { useEffect, useId, useLayoutEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { usePipiu } from "@pipiu/react"
import {
  Slider,
  Toggle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  Volume2,
  VolumeX,
  cn,
} from "@pipiu/ui"

const storageKey = "pipiu-preview"

function usePreviewPreferences() {
  const {
    configure,
    configuration: { muted, volume },
    stop,
  } = usePipiu()
  const path = usePathname()
  const previous = useRef(path)
  useLayoutEffect(() => {
    if (previous.current === path) return
    previous.current = path
    stop()
    if (!window.location.hash)
      document
        .querySelector<HTMLElement>(path === "/" ? "main" : "main h1")
        ?.focus({ preventScroll: true })
  }, [path, stop])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null")
      if (!saved || typeof saved !== "object") return
      configure({
        ...(typeof saved.muted === "boolean" && { muted: saved.muted }),
        ...(typeof saved.volume === "number" &&
          saved.volume >= 0 &&
          saved.volume <= 1 && { volume: saved.volume }),
      })
    } catch {
      /* Malformed or unavailable storage leaves the core defaults in place. */
    }
  }, [configure])

  function update(nextMuted: boolean, nextVolume: number) {
    configure({ muted: nextMuted, volume: nextVolume })
    try {
      localStorage.setItem(storageKey, JSON.stringify({ muted: nextMuted, volume: nextVolume }))
    } catch {
      /* Listening preferences still apply for this visit. */
    }
  }

  return { muted, volume, update }
}

export function PreviewControls() {
  const { muted, volume, update } = usePreviewPreferences()
  const id = useId()

  const percent = Math.round(volume * 100)
  return (
    <div className="audio-cluster">
      <Tooltip>
        <TooltipTrigger asChild>
          <Toggle
            size="icon"
            className="mute shrink-0"
            aria-label="Mute previews"
            pressed={muted}
            onPressedChange={(next) => update(next, volume)}
          >
            {muted || volume === 0 ? (
              <VolumeX className="size-4" aria-hidden="true" />
            ) : (
              <Volume2 className="size-4" aria-hidden="true" />
            )}
          </Toggle>
        </TooltipTrigger>
        <TooltipContent>{muted ? "Unmute previews" : "Mute previews"}</TooltipContent>
      </Tooltip>
      <div className="monitor">
        <label className="sr-only" htmlFor={id}>
          Preview volume
        </label>
        <Slider
          id={id}
          title={"Preview volume " + percent + "%"}
          min={0}
          max={100}
          value={percent}
          aria-valuetext={muted ? `${percent}% (muted)` : `${percent}%`}
          onChange={(event) => update(muted, event.currentTarget.valueAsNumber / 100)}
        />
        <span aria-hidden="true">{percent}%</span>
      </div>
    </div>
  )
}

export function SoundToggle() {
  const { muted, volume, update } = usePreviewPreferences()
  const soundOn = !muted && volume > 0

  function toggleSound(nextOn: boolean) {
    if (nextOn) {
      update(false, volume > 0 ? volume : 0.4)
    } else {
      update(true, volume)
    }
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Toggle
          variant="outline"
          pressed={soundOn}
          onPressedChange={toggleSound}
          aria-label={soundOn ? "Sound on. Turn sound off" : "Sound off. Turn sound on"}
          className={cn(
            "h-8 rounded-full px-2.5 text-[14.5px] font-medium tracking-[-0.01em] shadow-none transition-[color,background-color,border-color,transform] duration-150 min-[480px]:px-3",
            "border-border bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground",
            "data-[state=on]:border-border data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:hover:bg-muted/60",
          )}
        >
          {soundOn ? (
            <Volume2 className="size-3.5 text-foreground" aria-hidden="true" />
          ) : (
            <VolumeX className="size-3.5 text-muted-foreground" aria-hidden="true" />
          )}
          <span className="hidden min-[480px]:inline">{soundOn ? "Sound on" : "Sound off"}</span>
        </Toggle>
      </TooltipTrigger>
      <TooltipContent sideOffset={6} className="rounded-lg px-2.5 py-1 text-[12.5px]">
        {soundOn ? "Turn sound off" : "Turn sound on"}
      </TooltipContent>
    </Tooltip>
  )
}
