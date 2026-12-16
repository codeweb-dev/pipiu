"use client"

import Link from "next/link"
import { useState, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import { ArrowLeft, ArrowRight, Button, RotateCcw } from "@pipiu/ui"
import { catalog } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import { spatialFromEvent } from "../lib/spatial"
import { Duration, PlayButton, SoundStageButton, Waveform, playbackText } from "./sound"

const errorSound = catalog.find((sound) => sound.id === "error") ?? catalog[0]!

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

  const current = preview?.id === errorSound.id ? preview : undefined
  const isPlaying = current?.state === "playing"
  const status = playbackText(current, configuration.volume)

  function audition(event: MouseEvent<HTMLButtonElement>) {
    setPlayCount((count) => count + 1)
    void play(errorSound.id, { spatial: spatialFromEvent(event) }).catch(console.error)
  }

  return (
    <div className="mx-auto w-full max-w-[640px] px-5 py-6 sm:px-6 sm:py-10">
      <section
        className="editor playground-reveal overflow-hidden rounded-2xl border border-black/[0.08] bg-background"
        data-state={isPlaying ? "playing" : undefined}
      >
        <div className="p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3.5">
              <SoundStageButton
                sound={errorSound}
                preview={current}
                playId={playCount}
                onPlay={audition}
                onPointerEnter={onIconHover}
              />
              <div className="min-w-0">
                <div className="font-semibold text-foreground">{errorSound.name}</div>
                <p className="truncate text-muted-foreground">{errorSound.description}</p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center rounded-full border border-black/[0.07] bg-[#FAFAFA] px-3 py-0.5 font-code text-code text-muted-foreground tabular-nums">
              {code}
            </span>
          </div>

          <div className="mt-6">
            <h1 tabIndex={-1} className="text-foreground">
              {title}
            </h1>
            <p className="mt-1.5 text-secondary-text">{description}</p>
          </div>

          <div className="mt-5 flex items-center gap-3 rounded-full border border-black/[0.07] bg-[#FAFAFA] p-1.5 pr-4">
            <PlayButton
              sound={errorSound}
              preview={current}
              onPlay={audition}
              onPointerEnter={onIconHover}
            />
            <div className="min-w-0 flex-1">
              <Waveform
                id={errorSound.id}
                preview={current}
                duration={errorSound.defaults.duration}
              />
            </div>
            <Duration sound={errorSound} />
          </div>

          <p className="sr-only" role="status">
            {status}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {onReset ? (
              <>
                <Button
                  className="group min-h-10 rounded-full px-5 transition-transform duration-150 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
                  onPointerEnter={onIconHover}
                  onClick={(event) => {
                    playUi("click", event)
                    onReset()
                  }}
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Try again
                </Button>
                <Button
                  asChild
                  variant="secondary"
                  className="group min-h-10 rounded-full border border-black/[0.06] bg-[#F3F3F3] px-5 text-foreground shadow-none transition-[background-color,border-color,transform] duration-150 hover:border-black/[0.1] hover:bg-[#EAEAEA] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <Link
                    href="/"
                    onNavigate={stop}
                    onPointerEnter={onIconHover}
                    onClick={(event) => playUi("tap", event)}
                  >
                    <ArrowLeft
                      className="size-4 text-muted-foreground transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                      aria-hidden="true"
                    />
                    Back home
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button
                  asChild
                  className="group min-h-10 rounded-full px-5 transition-transform duration-150 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <Link
                    href="/"
                    onNavigate={stop}
                    onPointerEnter={onIconHover}
                    onClick={(event) => playUi("tap", event)}
                  >
                    <ArrowLeft
                      className="size-4 transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                      aria-hidden="true"
                    />
                    Back home
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="secondary"
                  className="group min-h-10 rounded-full border border-black/[0.06] bg-[#F3F3F3] px-5 text-foreground shadow-none transition-[background-color,border-color,transform] duration-150 hover:border-black/[0.1] hover:bg-[#EAEAEA] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <Link
                    href="/sounds/"
                    onNavigate={stop}
                    onPointerEnter={onIconHover}
                    onClick={(event) => playUi("click", event)}
                  >
                    Browse sounds
                    <ArrowRight
                      className="size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                      aria-hidden="true"
                    />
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
              {quickLinks.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  onNavigate={stop}
                  onPointerEnter={onIconHover}
                  onClick={(event) => playUi("tap", event)}
                  className="inline-flex min-h-8 items-center rounded-full border border-black/[0.07] bg-background px-3 py-1 text-secondary-text no-underline transition-[border-color,color,transform] duration-150 hover:border-black/[0.15] hover:text-foreground active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </section>
    </div>
  )
}
