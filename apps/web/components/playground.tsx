"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useLayoutEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Button,
  IconButton,
  InfoTooltip,
  Pause,
  RotateCcw,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Square,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
} from "@pipiu/ui"
import { usePipiu } from "@pipiu/react"
import { spatialDefaults, type Preset, type SoundOptions, type SpatialOptions } from "pipiu"
import { usePlaygroundEdits } from "../hooks/playground-edits"
import { useUiSound } from "../hooks/use-ui-sound"
import { playgroundHref } from "../lib/sounds"
import { Frameworks } from "./frameworks"
import { PlaygroundSettings } from "./playground-settings"
import { PlaygroundWaveform } from "./playground-waveform"
import { PlayButton, SoundIcon, SoundStageButton, playbackText } from "./sound"
import { SpatialPreview, type SpatialValues } from "./spatial-preview"
import { WavDownload } from "./wav-download"

export function Playground({ sounds, fallback }: { sounds: readonly Preset[]; fallback: Preset }) {
  const params = useSearchParams()
  const router = useRouter()
  const { stop } = usePipiu()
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
  const { stop } = usePipiu()
  const { playUi } = useUiSound()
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
    playUi("tap", event)
    choose(next.id)
  }

  return (
    <div className="playground-page mx-auto w-full max-w-[640px] px-5 sm:px-6">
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
                size="icon-sm"
                variant="outline"
                disabled={!choose}
                aria-label="Previous sound"
                onClick={(event) => stepSound(-1, event)}
                className="size-9 rounded-full border-black/[0.08] bg-[#FAFAFA] text-muted-foreground shadow-none transition-[border-color,color,transform] duration-150 hover:border-black/[0.16] hover:bg-background hover:text-foreground active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100"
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
                playUi("open", soundTriggerRef.current)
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
              aria-label="Sound"
              className="w-48 max-w-full rounded-full border-black/[0.08] bg-[#FAFAFA] pr-3 pl-3 text-foreground shadow-none transition-colors hover:border-black/[0.16] hover:bg-background"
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
                size="icon-sm"
                variant="outline"
                disabled={!choose}
                aria-label="Next sound"
                onClick={(event) => stepSound(1, event)}
                className="size-9 rounded-full border-black/[0.08] bg-[#FAFAFA] text-muted-foreground shadow-none transition-[border-color,color,transform] duration-150 hover:border-black/[0.16] hover:bg-background hover:text-foreground active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100"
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
        <p
          className="mt-3 rounded-xl border border-black/[0.07] bg-[#FAFAFA] px-3.5 py-2 text-secondary-text"
          role="status"
        >
          That sound isn’t in the library. Showing {sound.name}.
        </p>
      )}

      <Editor key={sound.id} sound={sound} ready={Boolean(choose)} />

      <Link
        className="return group mt-8 -ml-3 inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1.5 text-muted-foreground no-underline transition-[color,background-color,transform] duration-150 hover:bg-[#F3F3F3] hover:text-foreground active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
        href={`/sounds/#${sound.id}`}
        onClick={(event) => {
          stop()
          playUi("back", event)
        }}
      >
        <ArrowLeft
          className="size-4 transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
          aria-hidden="true"
        />{" "}
        Back to sounds
      </Link>
    </div>
  )
}

function Editor({ sound, ready }: { sound: Preset; ready: boolean }) {
  const { play, pause, resume, stop, preview, configuration } = usePipiu()
  const { playUi, onIconHover } = useUiSound()
  const [edits, update] = usePlaygroundEdits(sound.id)
  const options = ready ? edits : {}
  const { spatial: savedSpatial, ...baseEdits } = options
  const spatialObject = savedSpatial && typeof savedSpatial === "object" ? savedSpatial : undefined
  const spatialValues: SpatialValues = {
    x: spatialObject?.x ?? spatialDefaults.x,
    y: spatialObject?.y ?? spatialDefaults.y,
    distance: spatialObject?.distance ?? spatialDefaults.distance,
    intensity: spatialObject?.intensity ?? spatialDefaults.intensity,
  }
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

  function listen(toOriginal = false) {
    setOriginal(toOriginal)
    setIconPlayId((count) => count + 1)
    void play(sound.id, toOriginal ? {} : options).catch(console.error)
  }

  function changeSettings(nextBase: SoundOptions) {
    stop()
    const cleaned = { ...nextBase }
    delete cleaned.spatial
    update(savedSpatial ? { ...cleaned, spatial: savedSpatial } : cleaned)
  }

  function changeSpatial(nextSpatial: SpatialOptions) {
    stop()
    update({ ...baseEdits, spatial: nextSpatial })
  }

  function resetSpatial() {
    stop()
    update(baseEdits)
  }

  function resetAll(event: React.MouseEvent<HTMLButtonElement>) {
    stop()
    update({})
    playUi("click", event)
  }

  function previewAt(coords: SpatialOptions) {
    setOriginal(false)
    setIconPlayId((count) => count + 1)
    void play(sound.id, { ...baseEdits, spatial: coords }).catch(console.error)
  }

  return (
    <>
      <section
        className="editor mt-4 overflow-hidden rounded-2xl border border-black/[0.08] bg-[#FAFAFA] transition-[border-color,box-shadow] duration-200 data-[state=playing]:border-black/[0.2] data-[state=playing]:shadow-[0_3px_14px_rgba(0,0,0,0.05)]"
        aria-labelledby="preview"
        data-state={state}
      >
        <div className="bg-background p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3.5">
              <SoundStageButton
                sound={sound}
                preview={current}
                playId={iconPlayId}
                duration={duration}
                disabled={!ready}
                onPointerEnter={onIconHover}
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
                <span className="duration inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/[0.07] bg-[#FAFAFA] px-3 py-1 text-secondary-text tabular-nums">
                  {hasAnyEdits && !showOriginal && (
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
                  )}
                  {showOriginal && "Original · "}
                  {duration} ms
                </span>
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
              onPointerEnter={onIconHover}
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
                Waveform: a visual representation of the sound&apos;s amplitude over time. Click to
                play.
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton
                  size="icon-sm"
                  variant="ghost"
                  className="group size-9 shrink-0 rounded-full text-muted-foreground hover:bg-[#EFEFEF] hover:text-foreground active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100"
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
              className="rounded-full border-black/[0.08] bg-background px-3.5 shadow-none transition-[background-color,transform] duration-150 hover:bg-[#F3F3F3] active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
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
              className="rounded-full border-black/[0.08] bg-background px-3.5 shadow-none transition-[background-color,transform] duration-150 hover:bg-[#F3F3F3] active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
              disabled={!active}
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
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-full px-3.5 text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-[#EFEFEF] hover:text-foreground active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
                  disabled={!ready}
                  onClick={() => listen(true)}
                >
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
                    className="selection-reveal rounded-full px-3 text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-[#EFEFEF] hover:text-foreground active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
                    disabled={!ready}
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
