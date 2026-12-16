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
import { readPreviewPreferences, savePreviewPreferences } from "../lib/spatial"
import { useUiSound } from "../hooks/use-ui-sound"

export function PreviewPreferencesSync() {
  const { configure, stop } = usePipiu()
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
    const saved = readPreviewPreferences()
    if (Object.keys(saved).length) configure(saved)
  }, [configure])

  return null
}

function usePreviewPreferences() {
  const {
    configure,
    configuration: { muted, volume },
  } = usePipiu()

  function update(nextMuted: boolean, nextVolume: number) {
    configure({ muted: nextMuted, volume: nextVolume })
    savePreviewPreferences({ muted: nextMuted, volume: nextVolume })
  }

  return { muted, volume, update }
}

export function PreviewControls() {
  const { muted, volume, update } = usePreviewPreferences()
  const { toggleSound, onIconHover } = useUiSound()
  const muteRef = useRef<HTMLButtonElement>(null)
  const id = useId()

  const percent = Math.round(volume * 100)
  return (
    <div className="audio-cluster">
      <Tooltip>
        <TooltipTrigger asChild>
          <Toggle
            ref={muteRef}
            size="icon"
            className="mute shrink-0"
            aria-label="Mute previews"
            pressed={muted}
            onPointerEnter={onIconHover}
            onPressedChange={(next) => toggleSound(!next, muteRef.current)}
          >
            <span key={muted || volume === 0 ? "off" : "on"} className="icon-swap inline-flex">
              {muted || volume === 0 ? (
                <VolumeX className="size-4" aria-hidden="true" />
              ) : (
                <Volume2 className="size-4" aria-hidden="true" />
              )}
            </span>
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
  const {
    configuration: { muted, volume },
  } = usePipiu()
  const { toggleSound, onIconHover } = useUiSound()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const soundOn = !muted && volume > 0

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Toggle
          ref={toggleRef}
          variant="outline"
          pressed={soundOn}
          onPointerEnter={onIconHover}
          onPressedChange={(nextOn) => toggleSound(nextOn, toggleRef.current)}
          aria-label={soundOn ? "Sound on. Turn sound off" : "Sound off. Turn sound on"}
          className={cn(
            "h-8 rounded-full px-2.5 text-[13.5px] font-medium tracking-[-0.01em] shadow-none transition-[color,background-color,border-color,transform] duration-150 min-[480px]:px-3",
            "border-black/[0.08] bg-muted/70 text-muted-foreground hover:border-black/[0.12] hover:bg-muted hover:text-foreground",
            "data-[state=on]:border-black/[0.08] data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:hover:border-black/[0.14] data-[state=on]:hover:bg-muted/60",
          )}
        >
          <span key={soundOn ? "on" : "off"} className="icon-swap inline-flex">
            {soundOn ? (
              <Volume2 className="size-3.5 text-foreground" aria-hidden="true" />
            ) : (
              <VolumeX className="size-3.5 text-muted-foreground" aria-hidden="true" />
            )}
          </span>
          <span className="hidden min-[480px]:inline">{soundOn ? "Sound on" : "Sound off"}</span>
        </Toggle>
      </TooltipTrigger>
      <TooltipContent sideOffset={6} className="rounded-lg px-2.5 py-1 text-[12.5px]">
        {soundOn ? "Turn sound off" : "Turn sound on"}
      </TooltipContent>
    </Tooltip>
  )
}
