"use client"

import { Button, LinkArrow, PageSection, SectionHeader, Surface } from "@pipiu/ui"
import { SPONSOR_CONFIG, type SponsorRecord } from "../lib/sponsors"
import { ExternalLink, SoundLink } from "./sound-link"
import { SponsorShowcase } from "./sponsor-showcase"

export function HomeSponsors({ sponsors }: { sponsors: readonly SponsorRecord[] }) {
  return (
    <PageSection id="sponsors" aria-labelledby="home-sponsors-heading">
      <SectionHeader
        headingId="home-sponsors-heading"
        title="Sponsors."
        description="Individuals, studios, and companies helping keep Pipiu free, open source, and independently crafted."
      />

      <Surface variant="muted" padding="md" className="mt-7 grid gap-4">
        <SponsorShowcase sponsors={sponsors} slotHref="/sponsor/#tiers" />

        <Surface
          variant="default"
          padding="bar"
          radius="xl"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-3.5">
            <Button asChild variant="default" size="md" className="group">
              <SoundLink cue="click" href="/sponsor/" stopOnNavigate>
                Become a sponsor
                <LinkArrow direction="right" tone="on-primary" />
              </SoundLink>
            </Button>

            <ExternalLink href={SPONSOR_CONFIG.profileUrl} size="md">
              GitHub Sponsors
            </ExternalLink>

            <SoundLink cue="tap" href="/sponsor/#tiers" stopOnNavigate variant="muted">
              View tiers &amp; perks
            </SoundLink>
          </div>
        </Surface>
      </Surface>
    </PageSection>
  )
}
