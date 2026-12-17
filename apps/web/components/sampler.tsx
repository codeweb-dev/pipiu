"use client"

import Link from "next/link"
import { useEffect, useRef, useState, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import {
  ArrowLeft,
  ArrowRight,
  Button,
  Code2,
  IconButton,
  InfoTooltip,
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
import type { Preset, SoundId, SpatialOptions } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import { loadSoundBuffer } from "../lib/offline"
import { playCode, playgroundHref } from "../lib/sounds"
import {
  WEBSITE_DEFAULT_VOLUME,
  formatHorizontal,
  savePreviewPreferences,
  spatialFromEvent,
  type SpatialSource,
} from "../lib/spatial"
import waveforms from "../lib/waveforms.json"
import { AGENTS_GUIDE_PATH } from "../lib/site"
import { AgentsCopyButton } from "./agents-copy-button"
import { SiteCopy } from "./site-copy"
import { PlayButton, SoundIcon, SoundStageButton, Waveform, playLabel, playbackText } from "./sound"
import { SoundLink } from "./sound-link"

const pitchOptions = [
  { value: 0.8, label: "0.8×" },
  { value: 1, label: "1×" },
  { value: 1.25, label: "1.25×" },
] as const

type PitchOption = (typeof pitchOptions)[number]["value"]

export function Sampler({ sounds }: { sounds: readonly Preset[] }) {
  const defaultSound = sounds.find((sound) => sound.id === "bubble") ?? sounds[0]!
  const [selected, setSelected] = useState<Preset>(defaultSound)
  const [pitch, setPitch] = useState<PitchOption>(1)
  const [stagePlayId, setStagePlayId] = useState(0)
  const [padPlayCounts, setPadPlayCounts] = useState<Partial<Record<SoundId, number>>>({})
  const [lastCoords, setLastCoords] = useState<SpatialOptions>()
  const [lastSpatial, setLastSpatial] = useState<{ id: SoundId; x: number; seq: number }>()
  const [codeOpen, setCodeOpen] = useState(false)
  const [introCuePulse, setIntroCuePulse] = useState(0)
  const [introSpatialStep, setIntroSpatialStep] = useState(0)
  const [pitchWaveform, setPitchWaveform] = useState<{ key: string; bars: number[] }>()
  const codeTriggerRef = useRef<HTMLButtonElement>(null)

  const { play, playCue, stop, preview, configuration, configure } = usePipiu()
  const { playUi, onIconHover } = useUiSound()

  const selectedIndex = Math.max(
    0,
    sounds.findIndex((sound) => sound.id === selected.id),
  )
  const selectedPreview = preview?.id === selected.id ? preview : undefined
  const isMutedState =
    selectedPreview?.state === "muted" || configuration.muted || configuration.volume === 0
  const isErrorState =
    selectedPreview?.state === "blocked" ||
    selectedPreview?.state === "unavailable" ||
    selectedPreview?.state === "interrupted" ||
    selectedPreview?.state === "failed" ||
    selectedPreview?.state === "disposed"

  const pitchKey = `${selected.id}:${pitch}`
  const activeBars =
    pitch !== 1 && pitchWaveform?.key === pitchKey
      ? pitchWaveform.bars
      : waveforms[selected.id].bars

  useEffect(() => {
    if (pitch === 1) return
    const controller = new AbortController()
    const { signal } = controller
    const key = `${selected.id}:${pitch}`

    void loadSoundBuffer(selected.id, { pitch }, signal)
      .then((buffer) => {
        if (signal.aborted) return
        const peaks = Array<number>(40).fill(0)
        for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
          const samples = buffer.getChannelData(channel)
          for (let i = 0; i < samples.length; i++) {
            const bin = Math.floor((i * peaks.length) / samples.length)
            peaks[bin] = Math.max(peaks[bin]!, Math.abs(samples[i]!))
          }
        }
        const maxPeak = Math.max(...peaks, 0)
        const bars = peaks.map((peak) => (maxPeak > 0 ? Math.round((peak / maxPeak) * 100) : 0))
        setPitchWaveform({ key, bars })
      })
      .catch(() => {})

    return () => {
      controller.abort()
    }
  }, [pitch, selected.id])

  function bumpIcons(id: SoundId) {
    setStagePlayId((count) => count + 1)
    setPadPlayCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }))
  }

  function audition(sound: Preset, opts?: { pitch?: PitchOption; source?: SpatialSource }) {
    setCodeOpen(false)
    const nextPitch = opts?.pitch ?? (sound.id === selected.id ? pitch : 1)
    setSelected(sound)
    setPitch(nextPitch)
    bumpIcons(sound.id)

    const coords = spatialFromEvent(opts?.source)
    setLastCoords(coords)
    setLastSpatial((prev) => ({
      id: sound.id,
      x: coords.x ?? 0,
      seq: (prev?.seq ?? 0) + 1,
    }))

    void play(
      sound.id,
      nextPitch === 1 ? { spatial: coords } : { pitch: nextPitch, spatial: coords },
    ).catch(console.error)
  }

  function stepSound(delta: -1 | 1, event: MouseEvent<HTMLButtonElement>) {
    const nextIndex = (selectedIndex + delta + sounds.length) % sounds.length
    audition(sounds[nextIndex]!, { pitch: 1, source: event })
  }

  function auditionRandom(event: MouseEvent<HTMLButtonElement>) {
    const others = sounds.filter((sound) => sound.id !== selected.id)
    const nextSound = others[Math.floor(Math.random() * others.length)] ?? selected
    setIntroCuePulse((count) => count + 1)
    audition(nextSound, { pitch: 1, source: event })
  }

  function auditionIntroSpatial() {
    const panValues = [-0.85, 0, 0.85] as const
    const panX = panValues[introSpatialStep % panValues.length]!
    setIntroSpatialStep((count) => count + 1)
    stop()
    void playCue("pop", {
      spatial: { x: panX, y: 0, distance: 0.22, intensity: 1 },
    }).catch(() => {})
  }

  function turnSoundOn() {
    const nextVolume = configuration.volume > 0 ? configuration.volume : WEBSITE_DEFAULT_VOLUME
    configure({ muted: false, volume: nextVolume })
    savePreviewPreferences({ muted: false, volume: nextVolume })
    bumpIcons(selected.id)
    const options =
      pitch === 1
        ? lastCoords
          ? { spatial: lastCoords }
          : undefined
        : lastCoords
          ? { pitch, spatial: lastCoords }
          : { pitch }
    void play(selected.id, options).catch(console.error)
  }

  const snippet = playCode(selected.id, pitch)

  return (
    <>
      <section className="home-intro" aria-label="Introduction">
        <h1 tabIndex={-1} className="font-medium text-secondary-text">
          <strong className="font-semibold text-foreground">Little sounds. Big feelings.</strong> A
          compact sound studio of{" "}
          <span className="whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5">
              <span>24 procedural UI cues</span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label="Play a random sound cue"
                    onPointerEnter={onIconHover}
                    onClick={auditionRandom}
                    className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-black/[0.08] bg-[#F5F5F5] text-foreground transition-[border-color,background-color,transform] duration-150 hover:border-black/[0.16] hover:bg-[#EFEFEF] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
                  >
                    <SoundIcon
                      id={selected.id}
                      playId={introCuePulse}
                      duration={selected.defaults.duration}
                      className="size-4"
                    />
                  </button>
                </TooltipTrigger>
                <TooltipContent sideOffset={6}>Play a random procedural UI sound</TooltipContent>
              </Tooltip>
            </span>
          </span>{" "}
          synthesized live with{" "}
          <span className="whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5">
              <span className="text-foreground">native spatial audio</span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label="Hear native spatial audio pan"
                    onPointerEnter={onIconHover}
                    onClick={auditionIntroSpatial}
                    className="inline-flex h-6 min-w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/[0.08] bg-[#F5F5F5] px-2 text-foreground transition-[border-color,background-color,transform] duration-150 hover:border-black/[0.16] hover:bg-[#EFEFEF] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
                  >
                    <span
                      key={introSpatialStep}
                      aria-hidden="true"
                      className="inline-flex items-center gap-[2.5px]"
                    >
                      <span
                        className={cn(
                          "h-[7px] w-[2px] rounded-full bg-foreground",
                          introSpatialStep > 0 && "intro-wave-bar-1",
                        )}
                      />
                      <span
                        className={cn(
                          "h-[12px] w-[2px] rounded-full bg-foreground",
                          introSpatialStep > 0 && "intro-wave-bar-2",
                        )}
                      />
                      <span
                        className={cn(
                          "h-[8px] w-[2px] rounded-full bg-foreground",
                          introSpatialStep > 0 && "intro-wave-bar-3",
                        )}
                      />
                    </span>
                  </button>
                </TooltipTrigger>
                <TooltipContent sideOffset={6}>
                  Hear native spatial audio pan left, center, and right
                </TooltipContent>
              </Tooltip>
            </span>
            .
          </span>
        </h1>
        <p className="mt-3.5 text-secondary-text">
          Audition any sound below, shape its voice in the{" "}
          <SoundLink
            cue="tap"
            href={playgroundHref(selected.id)}
            className="font-medium text-foreground underline decoration-black/25 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            Playground
          </SoundLink>
          , try{" "}
          <a
            href="#home-experience-heading"
            onClick={(event) => playUi("tap", event)}
            className="font-medium text-foreground underline decoration-black/25 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            live controls
          </a>
          , export{" "}
          <a
            href="#home-developer-heading"
            onClick={(event) => playUi("tap", event)}
            className="font-medium text-foreground underline decoration-black/25 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            code &amp; WAV
          </a>
          , or add with{" "}
          <span className="whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5">
              <a
                href={AGENTS_GUIDE_PATH}
                onClick={(event) => playUi("tap", event)}
                className="font-medium text-foreground underline decoration-black/25 underline-offset-4 transition-colors hover:decoration-foreground"
              >
                agents.md
              </a>
              <AgentsCopyButton />
            </span>
            .
          </span>
        </p>
      </section>

      <section className="home-studio mt-8" aria-label="Interactive sound sampler">
        <div
          data-state={selectedPreview?.state}
          className="overflow-hidden rounded-2xl border border-black/[0.08] bg-[#FAFAFA] transition-[border-color,box-shadow] duration-200 data-[state=playing]:border-black/[0.2] data-[state=playing]:shadow-[0_3px_14px_rgba(0,0,0,0.05)]"
        >
          <div className="bg-background p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3.5">
                <SoundStageButton
                  sound={selected}
                  preview={selectedPreview}
                  playId={stagePlayId}
                  duration={selected.defaults.duration}
                  onPointerEnter={onIconHover}
                  onPlay={(event) => audition(selected, { source: event })}
                />

                <div key={selected.id} className="selection-reveal min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-semibold text-foreground">{selected.name}</span>
                    <span className="text-muted-foreground">{selected.category}</span>
                  </div>
                  <p className="truncate text-muted-foreground">{selected.description}</p>
                </div>
              </div>

              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="duration inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/[0.07] bg-[#FAFAFA] px-3 py-1 text-secondary-text tabular-nums">
                    {pitch !== 1 && (
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
                    )}
                    {selected.defaults.duration} ms
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {pitch !== 1
                    ? `Default duration is ${selected.defaults.duration} ms (pitch adjusted to ${pitch}×)`
                    : `Sound duration: ${selected.defaults.duration} milliseconds`}
                </TooltipContent>
              </Tooltip>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-black/[0.07] bg-[#FAFAFA] px-2.5 py-2 sm:gap-2.5 sm:px-3">
              <PlayButton
                sound={selected}
                preview={selectedPreview}
                onPointerEnter={onIconHover}
                onPlay={(event) => audition(selected, { source: event })}
              />

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={`Play ${selected.name} waveform`}
                    data-state={selectedPreview?.state}
                    onClick={(event) => audition(selected, { source: event })}
                    className="studio-wave flex min-h-10 min-w-0 flex-1 cursor-pointer items-center rounded-lg px-1.5 text-left transition-colors hover:bg-black/[0.02]"
                  >
                    <Waveform
                      id={selected.id}
                      bars={activeBars}
                      preview={selectedPreview}
                      duration={selected.defaults.duration}
                    />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  Waveform: a visual representation of the sound&apos;s amplitude over time. Click
                  to play.
                </TooltipContent>
              </Tooltip>

              <div className="flex shrink-0 items-center gap-0.5">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <IconButton
                      size="icon-sm"
                      variant="ghost"
                      className="size-9 rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 hover:text-foreground active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100"
                      aria-label="Previous sound"
                      onClick={(event) => stepSound(-1, event)}
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" />
                    </IconButton>
                  </TooltipTrigger>
                  <TooltipContent>Previous sound</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <IconButton
                      size="icon-sm"
                      variant="ghost"
                      className="size-9 rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 hover:text-foreground active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100"
                      aria-label="Next sound"
                      onClick={(event) => stepSound(1, event)}
                    >
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </IconButton>
                  </TooltipTrigger>
                  <TooltipContent>Next sound</TooltipContent>
                </Tooltip>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5">
                <div
                  className="inline-flex items-center rounded-full border border-black/[0.07] bg-[#FAFAFA] p-0.5"
                  role="group"
                  aria-label="Pitch preview"
                >
                  {pitchOptions.map((option) => {
                    const active = pitch === option.value
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        onClick={(event) =>
                          audition(selected, { pitch: option.value, source: event })
                        }
                        className={cn(
                          "min-h-8 cursor-pointer rounded-full px-3 tabular-nums transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100",
                          active
                            ? "bg-background font-semibold text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {option.label}
                      </button>
                    )
                  })}
                </div>
                <InfoTooltip
                  label="About pitch"
                  content="Changes how high or low the sound feels."
                />
              </div>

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
                    aria-label={`Code snippet for ${selected.name}`}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.07] bg-[#FAFAFA] px-3.5 py-1 text-muted-foreground transition-[color,background-color,border-color,transform] duration-150 hover:border-black/[0.13] hover:bg-[#F3F3F3] hover:text-foreground active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
                  >
                    <Code2 className="size-3.5" aria-hidden="true" />
                    Code
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" sideOffset={8} className="w-80 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">{selected.name}</span>
                    <div className="flex items-center gap-1">
                      <Link
                        href={playgroundHref(selected.id)}
                        onClick={(event) => {
                          setCodeOpen(false)
                          playUi("tap", event)
                        }}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 py-1 text-muted-foreground no-underline transition-colors hover:bg-[#F3F3F3] hover:text-foreground"
                      >
                        <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                        Customize
                      </Link>
                      <SiteCopy iconOnly label={`Copy ${selected.name} code`} text={snippet} />
                    </div>
                  </div>
                  <pre className="m-0 overflow-x-auto rounded-xl border border-black/[0.06] bg-[#FAFAFA] px-3 py-2 font-code text-code text-foreground">
                    <code className="border-0 bg-transparent p-0">{snippet}</code>
                  </pre>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="bg-[#FAFAFA] px-4 py-3.5 sm:px-5 sm:py-4">
            <div className="mb-2.5 flex items-center justify-between gap-3 text-muted-foreground">
              <span>Sound bank</span>
              <span className="tabular-nums">
                {selectedIndex + 1} / {sounds.length}
              </span>
            </div>

            <TooltipProvider delayDuration={120} skipDelayDuration={300}>
              <div
                className="grid grid-cols-4 gap-1.5 min-[420px]:grid-cols-6 sm:grid-cols-8 sm:gap-2"
                role="group"
                aria-label="24 UI sounds"
              >
                {sounds.map((sound) => {
                  const current = preview?.id === sound.id ? preview : undefined
                  const isSelected = selected.id === sound.id
                  return (
                    <Tooltip key={sound.id}>
                      <TooltipTrigger asChild>
                        <Button
                          variant="secondary"
                          size="icon"
                          className={cn(
                            "studio-pad relative aspect-square h-auto w-full rounded-lg border border-black/[0.06] bg-background p-0 text-foreground shadow-[0_1px_1px_rgba(0,0,0,0.02)] hover:border-black/[0.15] hover:bg-background hover:text-foreground hover:shadow-[0_2px_5px_rgba(0,0,0,0.04)]",
                            isSelected && "border-black/[0.28] shadow-[0_1px_3px_rgba(0,0,0,0.06)]",
                          )}
                          aria-label={playLabel(sound.name, current)}
                          aria-pressed={isSelected}
                          data-state={current?.state}
                          onPointerEnter={onIconHover}
                          onClick={(event) => audition(sound, { pitch: 1, source: event })}
                        >
                          <span className="home-tile-icon inline-flex items-center justify-center">
                            <SoundIcon
                              id={sound.id}
                              playId={padPlayCounts[sound.id] ?? 0}
                              duration={sound.defaults.duration}
                            />
                          </span>
                          {isSelected && (
                            <span
                              aria-hidden="true"
                              className="absolute top-2 right-2 size-1.5 rounded-full bg-foreground"
                            />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent sideOffset={6}>{sound.name}</TooltipContent>
                    </Tooltip>
                  )
                })}
              </div>
            </TooltipProvider>
          </div>
        </div>

        <div
          className="mt-3 flex min-h-7 flex-wrap items-center justify-between gap-3 text-muted-foreground"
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
          ) : lastSpatial ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span
                  key={lastSpatial.seq}
                  className="selection-reveal inline-flex items-center gap-2"
                >
                  {selectedPreview?.state === "playing" && (
                    <span
                      aria-hidden="true"
                      className="playground-live-dot size-1.5 rounded-full bg-foreground"
                    />
                  )}
                  <span>
                    Played{" "}
                    <span className="font-code text-code text-foreground">{lastSpatial.id}</span> ·{" "}
                    {formatHorizontal(lastSpatial.x)}
                  </span>
                </span>
                <InfoTooltip
                  label="About spatial position and playback status"
                  content="Shows the active sound status and its left, right, or center position percentage based on where you clicked."
                />
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <span>{selected.spatial.label}</span>
                <InfoTooltip
                  label="About spatial profile"
                  content="Each sound has a built-in 3D spatial feel that blends with where you interact."
                  align="end"
                />
              </span>
            </>
          ) : (
            <>
              <span>Click any pad or the waveform to audition.</span>
              <InfoTooltip
                label="About playback status"
                content="Shows playback status and left, right, or center spatial positioning when a sound plays."
                align="end"
              />
            </>
          )}
        </div>
      </section>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <Button
          asChild
          variant="default"
          className="group min-h-10 rounded-full px-5 shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
        >
          <Link href="/sounds/" onClick={(event) => playUi("click", event)}>
            Explore sounds
            <ArrowRight
              className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="min-h-10 rounded-full border-black/[0.09] bg-background px-5 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-black/[0.15] hover:bg-muted/80"
        >
          <Link href={playgroundHref(selected.id)} onClick={(event) => playUi("click", event)}>
            <SlidersHorizontal className="size-3.5 text-muted-foreground" aria-hidden="true" />
            Playground
          </Link>
        </Button>
      </div>
    </>
  )
}
