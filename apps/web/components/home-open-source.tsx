"use client"

import { useState, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import { ArrowUpRight, Button } from "@pipiu/ui"
import type { SoundId } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import { spatialFromEvent } from "../lib/spatial"
import { SoundIcon } from "./sound-icons"
import { SoundLink } from "./sound-link"

export function HomeOpenSource() {
  const { playCue, stop } = usePipiu()
  const { playUi, onIconHover } = useUiSound()
  const [codePulse, setCodePulse] = useState(0)
  const [audioPulse, setAudioPulse] = useState(0)

  function auditionCard(
    id: Extract<SoundId, "success" | "sparkle">,
    event: MouseEvent<HTMLElement>,
  ) {
    if (id === "success") {
      setCodePulse((count) => count + 1)
    } else {
      setAudioPulse((count) => count + 1)
    }
    stop()
    void playCue(id, {
      spatial: spatialFromEvent(event, { distance: 0.28, intensity: 0.85 }),
    }).catch(() => {})
  }

  return (
    <section
      aria-labelledby="home-open-source-heading"
      className="mt-16 border-t border-black/[0.06] pt-14 sm:mt-20 sm:pt-16"
    >
      <h2 id="home-open-source-heading" className="text-foreground">
        Free and open source.
      </h2>
      <p className="mt-1.5 text-secondary-text">
        Thoughtful UI sound belongs in every product. Inspect the synthesis engine, adapt the code,
        and use exported sounds across your projects.
      </p>

      <div className="mt-7 rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-black/[0.06] bg-background p-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label="Play success cue for MIT-licensed code"
                onPointerEnter={onIconHover}
                onClick={(event) => auditionCard("success", event)}
                className="home-tile-icon-btn inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-black/[0.07] bg-[#FAFAFA] text-foreground transition-[border-color,box-shadow] duration-150 hover:border-black/[0.15] hover:shadow-[0_2px_5px_rgba(0,0,0,0.04)]"
              >
                <span className="home-tile-icon inline-flex items-center justify-center">
                  <SoundIcon id="success" playId={codePulse} className="size-5" />
                </span>
              </button>
              <span className="rounded-full border border-black/[0.07] bg-[#FAFAFA] px-2.5 py-0.5 font-code text-code text-muted-foreground">
                MIT
              </span>
            </div>

            <h3 className="mt-3.5 font-semibold text-foreground">MIT-licensed code</h3>
            <p className="mt-1 text-muted-foreground">
              Inspect, modify, and ship the TypeScript engine and React hook.
            </p>
          </div>

          <div className="rounded-xl border border-black/[0.06] bg-background p-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label="Play sparkle cue for exported audio"
                onPointerEnter={onIconHover}
                onClick={(event) => auditionCard("sparkle", event)}
                className="home-tile-icon-btn inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-black/[0.07] bg-[#FAFAFA] text-foreground transition-[border-color,box-shadow] duration-150 hover:border-black/[0.15] hover:shadow-[0_2px_5px_rgba(0,0,0,0.04)]"
              >
                <span className="home-tile-icon inline-flex items-center justify-center">
                  <SoundIcon id="sparkle" playId={audioPulse} className="size-5" />
                </span>
              </button>
              <span className="rounded-full border border-black/[0.07] bg-[#FAFAFA] px-2.5 py-0.5 font-code text-code text-muted-foreground">
                24 cues
              </span>
            </div>

            <h3 className="mt-3.5 font-semibold text-foreground">Exported audio</h3>
            <p className="mt-1 text-muted-foreground">
              Use and edit exported sounds in personal and commercial projects.
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.06] bg-background px-4 py-3">
          <div className="flex flex-wrap items-center gap-3.5">
            <Button
              asChild
              variant="default"
              className="min-h-10 rounded-full px-4 shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
            >
              <a
                href="https://github.com/codeweb-dev/pipiu"
                target="_blank"
                rel="noopener noreferrer"
                onPointerEnter={onIconHover}
                onClick={(event) => playUi("click", event)}
                className="group"
              >
                View on GitHub
                <ArrowUpRight
                  className="size-3.5 text-primary-foreground/80 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                  aria-hidden="true"
                />
              </a>
            </Button>

            <SoundLink
              cue="tap"
              href="/terms/#code-license"
              className="text-muted-foreground underline decoration-black/15 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
            >
              License &amp; permissions
            </SoundLink>
          </div>

          <span className="font-code text-code text-muted-foreground">codeweb-dev/pipiu</span>
        </div>
      </div>
    </section>
  )
}
