"use client"

import { useState, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import { Button, LinkArrow, PageSection, SectionHeader, Surface } from "@pipiu/ui"
import type { SoundId } from "@pipiu/core"
import { useUiSound } from "../hooks/use-ui-sound"
import { SITE_GITHUB_URL, SITE_NPM_CORE_URL } from "../lib/site"
import { spatialFromEvent } from "../lib/spatial"
import { SoundTileButton } from "./sound"
import { ExternalLink, SoundLink } from "./sound-link"

export function HomeOpenSource() {
  const { playCue, stop } = usePipiu()
  const { playUi } = useUiSound()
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
    <PageSection aria-labelledby="home-open-source-heading">
      <SectionHeader
        headingId="home-open-source-heading"
        title="Free and open source."
        description="Thoughtful UI sound belongs in every product. Inspect the synthesis engine, adapt the code, and use exported sounds across your projects."
      />

      <Surface variant="muted" padding="md" className="mt-7">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Surface variant="default" padding="none" radius="xl" className="p-4">
            <div className="flex items-center justify-between gap-2">
              <SoundTileButton
                soundId="success"
                label="Play success cue for MIT-licensed code"
                playId={codePulse}
                size="sm"
                onClick={(event) => auditionCard("success", event)}
              />
            </div>

            <h3 className="mt-3.5 font-semibold text-foreground">MIT-licensed code</h3>
            <p className="mt-1 text-muted-foreground">
              Inspect, modify, and ship the TypeScript core and framework adapters.
            </p>
          </Surface>

          <Surface variant="default" padding="none" radius="xl" className="p-4">
            <div className="flex items-center justify-between gap-2">
              <SoundTileButton
                soundId="sparkle"
                label="Play sparkle cue for exported audio"
                playId={audioPulse}
                size="sm"
                onClick={(event) => auditionCard("sparkle", event)}
              />
            </div>

            <h3 className="mt-3.5 font-semibold text-foreground">Exported audio</h3>
            <p className="mt-1 text-muted-foreground">
              Use and edit exported sounds in personal and commercial projects.
            </p>
          </Surface>
        </div>

        <Surface
          variant="default"
          padding="bar"
          radius="xl"
          className="mt-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-3.5">
            <Button asChild variant="default" size="md" className="group">
              <a
                href={SITE_GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => playUi("click", event)}
              >
                View on GitHub
                <LinkArrow direction="up-right" tone="on-primary" />
              </a>
            </Button>

            <ExternalLink href={SITE_NPM_CORE_URL} variant="muted" size="md">
              View on npm
            </ExternalLink>

            <SoundLink cue="tap" href="/sponsor/" stopOnNavigate variant="muted">
              Sponsor Pipiu
            </SoundLink>

            <SoundLink cue="tap" href="/terms/#code-license" variant="muted">
              License &amp; permissions
            </SoundLink>
          </div>
        </Surface>
      </Surface>
    </PageSection>
  )
}
