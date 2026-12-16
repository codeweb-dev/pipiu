"use client"

import Link from "next/link"
import { useState } from "react"
import { usePipiu } from "@pipiu/react"
import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, cn } from "@pipiu/ui"
import type { Preset, SoundId } from "pipiu"
import { playgroundHref } from "../lib/sounds"
import { SoundIcon, playbackText, playLabel } from "./sound"

const tileMotion: Record<SoundId, "tap" | "pop" | "nudge" | "shake"> = {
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

export function Sampler({ sounds }: { sounds: readonly Preset[] }) {
  const [selection, select] = useState<Preset>()
  const { play, preview, configuration, configure } = usePipiu()
  const selectedPreview = selection && preview?.id === selection.id ? preview : undefined
  const isMutedState = selectedPreview?.state === "muted"
  const isErrorState =
    selectedPreview?.state === "blocked" ||
    selectedPreview?.state === "unavailable" ||
    selectedPreview?.state === "interrupted" ||
    selectedPreview?.state === "failed" ||
    selectedPreview?.state === "disposed"

  function listen(sound: Preset) {
    select(sound)
    void play(sound.id).catch(console.error)
  }

  function turnSoundOn() {
    const nextVolume = configuration.volume > 0 ? configuration.volume : 0.4
    configure({ muted: false, volume: nextVolume })
    try {
      localStorage.setItem("pipiu-preview", JSON.stringify({ muted: false, volume: nextVolume }))
    } catch {
      /* Listening preferences still apply for this visit. */
    }
    if (selection) {
      void play(selection.id).catch(console.error)
    }
  }

  return (
    <div className="home-page mx-auto w-full max-w-[640px] px-5 sm:px-6">
      <section className="home-grid-section" aria-label="24 UI sound previews">
        <TooltipProvider delayDuration={120} skipDelayDuration={300}>
          <div
            className="home-pads grid grid-cols-4 gap-2 min-[420px]:grid-cols-6 min-[560px]:grid-cols-8 sm:gap-2.5"
            role="group"
            aria-label="Sound previews"
          >
            {sounds.map((sound) => {
              const current = preview?.id === sound.id ? preview : undefined
              const isPlaying = current?.state === "playing"
              const isSelected = selection?.id === sound.id
              return (
                <Tooltip key={sound.id}>
                  <TooltipTrigger asChild>
                    <Button
                      variant="secondary"
                      size="icon"
                      className={cn(
                        "home-tile relative aspect-square h-auto w-full rounded-2xl border border-black/[0.06] bg-[#FAFAFA] p-0 text-[#262626] shadow-[0_1px_1px_rgba(0,0,0,0.02)] hover:border-black/[0.12] hover:bg-[#F3F3F3] hover:text-foreground hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] active:scale-[0.94]",
                        isSelected &&
                          !isPlaying &&
                          "border-black/[0.22] bg-background text-foreground shadow-[0_1px_4px_rgba(0,0,0,0.05)] hover:bg-background",
                        isPlaying &&
                          "border-primary bg-primary text-primary-foreground shadow-[0_2px_8px_rgba(0,0,0,0.12)] hover:border-primary hover:bg-primary hover:text-primary-foreground",
                      )}
                      aria-label={playLabel(sound.name, current)}
                      aria-pressed={isSelected}
                      data-state={current?.state}
                      data-motion={tileMotion[sound.id]}
                      onClick={() => listen(sound)}
                    >
                      <span
                        key={current?.request ?? 0}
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
                    {sound.name}
                  </TooltipContent>
                </Tooltip>
              )
            })}
          </div>
        </TooltipProvider>

        <div
          className="mt-3 flex min-h-5 items-center justify-between gap-3 font-sans text-[13.5px] leading-5 tracking-[-0.008em] text-muted-foreground"
          role="status"
          aria-live="polite"
        >
          {isMutedState ? (
            <>
              <span>Sound is off.</span>
              <button
                type="button"
                onClick={turnSoundOn}
                className="cursor-pointer font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
              >
                Turn sound on
              </button>
            </>
          ) : isErrorState ? (
            <span>{playbackText(selectedPreview, configuration.volume)}</span>
          ) : selection ? (
            <span className="text-muted-foreground">{selection.name}</span>
          ) : null}
        </div>
      </section>

      <section className="home-copy mt-8 sm:mt-10" aria-label="Introduction">
        <h1
          tabIndex={-1}
          className="font-sans text-[16px] leading-[1.65] font-normal tracking-[-0.012em] text-secondary-text"
        >
          <strong className="font-semibold text-foreground">Little sounds. Big feelings.</strong> A
          collection of 24 playful UI sounds that bring your interfaces to life.
        </h1>
        <p className="mt-4 font-sans text-[16px] leading-[1.65] font-normal tracking-[-0.012em] text-secondary-text">
          Preview, customize, and download sounds for your next project.
        </p>
        <p className="mt-4 font-sans text-[16px] leading-[1.65] font-normal tracking-[-0.012em] text-secondary-text">
          Make every interaction feel a little more human.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Button
            asChild
            variant="default"
            className="h-10 rounded-full px-5 font-sans text-[15px] font-medium tracking-[-0.01em] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
          >
            <Link href="/sounds/">Browse sounds</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-10 rounded-full border-border bg-background px-5 font-sans text-[15px] font-medium tracking-[-0.01em] text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-muted/80"
          >
            <Link href={selection ? playgroundHref(selection.id) : "/playground/"}>Playground</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
