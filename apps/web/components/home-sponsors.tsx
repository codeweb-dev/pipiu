import { PageSection, SectionHeader, Surface, pageContainerVariants } from "@pipiu/ui"
import { SPONSOR_CONFIG, getVisibleSponsors, type SponsorRecord } from "../lib/sponsors"
import { SoundLink } from "./sound-link"
import { SponsorShowcase } from "./sponsor-showcase"
import { SponsorTiersGrid, sponsorTiersContainerClass } from "./sponsor-tiers"

export function HomeSponsors({
  sponsors,
  sponsorUrl = SPONSOR_CONFIG.profileUrl,
}: {
  sponsors: readonly SponsorRecord[]
  sponsorUrl?: string
}) {
  const hasVisibleSponsors = getVisibleSponsors(sponsors).length > 0

  return (
    <PageSection id="sponsors" aria-labelledby="home-sponsors-heading">
      <div className={sponsorTiersContainerClass}>
        <SectionHeader
          headingId="home-sponsors-heading"
          title="Sponsors."
          description="Support independent sound design and open-source maintenance."
          action={
            <SoundLink
              cue="tap"
              hoverSound
              href="/sponsor/"
              stopOnNavigate
              variant="muted"
              arrow="right"
            >
              Sponsor details
            </SoundLink>
          }
        />

        <SponsorTiersGrid sponsorUrl={sponsorUrl} className="mt-7" />
      </div>

      {hasVisibleSponsors && (
        <div className={pageContainerVariants({ size: "md", className: "mt-6" })}>
          <Surface variant="muted" padding="md">
            <SponsorShowcase sponsors={sponsors} slotHref="/sponsor/#tiers" />
          </Surface>
        </div>
      )}
    </PageSection>
  )
}
