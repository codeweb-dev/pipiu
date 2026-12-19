import { Button, LinkArrow, PageSection, SectionHeader, Surface } from "@pipiu/ui"
import { SITE_GITHUB_URL, SITE_NPM_CORE_URL } from "../lib/site"
import { AuditionTileButton } from "./audition-tile-button"
import { SoundAnchor } from "./interactive-primitives"
import { ExternalLink, SoundLink } from "./sound-link"

export function HomeOpenSource() {
  return (
    <PageSection aria-labelledby="home-open-source-heading">
      <SectionHeader
        headingId="home-open-source-heading"
        title="Free and open source."
        description="MIT-licensed core and adapters, with exported audio free for personal and commercial projects."
      />

      <Surface variant="muted" padding="md" className="mt-7">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Surface variant="default" padding="none" radius="xl" className="p-4">
            <div className="flex items-center justify-between gap-2">
              <AuditionTileButton
                soundId="success"
                label="Play success cue for MIT-licensed code"
                size="sm"
              />
            </div>

            <h3 className="mt-3.5 font-semibold text-foreground">MIT-licensed code</h3>
            <p className="mt-1 text-muted-foreground">
              Inspect, modify, and ship the TypeScript core and framework adapters.
            </p>
          </Surface>

          <Surface variant="default" padding="none" radius="xl" className="p-4">
            <div className="flex items-center justify-between gap-2">
              <AuditionTileButton
                soundId="sparkle"
                label="Play sparkle cue for exported audio"
                size="sm"
              />
            </div>

            <h3 className="mt-3.5 font-semibold text-foreground">Exported audio</h3>
            <p className="mt-1 text-muted-foreground">
              Use and edit exported sounds in personal and commercial projects.
            </p>
          </Surface>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2.5 px-1">
          <Button asChild variant="default" size="md" className="group">
            <SoundAnchor
              cue="click"
              hoverSound
              href={SITE_GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              View on GitHub
              <LinkArrow direction="up-right" tone="on-primary" />
            </SoundAnchor>
          </Button>

          <ExternalLink href={SITE_NPM_CORE_URL} variant="muted" size="md" hoverSound>
            View on npm
          </ExternalLink>

          <SoundLink cue="tap" hoverSound href="/terms/#code-license" variant="muted">
            License
          </SoundLink>
        </div>
      </Surface>
    </PageSection>
  )
}
