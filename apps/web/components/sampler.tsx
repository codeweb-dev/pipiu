"use client"

import Link from "next/link"
import { useRef, useState, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import {
  Button,
  Code2,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SlidersHorizontal,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  cn,
} from "@pipiu/ui"
import type { Preset, SpatialOptions } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import { playCode, playgroundHref } from "../lib/sounds"
import { savePreviewPreferences, spatialFromEvent } from "../lib/spatial"
import { SiteCopy } from "./site-copy"
import { SoundIcon, playbackText, playLabel, tileMotion } from "./sound"

export function Sampler({ sounds }: { sounds: readonly Preset[] }) {
  const [selection, select] = useState<Preset>()
  const [lastCoords, setLastCoords] = useState<SpatialOptions>()
  const [codeOpen, setCodeOpen] = useState(false)
  const codeTriggerRef = useRef<HTMLButtonElement>(null)
  const { play, preview, configuration, configure } = usePipiu()
  const { playUi, onIconHover, toggleSound } = useUiSound()
  const selectedPreview = selection && preview?.id === selection.id ? preview : undefined
  const isMutedState = selectedPreview?.state === "muted"
  const isErrorState =
    selectedPreview?.state === "blocked" ||
    selectedPreview?.state === "unavailable" ||
    selectedPreview?.state === "interrupted" ||
    selectedPreview?.state === "failed" ||
    selectedPreview?.state === "disposed"

  function listen(sound: Preset, event: MouseEvent<HTMLButtonElement>) {
    setCodeOpen(false)
    select(sound)
    const coords = spatialFromEvent(event)
    setLastCoords(coords)
    void play(sound.id, { spatial: coords }).catch(console.error)
  }

  function turnSoundOn(event: MouseEvent<HTMLButtonElement>) {
    if (!selection) {
      toggleSound(true, event)
      return
    }
    const nextVolume = configuration.volume > 0 ? configuration.volume : 0.4
    configure({ muted: false, volume: nextVolume })
    savePreviewPreferences({
      muted: false,
      volume: nextVolume,
    })
    void play(selection.id, lastCoords ? { spatial: lastCoords } : undefined).catch(console.error)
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
                        "home-tile relative aspect-square h-auto w-full rounded-2xl border border-black/[0.07] bg-[#FAFAFA] p-0 text-[#262626] shadow-[0_1px_1px_rgba(0,0,0,0.02)] hover:border-black/[0.13] hover:bg-[#F3F3F3] hover:text-foreground hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] active:scale-[0.93]",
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
                      onPointerEnter={onIconHover}
                      onClick={(event) => listen(sound, event)}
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
          className="mt-3 flex min-h-6 items-center justify-between gap-3 font-sans text-[13.5px] leading-5 tracking-[-0.008em] text-muted-foreground"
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
            <>
              <span key={selection.id} className="selection-reveal text-muted-foreground">
                {selection.name}
              </span>
              <Popover
                open={codeOpen}
                onOpenChange={(nextOpen) => {
                  setCodeOpen(nextOpen)
                  playUi(nextOpen ? "pop" : "close", codeTriggerRef.current)
                }}
              >
                <PopoverTrigger asChild>
                  <button
                    ref={codeTriggerRef}
                    type="button"
                    aria-label={`Code snippet for ${selection.name}`}
                    onPointerEnter={onIconHover}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border border-black/[0.07] bg-[#FAFAFA] px-2.5 text-[12px] font-medium text-muted-foreground transition-[color,background-color,border-color,transform] duration-150 hover:border-black/[0.13] hover:bg-[#F3F3F3] hover:text-foreground active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
                  >
                    <Code2 className="size-3" aria-hidden="true" />
                    Code
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" sideOffset={8} className="w-80 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-sans text-[12.5px] font-medium text-foreground">
                      {selection.name}
                    </span>
                    <div className="flex items-center gap-1">
                      <Link
                        href={playgroundHref(selection.id)}
                        onClick={(event) => {
                          setCodeOpen(false)
                          playUi("tap", event)
                        }}
                        className="inline-flex h-7 items-center gap-1 rounded-full px-2 font-sans text-[12px] font-medium text-muted-foreground no-underline transition-colors hover:bg-[#F3F3F3] hover:text-foreground"
                      >
                        <SlidersHorizontal className="size-3" aria-hidden="true" />
                        Customize
                      </Link>
                      <SiteCopy
                        iconOnly
                        label={`Copy ${selection.name} code`}
                        text={playCode(selection.id)}
                      />
                    </div>
                  </div>
                  <pre className="m-0 overflow-x-auto rounded-xl border border-black/[0.06] bg-[#FAFAFA] px-3 py-2 font-mono text-[12px] leading-[1.55] text-foreground">
                    <code className="border-0 bg-transparent p-0">{playCode(selection.id)}</code>
                  </pre>
                </PopoverContent>
              </Popover>
            </>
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
            <Link href="/sounds/" onClick={(event) => playUi("click", event)}>
              Browse sounds
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-10 rounded-full border-black/[0.09] bg-background px-5 font-sans text-[15px] font-medium tracking-[-0.01em] text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-black/[0.15] hover:bg-muted/80"
          >
            <Link
              href={selection ? playgroundHref(selection.id) : "/playground/"}
              onClick={(event) => playUi("click", event)}
            >
              Playground
            </Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
