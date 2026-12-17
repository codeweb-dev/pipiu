"use client"

import { Surface } from "@pipiu/ui"
import { getSponsorHref, getVisibleSponsors, sponsors } from "../../lib/sponsors"
import { ExternalLink, SoundLink } from "../sound-link"

export function DocsPartnerSpotlight() {
  const partners = getVisibleSponsors(sponsors, "partner")

  return (
    <Surface asChild variant="muted" padding="md" className="mt-10">
      <aside aria-labelledby="docs-partner-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span id="docs-partner-heading" className="font-semibold text-foreground">
            Partners
          </span>
          <span className="font-code text-code text-muted-foreground">
            $100 / mo · Docs spotlight
          </span>
        </div>

        {partners.length > 0 ? (
          <div className="mt-3 grid gap-2.5">
            {partners.map((partner) => {
              const href = getSponsorHref(partner)
              return (
                <Surface
                  key={partner.id}
                  variant="default"
                  padding="md"
                  radius="xl"
                  className="border-black/[0.08]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      {partner.logo && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={partner.logo.src}
                          alt={partner.logo.alt}
                          width={partner.logo.width}
                          height={partner.logo.height}
                          loading="lazy"
                          decoding="async"
                          className="max-h-6 w-auto shrink-0 object-contain"
                        />
                      )}
                      {href ? (
                        <ExternalLink href={href} sponsored className="font-semibold">
                          {partner.name}
                        </ExternalLink>
                      ) : (
                        <span className="font-semibold text-foreground">{partner.name}</span>
                      )}
                    </div>

                    <SoundLink cue="tap" href="/sponsor/" stopOnNavigate variant="muted">
                      Sponsor Pipiu
                    </SoundLink>
                  </div>

                  {partner.tagline && (
                    <p className="mt-1.5 text-secondary-text">{partner.tagline}</p>
                  )}
                </Surface>
              )
            })}
          </div>
        ) : (
          <Surface
            variant="dashed"
            padding="md"
            radius="xl"
            className="mt-3 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <span className="block font-semibold text-foreground">Partner spot in Docs</span>
              <span className="mt-1 block text-muted-foreground">
                Featured placement across Pipiu documentation, the home screen, /sponsor/, and{" "}
                <code>README.md</code>.
              </span>
            </div>

            <SoundLink
              cue="tap"
              href="/sponsor/#tiers"
              stopOnNavigate
              variant="default"
              size="md"
              arrow="right"
              className="shrink-0"
            >
              Become a partner
            </SoundLink>
          </Surface>
        )}
      </aside>
    </Surface>
  )
}
