"use client"

import { useEffect, useLayoutEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { usePipiuControls } from "@pipiu/react"
import { Toggle, Tooltip, TooltipContent, TooltipTrigger, Volume2, VolumeX, cn } from "@pipiu/ui"
import { readPreviewPreferences } from "../lib/spatial"
import { useUiSound } from "../hooks/use-ui-sound"
import { useWebAudioActions } from "./providers"

export function PreviewPreferencesSync() {
  const { configure, stop } = useWebAudioActions()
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

export function SoundToggle() {
  const { muted, volume } = usePipiuControls()
  const { toggleSound, onIconHover } = useUiSound()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const soundOn = !muted && volume > 0

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Toggle
          ref={toggleRef}
          variant="outline"
          size="icon-md"
          pressed={soundOn}
          onPointerEnter={onIconHover}
          onPressedChange={(nextOn) => toggleSound(nextOn, toggleRef.current)}
          aria-label={soundOn ? "Sound on. Turn sound off" : "Sound off. Turn sound on"}
          className={cn(
            "relative touch-manipulation [-webkit-tap-highlight-color:transparent] before:absolute before:-inset-1 before:rounded-full before:content-['']",
            "border-black/[0.08] bg-muted/70 text-muted-foreground hover:border-black/[0.12] hover:bg-muted hover:text-foreground",
            "data-[state=on]:border-black/[0.08] data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:hover:border-black/[0.14] data-[state=on]:hover:bg-muted/60",
          )}
        >
          <span key={soundOn ? "on" : "off"} className="icon-swap inline-flex">
            {soundOn ? (
              <Volume2 className="size-4 text-foreground" aria-hidden="true" />
            ) : (
              <VolumeX className="size-4 text-muted-foreground" aria-hidden="true" />
            )}
          </span>
        </Toggle>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>{soundOn ? "Turn sound off" : "Turn sound on"}</TooltipContent>
    </Tooltip>
  )
}
