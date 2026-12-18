"use client"

import Link from "next/link"
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEventHandler,
  type ReactNode,
} from "react"
import { usePipiu, type Preview } from "@pipiu/react"
import {
  ArrowLeft,
  ArrowRight,
  Badge,
  Button,
  IconButton,
  LinkArrow,
  Play,
  SegmentedControl,
  SegmentedControlItem,
  SlidersHorizontal,
  Square,
  Surface,
  TextLink,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  cn,
} from "@pipiu/ui"
import type { Preset, SoundId, SpatialOptions } from "@pipiu/core"
import { useUiSound } from "../hooks/use-ui-sound"
import { getCachedWaveformBars, loadSoundWaveformBars } from "../lib/offline"
import { AGENTS_GUIDE_PATH } from "../lib/site"
import { playgroundHref } from "../lib/sounds"
import {
  WEBSITE_DEFAULT_VOLUME,
  formatHorizontal,
  savePreviewPreferences,
  spatialFromEvent,
  type SpatialSource,
} from "../lib/spatial"
import waveforms from "../lib/waveforms.json"
import { AgentsCopyButton } from "./agents-copy-button"
import { useWebAudioActions } from "./providers"
import { PlayButton, SoundIcon, SoundStageButton, Waveform, playLabel, playbackText } from "./sound"
import { SoundLink } from "./sound-link"

const pitchOptions = [
  { value: 0.8, label: "0.8×" },
  { value: 1, label: "1×" },
  { value: 1.25, label: "1.25×" },
] as const

type PitchOption = (typeof pitchOptions)[number]["value"]

const SamplerPad = memo(function SamplerPad({
  sound,
  current,
  isSelected,
  playCount,
  onPointerEnter,
  onAudition,
  registerRef,
}: {
  sound: Preset
  current?: Preview
  isSelected: boolean
  playCount: number
  onPointerEnter?: PointerEventHandler<HTMLButtonElement>
  onAudition: (sound: Preset, event: MouseEvent<HTMLButtonElement>) => void
  registerRef: (id: SoundId, node: HTMLButtonElement | null) => void
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          ref={(node) => registerRef(sound.id, node)}
          variant="outline"
          size="icon-md"
          shape="square"
          className={cn(
            "studio-pad relative aspect-square h-auto w-full border-black/[0.06] bg-background hover:border-black/[0.15] hover:bg-background hover:shadow-[0_2px_5px_rgba(0,0,0,0.04)]",
            isSelected && "border-black/[0.28] shadow-[0_1px_3px_rgba(0,0,0,0.06)]",
          )}
          aria-label={playLabel(sound.name, current)}
          aria-pressed={isSelected}
          data-state={current?.state}
          onPointerEnter={onPointerEnter}
          onClick={(event) => onAudition(sound, event)}
        >
          <span className="home-tile-icon inline-flex items-center justify-center">
            <SoundIcon id={sound.id} playId={playCount} duration={sound.defaults.duration} />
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
})

export function Sampler({
  sounds,
  communityBar,
}: {
  sounds: readonly Preset[]
  communityBar?: ReactNode
}) {
  const defaultSound = sounds.find((sound) => sound.id === "receive") ?? sounds[0]!
  const [selected, setSelected] = useState<Preset>(defaultSound)
  const [pitch, setPitch] = useState<PitchOption>(1)
  const [stagePlayId, setStagePlayId] = useState(0)
  const [padPlayCounts, setPadPlayCounts] = useState<Partial<Record<SoundId, number>>>({})
  const [lastCoords, setLastCoords] = useState<SpatialOptions>()
  const [lastSpatial, setLastSpatial] = useState<{ id: SoundId; x: number; seq: number }>()
  const [introCuePulse, setIntroCuePulse] = useState(0)
  const [introSpatialStep, setIntroSpatialStep] = useState(0)
  const [isPlayingAll, setIsPlayingAll] = useState(false)
  const [pitchWaveform, setPitchWaveform] = useState<{ key: string; bars: readonly number[] }>()
  const padRefs = useRef<Partial<Record<SoundId, HTMLButtonElement | null>>>({})
  const sequenceRunRef = useRef(0)
  const sequenceTimerRef = useRef<number | undefined>(undefined)
  const sequenceCancelWaitRef = useRef<(() => void) | undefined>(undefined)

  const { play, playCue, stop, preview, configuration, configure } = usePipiu()
  const { onMediaPlaybackStart, pauseActiveMedia } = useWebAudioActions()
  const { playUi, onIconHover } = useUiSound()
  const hoverHandler = isPlayingAll ? undefined : onIconHover

  useEffect(() => {
    if (!configuration.muted && configuration.volume > 0) return
    sequenceCancelWaitRef.current?.()
  }, [configuration.muted, configuration.volume])

  useEffect(() => {
    return onMediaPlaybackStart(() => {
      sequenceRunRef.current += 1
      if (sequenceTimerRef.current !== undefined) {
        window.clearTimeout(sequenceTimerRef.current)
        sequenceTimerRef.current = undefined
      }
      sequenceCancelWaitRef.current?.()
      sequenceCancelWaitRef.current = undefined
      setIsPlayingAll(false)
    })
  }, [onMediaPlaybackStart])

  useEffect(() => {
    return () => {
      sequenceRunRef.current += 1
      if (sequenceTimerRef.current !== undefined) {
        window.clearTimeout(sequenceTimerRef.current)
        sequenceTimerRef.current = undefined
      }
      sequenceCancelWaitRef.current?.()
      sequenceCancelWaitRef.current = undefined
    }
  }, [])

  const soundIndexMap = useMemo(
    () => new Map(sounds.map((sound, index) => [sound.id, index])),
    [sounds],
  )
  const selectedIndex = soundIndexMap.get(selected.id) ?? 0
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
  const cachedPitchBars =
    pitch !== 1 ? getCachedWaveformBars(selected.id, { pitch }, "normalized") : undefined
  const activeBars =
    pitch !== 1
      ? (cachedPitchBars ??
        (pitchWaveform?.key === pitchKey ? pitchWaveform.bars : waveforms[selected.id].bars))
      : waveforms[selected.id].bars

  useEffect(() => {
    if (pitch === 1) return
    if (getCachedWaveformBars(selected.id, { pitch }, "normalized")) return
    const key = `${selected.id}:${pitch}`
    const controller = new AbortController()
    const { signal } = controller

    void loadSoundWaveformBars(selected.id, { pitch }, "normalized", signal)
      .then((bars) => {
        if (!signal.aborted) setPitchWaveform({ key, bars })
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

  function cancelPlayAll() {
    sequenceRunRef.current += 1
    if (sequenceTimerRef.current !== undefined) {
      window.clearTimeout(sequenceTimerRef.current)
      sequenceTimerRef.current = undefined
    }
    sequenceCancelWaitRef.current?.()
    sequenceCancelWaitRef.current = undefined
    setIsPlayingAll(false)
  }

  function stopPlayAll() {
    cancelPlayAll()
    stop()
  }

  function waitSequenceGap(ms: number, runId: number) {
    return new Promise<boolean>((resolve) => {
      const finish = (shouldContinue: boolean) => {
        if (sequenceTimerRef.current !== undefined) {
          window.clearTimeout(sequenceTimerRef.current)
          sequenceTimerRef.current = undefined
        }
        sequenceCancelWaitRef.current = undefined
        resolve(shouldContinue)
      }
      sequenceCancelWaitRef.current = () => finish(false)
      sequenceTimerRef.current = window.setTimeout(() => {
        finish(sequenceRunRef.current === runId)
      }, ms)
    })
  }

  async function playAllSounds() {
    if (sounds.length === 0) return
    cancelPlayAll()

    if (configuration.muted || configuration.volume === 0) {
      void play(selected.id).catch(() => {})
      return
    }

    const runId = sequenceRunRef.current
    setIsPlayingAll(true)

    try {
      for (let index = 0; index < sounds.length; index++) {
        if (sequenceRunRef.current !== runId) break
        const sound = sounds[index]!
        const coords = spatialFromEvent(padRefs.current[sound.id])

        setSelected(sound)
        setPitch(1)
        bumpIcons(sound.id)
        setLastCoords(coords)
        setLastSpatial((prev) => ({
          id: sound.id,
          x: coords.x ?? 0,
          seq: (prev?.seq ?? 0) + 1,
        }))

        const result = await play(sound.id, { spatial: coords })
        if (sequenceRunRef.current !== runId) break
        if (result.status !== "started") break

        const endReason = await result.playback.finished
        if (sequenceRunRef.current !== runId) break
        if (endReason !== "ended") break

        if (index < sounds.length - 1) {
          const gapMs = Math.max(260, 440 - sound.defaults.duration)
          const shouldContinue = await waitSequenceGap(gapMs, runId)
          if (!shouldContinue) break
        }
      }
    } catch {
      /* Preview state surfaces playback errors in the UI. */
    } finally {
      if (sequenceRunRef.current === runId) {
        setIsPlayingAll(false)
      }
    }
  }

  function togglePlayAll() {
    if (isPlayingAll) {
      stopPlayAll()
      return
    }
    void playAllSounds()
  }

  const registerPadRef = useCallback((id: SoundId, node: HTMLButtonElement | null) => {
    padRefs.current[id] = node
  }, [])

  const auditionRef =
    useRef<(sound: Preset, opts?: { pitch?: PitchOption; source?: SpatialSource }) => void>(null)

  function audition(sound: Preset, opts?: { pitch?: PitchOption; source?: SpatialSource }) {
    cancelPlayAll()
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
    ).catch(() => {})
  }

  useLayoutEffect(() => {
    auditionRef.current = audition
  })

  const handlePadAudition = useCallback((sound: Preset, event: MouseEvent<HTMLButtonElement>) => {
    auditionRef.current?.(sound, { pitch: 1, source: event })
  }, [])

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
    cancelPlayAll()
    pauseActiveMedia()
    const panValues = [-0.85, 0, 0.85] as const
    const panX = panValues[introSpatialStep % panValues.length]!
    setIntroSpatialStep((count) => count + 1)
    stop()
    void playCue("pop", {
      spatial: { x: panX, y: 0, distance: 0.22, intensity: 1 },
    }).catch(() => {})
  }

  function turnSoundOn() {
    cancelPlayAll()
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
    void play(selected.id, options).catch(() => {})
  }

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
                  <IconButton
                    size="2xs"
                    variant="subtle"
                    shape="compact"
                    aria-label="Play a random sound cue"
                    onPointerEnter={hoverHandler}
                    onClick={auditionRandom}
                    className="bg-[#F5F5F5] hover:bg-[#EFEFEF]"
                  >
                    <SoundIcon
                      id={selected.id}
                      playId={introCuePulse}
                      duration={selected.defaults.duration}
                      className="size-4"
                    />
                  </IconButton>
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
                  <Button
                    variant="subtle"
                    size="xs"
                    aria-label="Hear native spatial audio pan"
                    onPointerEnter={hoverHandler}
                    onClick={auditionIntroSpatial}
                    className="h-6 min-h-0 min-w-6 bg-[#F5F5F5] px-2 py-0 hover:bg-[#EFEFEF]"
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
                  </Button>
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
          Audition any sound below, shape it in the{" "}
          <SoundLink
            cue="tap"
            href={playgroundHref(selected.id)}
            variant="default"
            className="inline decoration-black/25"
          >
            Playground
          </SoundLink>
          , or add with{" "}
          <span className="whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5">
              <TextLink
                href={AGENTS_GUIDE_PATH}
                onClick={(event) => playUi("tap", event)}
                className="inline decoration-black/25"
              >
                agents.md
              </TextLink>
              <AgentsCopyButton />
            </span>
            .
          </span>
        </p>
      </section>

      {communityBar}

      <section
        className={cn("home-studio", communityBar ? "mt-7" : "mt-8")}
        aria-label="Interactive sound sampler"
      >
        <Surface
          variant="subtle"
          padding="none"
          data-state={selectedPreview?.state}
          className="overflow-hidden transition-[border-color,box-shadow] duration-200 data-[state=playing]:border-black/[0.2] data-[state=playing]:shadow-[0_3px_14px_rgba(0,0,0,0.05)]"
        >
          <div className="bg-background p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3.5">
                <SoundStageButton
                  sound={selected}
                  preview={selectedPreview}
                  playId={stagePlayId}
                  duration={selected.defaults.duration}
                  onPointerEnter={hoverHandler}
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
                  <Badge variant="subtle" size="lg" className="duration text-secondary-text">
                    {pitch !== 1 && (
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
                    )}
                    {selected.defaults.duration} ms
                  </Badge>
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
                onPointerEnter={hoverHandler}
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
                      size="md"
                      variant="ghost"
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
                      size="md"
                      variant="ghost"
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

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <SegmentedControl variant="subtle" size="sm" aria-label="Pitch preview">
                {pitchOptions.map((option) => (
                  <SegmentedControlItem
                    key={option.value}
                    variant="elevated"
                    size="sm"
                    active={pitch === option.value}
                    className="tabular-nums"
                    onClick={(event) => audition(selected, { pitch: option.value, source: event })}
                  >
                    {option.label}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </div>
          </div>

          <div className="bg-[#FAFAFA] px-4 py-3.5 sm:px-5 sm:py-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
              <div className="inline-flex items-center gap-2">
                <span>Sound bank</span>
                <span aria-hidden="true" className="text-black/20">
                  ·
                </span>
                <span className="tabular-nums">
                  {selectedIndex + 1} / {sounds.length}
                </span>
              </div>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={isPlayingAll ? "default" : "outline"}
                    size="xs"
                    aria-pressed={isPlayingAll}
                    aria-label={
                      isPlayingAll ? "Stop playing all sounds" : `Play all ${sounds.length} sounds`
                    }
                    onPointerEnter={hoverHandler}
                    onClick={togglePlayAll}
                    className={cn(
                      "whitespace-nowrap",
                      !isPlayingAll && "text-secondary-text hover:text-foreground",
                    )}
                  >
                    {isPlayingAll ? (
                      <>
                        <Square className="size-2.5 fill-current" aria-hidden="true" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Play className="size-3 fill-current" aria-hidden="true" />
                        Play all
                      </>
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent sideOffset={6}>
                  {isPlayingAll
                    ? "Stop sound sequence"
                    : `Play all ${sounds.length} sounds in sequence`}
                </TooltipContent>
              </Tooltip>
            </div>

            <TooltipProvider delayDuration={120} skipDelayDuration={300}>
              <div
                className="grid grid-cols-4 gap-1.5 min-[420px]:grid-cols-6 sm:grid-cols-8 sm:gap-2"
                role="group"
                aria-label="24 UI sounds"
              >
                {sounds.map((sound) => {
                  const current = preview?.id === sound.id ? preview : undefined
                  return (
                    <SamplerPad
                      key={sound.id}
                      sound={sound}
                      current={current}
                      isSelected={selected.id === sound.id}
                      playCount={padPlayCounts[sound.id] ?? 0}
                      onPointerEnter={hoverHandler}
                      onAudition={handlePadAudition}
                      registerRef={registerPadRef}
                    />
                  )
                })}
              </div>
            </TooltipProvider>
          </div>
        </Surface>

        <div
          className="mt-3 flex min-h-7 flex-wrap items-center justify-between gap-3 text-muted-foreground"
          role="status"
          aria-live={isPlayingAll ? "off" : "polite"}
        >
          {isMutedState ? (
            <>
              <span>Sound is off.</span>
              <Button variant="link" size="xs" onClick={turnSoundOn} className="min-h-0 px-0 py-0">
                Turn sound on
              </Button>
            </>
          ) : isErrorState ? (
            <span>{playbackText(selectedPreview, configuration.volume)}</span>
          ) : lastSpatial ? (
            <>
              <span
                key={lastSpatial.seq}
                className="selection-reveal inline-flex items-center gap-2"
              >
                {(selectedPreview?.state === "playing" || isPlayingAll) && (
                  <span
                    aria-hidden="true"
                    className="playground-live-dot size-1.5 rounded-full bg-foreground"
                  />
                )}
                <span>
                  {isPlayingAll ? "Playing" : "Played"}{" "}
                  <span className="font-code text-code text-foreground">{lastSpatial.id}</span> ·{" "}
                  {formatHorizontal(lastSpatial.x)}
                </span>
              </span>
              <span className="text-muted-foreground">{selected.spatial.label}</span>
            </>
          ) : (
            <span>Click any pad to audition.</span>
          )}
        </div>
      </section>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <Button asChild variant="default" size="md" className="group px-5">
          <Link href="/sounds/" onClick={(event) => playUi("click", event)}>
            Explore sounds
            <LinkArrow direction="right" tone="on-primary" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="md" className="px-5">
          <Link href={playgroundHref(selected.id)} onClick={(event) => playUi("click", event)}>
            <SlidersHorizontal className="size-3.5 text-muted-foreground" aria-hidden="true" />
            Playground
          </Link>
        </Button>
      </div>
    </>
  )
}
