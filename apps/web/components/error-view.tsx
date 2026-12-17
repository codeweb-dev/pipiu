"use client"

import Link from "next/link"
import { useState, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import { Badge, Button, Chip, LinkArrow, PageContainer, RotateCcw, Surface } from "@pipiu/ui"
import { catalog } from "@pipiu/core"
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
  const { playUi } = useUiSound()

  const current = preview?.id === errorSound.id ? preview : undefined
  const isPlaying = current?.state === "playing"
  const status = playbackText(current, configuration.volume)

  function audition(event: MouseEvent<HTMLButtonElement>) {
    setPlayCount((count) => count + 1)
    void play(errorSound.id, { spatial: spatialFromEvent(event) }).catch(console.error)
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
                <SoundStageButton
                  sound={errorSound}
                  preview={current}
                  playId={playCount}
                  onPlay={audition}
                />
                <div className="min-w-0">
                  <div className="font-semibold text-foreground">{errorSound.name}</div>
                  <p className="truncate text-muted-foreground">{errorSound.description}</p>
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
              <PlayButton sound={errorSound} preview={current} onPlay={audition} />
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
                    variant="default"
                    size="md"
                    className="group px-5"
                    onClick={(event) => {
                      playUi("click", event)
                      onReset()
                    }}
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Try again
                  </Button>
                  <Button asChild variant="secondary" size="md" className="group px-5">
                    <Link href="/" onNavigate={stop} onClick={(event) => playUi("tap", event)}>
                      <LinkArrow direction="left" tone="muted" className="size-4" />
                      Back home
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild variant="default" size="md" className="group px-5">
                    <Link href="/" onNavigate={stop} onClick={(event) => playUi("tap", event)}>
                      <LinkArrow direction="left" tone="on-primary" className="size-4" />
                      Back home
                    </Link>
                  </Button>
                  <Button asChild variant="secondary" size="md" className="group px-5">
                    <Link
                      href="/sounds/"
                      onNavigate={stop}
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
                {quickLinks.map(([label, href]) => (
                  <Chip key={href} asChild variant="default" size="sm">
                    <Link href={href} onNavigate={stop} onClick={(event) => playUi("tap", event)}>
                      {label}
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
