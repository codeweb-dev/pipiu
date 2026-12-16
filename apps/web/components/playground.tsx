"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useLayoutEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  Button,
  IconButton,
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
} from "@pipiu/ui"
import { usePipiu } from "@pipiu/react"
import { spatialDefaults, type Preset, type SpatialOptions, type SoundOptions } from "pipiu"
import { usePlaygroundEdits } from "../hooks/playground-edits"
import { useUiSound } from "../hooks/use-ui-sound"
import { playgroundHref } from "../lib/sounds"
import { PlayButton, SoundIcon, playbackText } from "./sound"
import { PlaygroundSettings } from "./playground-settings"
import { PlaygroundWaveform } from "./playground-waveform"
import { SpatialPreview, type SpatialValues } from "./spatial-preview"
import { Frameworks } from "./frameworks"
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

  return (
    <div className="playground-page mx-auto w-full max-w-[640px] px-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1
          tabIndex={-1}
          className="font-sans text-[20px] leading-tight font-semibold tracking-[-0.02em] text-foreground"
        >
          Playground
        </h1>
        <div className="inline-flex max-w-full items-center gap-2 text-[13px] font-medium text-muted-foreground">
          <span id="playground-sound-label">Sound</span>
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
              aria-labelledby="playground-sound-label"
              className="h-9 w-40 max-w-full rounded-full border-black/[0.08] bg-[#FAFAFA] pr-3 pl-3.5 text-[13.5px] font-medium text-foreground hover:border-black/[0.14]"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sounds.map(({ id, name }) => (
                <SelectItem key={id} value={id}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <p className="mt-1.5 font-sans text-[14.5px] leading-[1.55] tracking-[-0.01em] text-secondary-text">
        Shape pitch, timing, envelope, and spatial position, then copy the code or download a WAV.
      </p>
      {unknown && (
        <p
          className="mt-3 rounded-xl border border-black/[0.07] bg-[#FAFAFA] px-3.5 py-2 text-[13px] text-secondary-text"
          role="status"
        >
          That sound isn’t in the library. Showing {sound.name}.
        </p>
      )}
      <Editor key={sound.id} sound={sound} ready={Boolean(choose)} />
      <Link
        className="return group mt-7 -ml-3 inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-sans text-[13.5px] font-medium text-muted-foreground no-underline transition-[color,background-color,transform] duration-150 hover:bg-[#F3F3F3] hover:text-foreground active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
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
  const [original, setOriginal] = useState(false)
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

  function previewAt(coords: SpatialOptions) {
    setOriginal(false)
    void play(sound.id, { ...baseEdits, spatial: coords }).catch(console.error)
  }

  return (
    <>
      <section
        className="editor mt-5 flex flex-col gap-3.5 rounded-2xl border border-black/[0.07] bg-[#FAFAFA] p-4 transition-[border-color,background-color,box-shadow] duration-150 data-[state=playing]:border-black/[0.18] data-[state=playing]:bg-background data-[state=playing]:shadow-[0_2px_10px_rgba(0,0,0,0.04)] sm:p-5"
        aria-labelledby="preview"
        data-state={state}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="playground-sound-icon inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-black/[0.06] bg-background text-[#262626] shadow-[0_1px_1px_rgba(0,0,0,0.02)]">
              <SoundIcon id={sound.id} />
            </span>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="truncate font-sans text-[15px] leading-5 font-semibold tracking-[-0.015em] text-foreground">
                  {sound.name}
                </span>
                <h2 id="preview" className="sr-only">
                  Preview
                </h2>
              </div>
              <p className="mt-0.5 truncate font-sans text-[13px] leading-snug text-muted-foreground">
                {sound.description}
              </p>
            </div>
          </div>
          <span className="duration shrink-0 rounded-full border border-black/[0.06] bg-background px-2.5 py-1 font-sans text-[12px] font-medium text-secondary-text tabular-nums">
            {showOriginal && "Original · "}
            {duration} ms
          </span>
        </div>

        <div className="transport flex items-center gap-3 rounded-xl border border-black/[0.07] bg-background px-3 py-2.5">
          <PlayButton
            sound={sound}
            preview={current}
            describedBy="editor-status"
            onPlay={() => listen()}
            disabled={!ready}
          />
          <PlaygroundWaveform
            id={sound.id}
            options={options}
            preview={current}
            duration={duration}
            original={showOriginal}
          />
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                size="icon-sm"
                variant="ghost"
                className="group shrink-0 rounded-full text-muted-foreground hover:text-foreground"
                aria-label="Replay from start"
                onPointerEnter={onIconHover}
                onClick={() => listen(showOriginal)}
                disabled={!ready}
              >
                <RotateCcw
                  className="size-4 transition-transform duration-150 group-hover:-rotate-45 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                  aria-hidden="true"
                />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent>Replay from start</TooltipContent>
          </Tooltip>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-full border-black/[0.08] bg-background px-3 text-[13px] font-medium shadow-none hover:bg-[#F3F3F3]"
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
              className="h-8 rounded-full border-black/[0.08] bg-background px-3 text-[13px] font-medium shadow-none hover:bg-[#F3F3F3]"
              disabled={!active}
              onClick={(event) => {
                stop()
                playUi("click", event)
              }}
            >
              <Square className="size-3 fill-current" aria-hidden="true" />
              Stop
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 rounded-full px-3 text-[13px] font-medium text-muted-foreground hover:bg-[#EFEFEF] hover:text-foreground"
              disabled={!ready}
              onClick={() => listen(true)}
            >
              Play original
            </Button>
          </div>

          <div
            className="status editor-status text-[12px] text-muted-foreground"
            id="editor-status"
            role="status"
          >
            {playbackText(current, configuration.volume) || "Ready"}
          </div>
        </div>
      </section>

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

      <PlaygroundSettings
        sound={sound}
        options={baseEdits}
        change={ready ? changeSettings : undefined}
      />

      <section className="mt-8 border-t border-black/[0.06] pt-7">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-sans text-[15px] font-semibold tracking-[-0.015em] text-foreground">
            Use {sound.name}
          </h2>
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <WavDownload sound={sound} options={options} disabled={!ready} />
          </div>
        </div>
        <Frameworks sound={sound.id} options={options} />
      </section>
    </>
  )
}
