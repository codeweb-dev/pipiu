"use client"

import Link from "next/link"
import { useState, type CSSProperties, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import {
  Badge,
  Button,
  Chip,
  LinkArrow,
  PageContainer,
  Play,
  RotateCcw,
  Surface,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { spatialFromEvent } from "../lib/spatial"
import { ErrorIcon } from "./sound-icons/feedback"
import { SoundIconShell } from "./sound-icons/shell"

const ERROR_DURATION = 195
const ERROR_NAME = "Error"
const ERROR_DESCRIPTION = "Crisp descending double knock"
const ERROR_WAVEFORM_PATH =
  "M1.5 6.76v86.48M4.5 4v92M7.5 19.64v60.72M10.5 29.76v40.48M13.5 35.74v28.52M16.5 37.58v24.84M19.5 40.34v19.32M22.5 42.18v15.64M25.5 43.56v12.88M28.5 45.4v9.2M31.5 46.32v7.36M34.5 47.24v5.52M37.5 48.16v3.68M40.5 48.5v3M43.5 48.5v3M46.5 48.5v3M49.5 38.96v22.08M52.5 4v92M55.5 8.6v82.8M58.5 15.5v69M61.5 25.16v49.68M64.5 31.14v37.72M67.5 36.66v26.68M70.5 38.5v23M73.5 40.34v19.32M76.5 41.72v16.56M79.5 43.1v13.8M82.5 44.02v11.96M85.5 44.94v10.12M88.5 45.86v8.28M91.5 46.78v6.44M94.5 47.24v5.52M97.5 48.16v3.68M100.5 48.5v3M103.5 48.5v3M106.5 48.5v3M109.5 48.5v3M112.5 48.5v3M115.5 48.5v3M118.5 48.5v3"
const ERROR_WAVEFORM_VIEWBOX = "0 0 120 100"

const quickLinks = [
  ["Sounds", "/sounds/"],
  ["Playground", "/playground/"],
  ["Docs", "/docs/"],
] as const

export function ErrorView({
  code,
  title,
  description,
  onReset,
}: {
  code: string
  title: string
  description: string
  onReset?: () => void
}) {
  const [playCount, setPlayCount] = useState(0)
  const { play, preview, configuration, stop } = usePipiu()
  const { playUi, onIconHover } = useUiSound()

  const current = preview?.id === "error" ? preview : undefined
  const isPlaying = current?.state === "playing"
  const state = current?.state
  const label = `${state === "playing" || state === "ended" || state === "starting" ? "Replay" : "Play"} ${ERROR_NAME}`
  const status =
    state === "playing"
      ? "Playing"
      : state === "ended"
        ? "Finished"
        : state === "muted"
          ? configuration.volume === 0
            ? "Preview volume is zero"
            : "Preview muted"
          : ""

  function audition(event: MouseEvent<HTMLButtonElement>) {
    setPlayCount((count) => count + 1)
    void play("error", { spatial: spatialFromEvent(event) }).catch(() => {})
  }

  return (
    <PageContainer className="py-6 sm:py-10">
      <Surface
        asChild
        variant="default"
        padding="none"
        className="editor playground-reveal overflow-hidden border-black/[0.08]"
      >
        <section data-state={isPlaying ? "playing" : undefined}>
          <div className="p-5 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3.5">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-label={label}
                      onClick={audition}
                      className="home-tile-icon-btn studio-stage-icon relative inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-black/[0.08] bg-[#FAFAFA] text-foreground shadow-[0_1px_1px_rgba(0,0,0,0.02)] transition-[border-color,box-shadow,transform] duration-150 hover:border-black/[0.16] hover:shadow-[0_2px_6px_rgba(0,0,0,0.04)] active:scale-[0.95] motion-reduce:transition-none motion-reduce:active:scale-100"
                    >
                      <span className="home-tile-icon inline-flex items-center justify-center">
                        <SoundIconShell
                          id="error"
                          artwork={ErrorIcon}
                          playId={playCount}
                          duration={ERROR_DURATION}
                        />
                      </span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent sideOffset={6}>{label}</TooltipContent>
                </Tooltip>
                <div className="min-w-0">
                  <div className="font-semibold text-foreground">{ERROR_NAME}</div>
                  <p className="truncate text-muted-foreground">{ERROR_DESCRIPTION}</p>
                </div>
              </div>
              <Badge variant="subtle" size="md" mono>
                {code}
              </Badge>
            </div>

            <div className="mt-6">
              <h1 tabIndex={-1} className="text-foreground">
                {title}
              </h1>
              <p className="mt-1.5 text-secondary-text">{description}</p>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-full border border-black/[0.07] bg-[#FAFAFA] p-1.5 pr-4">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    className="play group/play relative hover:scale-[1.04] active:scale-[0.94] motion-reduce:hover:scale-100"
                    variant="default"
                    size="icon-lg"
                    aria-label={label}
                    data-playing={isPlaying ? "true" : undefined}
                    onClick={audition}
                  >
                    <Play
                      className="ml-0.5 size-4 fill-current transition-transform duration-150 group-active/play:scale-90 motion-reduce:transition-none motion-reduce:group-active/play:scale-100"
                      aria-hidden="true"
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
              <div className="min-w-0 flex-1">
                <span className="wave" aria-hidden="true">
                  <svg viewBox={ERROR_WAVEFORM_VIEWBOX} preserveAspectRatio="none">
                    <path d={ERROR_WAVEFORM_PATH} />
                  </svg>
                  {isPlaying && current && (
                    <span
                      className="playhead"
                      key={current.request}
                      style={{ "--cue-duration": `${ERROR_DURATION}ms` } as CSSProperties}
                    />
                  )}
                </span>
              </div>
              <span className="duration text-muted-foreground tabular-nums">
                {ERROR_DURATION} ms
              </span>
            </div>

            <p className="sr-only" role="status">
              {status}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {onReset ? (
                <>
                  <Button
                    variant="default"
                    size="md"
                    className="group px-5"
                    onPointerEnter={onIconHover}
                    onClick={(event) => {
                      playUi("click", event)
                      onReset()
                    }}
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Try again
                  </Button>
                  <Button asChild variant="secondary" size="md" className="group px-5">
                    <Link
                      href="/"
                      onNavigate={stop}
                      onPointerEnter={onIconHover}
                      onClick={(event) => playUi("tap", event)}
                    >
                      <LinkArrow direction="left" tone="muted" className="size-4" />
                      Back home
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild variant="default" size="md" className="group px-5">
                    <Link
                      href="/"
                      onNavigate={stop}
                      onPointerEnter={onIconHover}
                      onClick={(event) => playUi("tap", event)}
                    >
                      <LinkArrow direction="left" tone="on-primary" className="size-4" />
                      Back home
                    </Link>
                  </Button>
                  <Button asChild variant="secondary" size="md" className="group px-5">
                    <Link
                      href="/sounds/"
                      onNavigate={stop}
                      onPointerEnter={onIconHover}
                      onClick={(event) => playUi("click", event)}
                    >
                      Browse sounds
                      <LinkArrow direction="right" tone="muted" className="size-4" />
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="bg-[#FAFAFA] px-5 py-4 sm:px-7">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="text-muted-foreground">Jump to</span>
              <nav aria-label="Quick navigation" className="flex flex-wrap items-center gap-1.5">
                {quickLinks.map(([quickLabel, href]) => (
                  <Chip key={href} asChild variant="default" size="sm">
                    <Link
                      href={href}
                      onNavigate={stop}
                      onPointerEnter={onIconHover}
                      onClick={(event) => playUi("tap", event)}
                    >
                      {quickLabel}
                    </Link>
                  </Chip>
                ))}
              </nav>
            </div>
          </div>
        </section>
      </Surface>
    </PageContainer>
  )
}
