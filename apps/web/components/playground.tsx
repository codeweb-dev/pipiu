"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useLayoutEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  Badge,
  Button,
  IconButton,
  NativeSelect,
  NativeSelectOption,
  Pause,
  RotateCcw,
  Square,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  buttonVariants,
  cn,
} from "@pipiu/ui"
import { usePipiu } from "@pipiu/react"
import type { Preset, SoundOptions } from "pipiu"
import { usePlaygroundEdits } from "../hooks/playground-edits"
import { playgroundHref } from "../lib/sounds"
import { PlayButton, playbackText } from "./sound"
import { Mascot } from "./mascot"
import { PlaygroundSettings } from "./playground-settings"
import { PlaygroundWaveform } from "./playground-waveform"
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
  return (
    <>
      <div className="page-title flex flex-wrap items-center justify-between gap-3">
        <h1 tabIndex={-1}>Playground</h1>
        <label className="inline-flex max-w-full items-center gap-2.5 text-sm font-medium text-foreground">
          Sound
          <NativeSelect
            className="w-44 max-w-full"
            value={sound.id}
            disabled={!choose}
            onChange={(event) => {
              const next = sounds.find(({ id }) => id === event.currentTarget.value)
              if (next) choose?.(next.id)
            }}
          >
            {sounds.map(({ id, name }) => (
              <NativeSelectOption value={id} key={id}>
                {name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
      </div>
      {unknown && (
        <p className="mb-4 text-sm text-secondary-text" role="status">
          That sound isn’t in the library. Showing {sound.name}.
        </p>
      )}
      <Editor key={sound.id} sound={sound} ready={Boolean(choose)} />
      <Link
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "return group mt-6 text-secondary-text hover:text-foreground",
        )}
        href={`/sounds/#${sound.id}`}
      >
        <ArrowLeft
          className="size-4 transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
          aria-hidden="true"
        />{" "}
        Back to sounds
      </Link>
    </>
  )
}

function Editor({ sound, ready }: { sound: Preset; ready: boolean }) {
  const { play, pause, resume, stop, preview, configuration } = usePipiu()
  const [edits, update] = usePlaygroundEdits(sound.id)
  const options = ready ? edits : {}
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

  function change(next: SoundOptions) {
    stop()
    update(next)
  }

  return (
    <div className="split">
      <div className="min-w-0">
        <section
          data-slot="card"
          className="editor flex flex-col gap-3.5 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
          aria-labelledby="preview"
          data-state={state}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="editor-head flex min-w-0 items-center gap-3">
              <Mascot size="compact" className="editor-mascot" />
              <div className="min-w-0">
                <h2
                  id="preview"
                  className="text-[16px] leading-[22px] font-semibold tracking-[-0.015em] text-foreground"
                >
                  Preview
                </h2>
                <p className="mt-0.5 text-sm text-secondary-text">{sound.description}</p>
              </div>
            </div>
            <Badge variant="secondary" className="duration shrink-0">
              {showOriginal && "Original · "}
              {duration} ms
            </Badge>
          </div>

          <div className="transport editor-transport-well flex items-center gap-3 rounded-lg border border-border/80 bg-muted/40 px-3 py-2">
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
                  className="group shrink-0 text-muted-foreground hover:text-foreground"
                  aria-label="Replay from start"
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

          <div className="flex flex-wrap items-center gap-2">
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
            <Button variant="outline" size="sm" disabled={!active} onClick={stop}>
              <Square className="size-3 fill-current" aria-hidden="true" />
              Stop
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-secondary-text hover:text-foreground"
              disabled={!ready}
              onClick={() => listen(true)}
            >
              Play original
            </Button>
          </div>

          <div
            className="status editor-status text-xs text-muted-foreground"
            id="editor-status"
            role="status"
          >
            {playbackText(current, configuration.volume) || "Ready"}
          </div>
        </section>

        <PlaygroundSettings sound={sound} options={options} change={ready ? change : undefined} />
      </div>

      <section className="takeaway min-w-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">Use {sound.name}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <WavDownload sound={sound} options={options} disabled={!ready} />
          </div>
        </div>
        <Frameworks sound={sound.id} options={options} />
      </section>
    </div>
  )
}
