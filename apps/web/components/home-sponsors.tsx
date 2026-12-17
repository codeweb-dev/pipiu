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
        description="Support independent sound design and open-source maintenance."
      />

      <Surface variant="muted" padding="md" className="mt-7 grid gap-4">
        <SponsorShowcase sponsors={sponsors} slotHref="/sponsor/#tiers" />

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 px-1">
          <Button asChild variant="default" size="md" className="group">
            <SoundLink cue="click" href="/sponsor/" stopOnNavigate>
              Become a sponsor
              <LinkArrow direction="right" tone="on-primary" />
            </SoundLink>
          </Button>

          <ExternalLink href={SPONSOR_CONFIG.profileUrl} variant="muted" size="md">
            GitHub Sponsors
          </ExternalLink>
        </div>
      </Surface>
    </PageSection>
  )
}
