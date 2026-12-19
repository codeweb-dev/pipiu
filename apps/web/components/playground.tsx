"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Badge,
  Button,
  IconButton,
  InfoTooltip,
  LinkArrow,
  PageContainer,
  Pause,
  RotateCcw,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Square,
  Surface,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
} from "@pipiu/ui"
import { usePipiu } from "@pipiu/react"
import { spatialDefaults, type Preset, type SoundOptions, type SpatialOptions } from "@pipiu/core"
import { usePlaygroundEdits } from "../hooks/playground-edits"
import { useUiSound } from "../hooks/use-ui-sound"
import { playgroundHref } from "../lib/sounds"
import { Frameworks } from "./frameworks"
import { PlaygroundSettings } from "./playground-settings"
import { useWebAudioActions } from "./providers"
import { PlaygroundWaveform } from "./playground-waveform"
import { PlayButton, SoundIcon, SoundStageButton, playbackText } from "./sound"
import { SpatialPreview, type SpatialValues } from "./spatial-preview"
import { WavDownload } from "./wav-download"

export function Playground({ sounds, fallback }: { sounds: readonly Preset[]; fallback: Preset }) {
  const params = useSearchParams()
  const router = useRouter()
  const { stop } = useWebAudioActions()
  const id = params.get("sound")
  const selected = sounds.find((sound) => sound.id === id)
  const previous = useRef(id)
  useLayoutEffect(() => {
    if (previous.current !== id) stop()
    previous.current = id
  }, [id, stop])
  return (
    <PlaygroundView
      sounds={sounds}
      sound={selected ?? fallback}
      unknown={id !== null && !selected}
      choose={(sound) => {
        stop()
        router.replace(playgroundHref(sound), { scroll: false })
      }}
    />
  )
}

export function PlaygroundView({
  sounds,
  sound,
  unknown,
  choose,
}: {
  sounds: readonly Preset[]
  sound: Preset
  unknown?: boolean
  choose?: (id: Preset["id"]) => void
}) {
  const { stop } = useWebAudioActions()
  const { playUi, onIconHover } = useUiSound()
  const soundTriggerRef = useRef<HTMLButtonElement>(null)
  const soundJustSelectedRef = useRef(false)

  const currentIndex = Math.max(
    0,
    sounds.findIndex((item) => item.id === sound.id),
  )

  function stepSound(delta: -1 | 1, event: React.MouseEvent<HTMLButtonElement>) {
    if (!choose || sounds.length === 0) return
    const nextIndex = (currentIndex + delta + sounds.length) % sounds.length
    const next = sounds[nextIndex]
    if (!next) return
    stop()
    playUi(delta < 0 ? "back" : "swipe", event)
    choose(next.id)
  }

  return (
    <PageContainer className="playground-page">
      <header>
        <h1 tabIndex={-1} className="text-foreground">
          Playground
        </h1>
        <p className="mt-1.5 text-secondary-text">
          Shape pitch, timing, envelope, and spatial position, then copy the code or download a WAV.
        </p>
      </header>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex max-w-full items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                size="md"
                variant="subtle"
                disabled={!choose}
                aria-label="Previous sound"
                onPointerEnter={onIconHover}
                onClick={(event) => stepSound(-1, event)}
                className="text-muted-foreground hover:bg-background hover:text-foreground"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent>Previous sound</TooltipContent>
          </Tooltip>

          <Select
            value={sound.id}
            disabled={!choose}
            onOpenChange={(open) => {
              if (open) {
                soundJustSelectedRef.current = false
                playUi("pop", soundTriggerRef.current)
              } else if (!soundJustSelectedRef.current) {
                playUi("close", soundTriggerRef.current)
              }
            }}
            onValueChange={(value) => {
              const next = sounds.find(({ id }) => id === value)
              if (!next) return
              soundJustSelectedRef.current = true
              stop()
              playUi("select", soundTriggerRef.current)
              choose?.(next.id)
            }}
          >
            <SelectTrigger
              ref={soundTriggerRef}
              size="md"
              shape="pill"
              aria-label="Sound"
              onPointerEnter={onIconHover}
              className="w-48 max-w-full px-3"
            >
              <span className="flex min-w-0 items-center gap-2">
                <SoundIcon id={sound.id} className="size-4 shrink-0 text-foreground" />
                <SelectValue />
              </span>
            </SelectTrigger>
            <SelectContent>
              {sounds.map(({ id, name }) => (
                <SelectItem key={id} value={id}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                size="md"
                variant="subtle"
                disabled={!choose}
                aria-label="Next sound"
                onPointerEnter={onIconHover}
                onClick={(event) => stepSound(1, event)}
                className="text-muted-foreground hover:bg-background hover:text-foreground"
              >
                <ArrowRight className="size-4" aria-hidden="true" />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent>Next sound</TooltipContent>
          </Tooltip>
        </div>

        <span key={sound.id} className="selection-reveal text-muted-foreground tabular-nums">
          {sound.category} · {sound.spatial.label}
        </span>
      </div>

      {unknown && (
        <Surface
          asChild
          variant="subtle"
          padding="xs"
          radius="xl"
          className="mt-3 text-secondary-text"
        >
          <p role="status">That sound isn’t in the library. Showing {sound.name}.</p>
        </Surface>
      )}

      <Editor key={sound.id} sound={sound} ready={Boolean(choose)} />

      <Button asChild variant="ghost" size="sm" className="return group mt-8 -ml-3 no-underline">
        <Link
          href={`/sounds/#${sound.id}`}
          onPointerEnter={onIconHover}
          onClick={(event) => {
            stop()
            playUi("back", event)
          }}
        >
          <LinkArrow direction="left" className="size-4" />
          Back to sounds
        </Link>
      </Button>
    </PageContainer>
  )
}

const EMPTY_EDITOR_OPTIONS: SoundOptions = Object.freeze({})

function Editor({ sound, ready }: { sound: Preset; ready: boolean }) {
  const { play, pause, resume, stop, preview, configuration } = usePipiu()
  const { playUi, onIconHover } = useUiSound()
  const [edits, update] = usePlaygroundEdits(sound.id)
  const options = ready ? edits : EMPTY_EDITOR_OPTIONS
  const { savedSpatial, baseEdits, spatialValues } = useMemo(() => {
    const { spatial, ...rest } = options
    const spatialObject = spatial && typeof spatial === "object" ? spatial : undefined
    return {
      savedSpatial: spatial,
      baseEdits: rest,
      spatialValues: {
        x: spatialObject?.x ?? spatialDefaults.x,
        y: spatialObject?.y ?? spatialDefaults.y,
        distance: spatialObject?.distance ?? spatialDefaults.distance,
        intensity: spatialObject?.intensity ?? spatialDefaults.intensity,
      } satisfies SpatialValues,
    }
  }, [options])

  const baseEditsRef = useRef(baseEdits)
  const savedSpatialRef = useRef(savedSpatial)
  useLayoutEffect(() => {
    baseEditsRef.current = baseEdits
    savedSpatialRef.current = savedSpatial
  }, [baseEdits, savedSpatial])

  const hasCustomSpatial =
    spatialValues.x !== spatialDefaults.x ||
    spatialValues.y !== spatialDefaults.y ||
    spatialValues.distance !== spatialDefaults.distance ||
    spatialValues.intensity !== spatialDefaults.intensity
  const hasAnyEdits = Object.keys(baseEdits).length > 0 || hasCustomSpatial
  const [original, setOriginal] = useState(false)
  const [iconPlayId, setIconPlayId] = useState(0)
  const [replaySpin, setReplaySpin] = useState(0)
  const current = preview?.id === sound.id ? preview : undefined
  const state = current?.state
  const active =
    state === "starting" || state === "playing" || state === "paused" || state === "resuming"
  const showOriginal = original && active
  const duration = (showOriginal ? undefined : options.duration) ?? sound.defaults.duration
  const key = JSON.stringify(options)
  const previous = useRef(key)
  useLayoutEffect(() => {
    if (previous.current !== key) stop()
    previous.current = key
  }, [key, stop])

  const listen = useCallback(
    (toOriginal = false) => {
      setOriginal(toOriginal)
      setIconPlayId((count) => count + 1)
      void play(sound.id, toOriginal ? {} : options).catch(() => {})
    },
    [options, play, sound.id],
  )

  const changeSettings = useCallback(
    (nextBase: SoundOptions) => {
      stop()
      const cleaned = { ...nextBase }
      delete cleaned.spatial
      const existingSpatial = savedSpatialRef.current
      update(existingSpatial ? { ...cleaned, spatial: existingSpatial } : cleaned)
    },
    [stop, update],
  )

  const changeSpatial = useCallback(
    (nextSpatial: SpatialOptions) => {
      stop()
      update({ ...baseEditsRef.current, spatial: nextSpatial })
    },
    [stop, update],
  )

  const resetSpatial = useCallback(() => {
    stop()
    update(baseEditsRef.current)
  }, [stop, update])

  const resetAll = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      stop()
      update({})
      playUi("click", event)
    },
    [playUi, stop, update],
  )

  const previewAt = useCallback(
    (coords: SpatialOptions) => {
      setOriginal(false)
      setIconPlayId((count) => count + 1)
      void play(sound.id, { ...baseEditsRef.current, spatial: coords }).catch(() => {})
    },
    [play, sound.id],
  )

  return (
    <>
      <Surface
        asChild
        variant="subtle"
        padding="none"
        className="editor mt-4 overflow-hidden transition-[border-color,box-shadow] duration-200 data-[state=playing]:border-black/[0.2] data-[state=playing]:shadow-[0_3px_14px_rgba(0,0,0,0.05)]"
      >
        <section aria-labelledby="preview" data-state={state}>
          <div className="bg-background p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3.5">
                <SoundStageButton
                  sound={sound}
                  preview={current}
                  playId={iconPlayId}
                  duration={duration}
                  disabled={!ready}
                  onPlay={() => listen()}
                />
                <div key={sound.id} className="selection-reveal min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-semibold text-foreground">{sound.name}</span>
                    <h2 id="preview" className="sr-only">
                      Preview
                    </h2>
                  </div>
                  <p className="truncate text-muted-foreground">{sound.description}</p>
                </div>
              </div>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge variant="subtle" size="lg" className="duration text-secondary-text">
                    {hasAnyEdits && !showOriginal && (
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
                    )}
                    {showOriginal && "Original · "}
                    {duration} ms
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  {showOriginal
                    ? `Original preset duration: ${duration} ms`
                    : hasAnyEdits
                      ? `Customized duration: ${duration} ms`
                      : `Sound duration: ${duration} milliseconds`}
                </TooltipContent>
              </Tooltip>
            </div>

            <div className="transport mt-4 flex items-center gap-2.5 rounded-xl border border-black/[0.07] bg-[#FAFAFA] px-2.5 py-2 sm:px-3">
              <PlayButton
                sound={sound}
                preview={current}
                describedBy="editor-status"
                onPlay={() => listen()}
                disabled={!ready}
              />
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    disabled={!ready}
                    aria-label={`Play ${sound.name} waveform`}
                    onClick={() => listen()}
                    className="flex min-h-10 min-w-0 flex-1 cursor-pointer items-center rounded-lg px-1.5 text-left transition-colors hover:bg-black/[0.02] disabled:cursor-not-allowed"
                  >
                    <PlaygroundWaveform
                      id={sound.id}
                      options={options}
                      preview={current}
                      duration={duration}
                      original={showOriginal}
                    />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  Waveform: a visual representation of the sound&apos;s amplitude over time. Click
                  to play.
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButton
                    size="md"
                    variant="ghost"
                    className="group shrink-0"
                    aria-label="Replay from start"
                    onClick={() => {
                      setReplaySpin((count) => count + 1)
                      listen(showOriginal)
                    }}
                    disabled={!ready}
                  >
                    <RotateCcw
                      key={replaySpin}
                      className={cn(
                        "size-4 transition-transform duration-150 group-hover:-rotate-45 motion-reduce:transition-none motion-reduce:group-hover:rotate-0",
                        replaySpin > 0 && "playground-reset-spin",
                      )}
                      aria-hidden="true"
                    />
                  </IconButton>
                </TooltipTrigger>
                <TooltipContent>Replay from start</TooltipContent>
              </Tooltip>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAFAFA] px-4 py-3 sm:px-5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={state !== "paused" && !(state === "playing" && current?.canPause)}
                onClick={() => (state === "paused" ? void resume() : pause())}
              >
                {state === "paused" || state === "resuming" ? (
                  <>
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    Resume
                  </>
                ) : (
                  <>
                    <Pause className="size-3.5" aria-hidden="true" />
                    Pause
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!active}
                onPointerEnter={onIconHover}
                onClick={(event) => {
                  stop()
                  playUi("click", event)
                }}
              >
                <Square className="size-3 fill-current" aria-hidden="true" />
                Stop
              </Button>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="sm" disabled={!ready} onClick={() => listen(true)}>
                    Play original
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  Audition the unedited preset to compare against your changes
                </TooltipContent>
              </Tooltip>
              {hasAnyEdits && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="selection-reveal"
                      disabled={!ready}
                      onPointerEnter={onIconHover}
                      onClick={resetAll}
                    >
                      Reset all
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Reset all sound and spatial settings back to preset defaults
                  </TooltipContent>
                </Tooltip>
              )}
            </div>

            <div
              className="status editor-status inline-flex items-center gap-1.5 text-muted-foreground"
              id="editor-status"
              role="status"
            >
              {state === "playing" && (
                <span
                  aria-hidden="true"
                  className="playground-live-dot size-1.5 rounded-full bg-foreground"
                />
              )}
              <span>{playbackText(current, configuration.volume) || "Ready"}</span>
              <InfoTooltip
                label="About playback status"
                content="Shows the current preview state, such as Ready, Playing, Paused, or muted."
                align="end"
              />
            </div>
          </div>
        </section>
      </Surface>

      <PlaygroundSettings
        sound={sound}
        options={baseEdits}
        change={ready ? changeSettings : undefined}
      />

      <SpatialPreview
        sound={sound}
        spatial={spatialValues}
        isPlaying={state === "playing"}
        disabled={!ready}
        canReset={hasCustomSpatial}
        onChange={changeSpatial}
        onPreview={previewAt}
        onReset={resetSpatial}
      />

      <section className="mt-10">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-foreground">Use {sound.name}</h2>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <WavDownload sound={sound} options={options} disabled={!ready} />
            <InfoTooltip
              label="About WAV export"
              content="Downloads your customized sound as an uncompressed 16-bit, 44.1 kHz stereo WAV file rendered locally in your browser."
              align="end"
            />
          </div>
        </div>
        <Frameworks sound={sound.id} options={options} />
      </section>
    </>
  )
}
