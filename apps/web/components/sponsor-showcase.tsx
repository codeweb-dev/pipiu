"use client"

import { Badge, LinkArrow, Surface } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import {
  getSponsorHref,
  getVisibleSponsors,
  sponsorTierLabels,
  type SponsorRecord,
} from "../lib/sponsors"
import { ExternalLink, SoundLink } from "./sound-link"

export function SponsorShowcase({
  sponsors,
  slotHref = "/sponsor/#tiers",
  slotExternal = false,
}: {
  sponsors: readonly SponsorRecord[]
  slotHref?: string
  slotExternal?: boolean
}) {
  const { playUi } = useUiSound()

  const partners = getVisibleSponsors(sponsors, "partner")
  const backers = getVisibleSponsors(sponsors, "backer")
  const supporters = getVisibleSponsors(sponsors, "supporter")

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-foreground">Partners</span>
          <span className="font-code text-code text-muted-foreground">$100 / mo · Home + Docs</span>
        </div>

        {partners.length > 0 ? (
          <div className="grid gap-2.5">
            {partners.map((sponsor) => {
              const href = getSponsorHref(sponsor)
              return (
                <Surface key={sponsor.id} variant="elevated" padding="lg">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      {sponsor.logo && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={sponsor.logo.src}
                          alt={sponsor.logo.alt}
                          width={sponsor.logo.width}
                          height={sponsor.logo.height}
                          loading="lazy"
                          decoding="async"
                          className="max-h-6 w-auto shrink-0 object-contain"
                        />
                      )}
                      {href ? (
                        <ExternalLink href={href} sponsored className="font-semibold">
                          {sponsor.name}
                        </ExternalLink>
                      ) : (
                        <span className="font-semibold text-foreground">{sponsor.name}</span>
                      )}
                    </div>

                    <Badge variant="subtle" size="md" mono>
                      {sponsorTierLabels[sponsor.tier]}
                    </Badge>
                  </div>

                  {sponsor.tagline && <p className="mt-2 text-secondary-text">{sponsor.tagline}</p>}
                </Surface>
              )
            })}
          </div>
        ) : (
          <Surface
            variant="dashed"
            padding="lg"
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <span className="block font-semibold text-foreground">Featured partner spot</span>
              <span className="mt-1 block text-muted-foreground">
                Large full-width showcase on Home, /sponsor/, and /docs/ with your name,
                description, and link.
              </span>
            </div>

            {slotExternal ? (
              <ExternalLink href={slotHref} size="md" className="shrink-0">
                Become a partner
              </ExternalLink>
            ) : (
              <SoundLink
                cue="tap"
                href={slotHref}
                stopOnNavigate
                variant="default"
                size="md"
                className="shrink-0"
              >
                Become a partner
              </SoundLink>
            )}
          </Surface>
        )}
      </div>

      <div className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-foreground">Backers</span>
          <span className="font-code text-code text-muted-foreground">
            $25 / mo · Studios &amp; teams
          </span>
        </div>

        {backers.length > 0 ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {backers.map((sponsor) => {
              const href = getSponsorHref(sponsor)
              return (
                <Surface key={sponsor.id} variant="default" padding="xs" radius="xl">
                  <div className="flex items-center gap-2">
                    {sponsor.logo && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={sponsor.logo.src}
                        alt={sponsor.logo.alt}
                        width={sponsor.logo.width}
                        height={sponsor.logo.height}
                        loading="lazy"
                        decoding="async"
                        className="max-h-5 w-auto shrink-0 object-contain"
                      />
                    )}
                    {href ? (
                      <ExternalLink href={href} sponsored className="font-semibold">
                        {sponsor.name}
                      </ExternalLink>
                    ) : (
                      <span className="font-semibold text-foreground">{sponsor.name}</span>
                    )}
                  </div>

                  {sponsor.tagline && (
                    <p className="mt-0.5 text-muted-foreground">{sponsor.tagline}</p>
                  )}
                </Surface>
              )
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Surface
              variant="dashed"
              padding="xs"
              radius="xl"
              className="border-black/[0.12] bg-background/70"
            >
              <span className="block font-medium text-foreground">Backer slot</span>
              <span className="block text-muted-foreground">Compact studio card</span>
            </Surface>
            <Surface
              variant="dashed"
              padding="xs"
              radius="xl"
              className="border-black/[0.12] bg-background/70"
            >
              <span className="block font-medium text-foreground">Backer slot</span>
              <span className="block text-muted-foreground">Compact studio card</span>
            </Surface>
          </div>
        )}
      </div>

      <div className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-foreground">Supporters</span>
          <span className="font-code text-code text-muted-foreground">
            $5 one-time · GitHub profiles
          </span>
        </div>

        {supporters.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {supporters.map((sponsor) => {
              const href = getSponsorHref(sponsor)
              const label = sponsor.github ? `@${sponsor.github.replace(/^@/, "")}` : sponsor.name
              return href ? (
                <Badge
                  key={sponsor.id}
                  asChild
                  variant="outline"
                  size="lg"
                  className="group no-underline hover:border-black/[0.16]"
                >
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    onClick={(event) => playUi("click", event)}
                  >
                    <span className={sponsor.github ? "font-code text-code" : undefined}>
                      {label}
                    </span>
                    <LinkArrow direction="up-right" tone="muted" />
                  </a>
                </Badge>
              ) : (
                <Badge key={sponsor.id} variant="outline" size="lg">
                  {label}
                </Badge>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Badge variant="dashed" size="lg" mono>
              @your-github
            </Badge>
            <Badge variant="dashed" size="lg" mono>
              @supporter
            </Badge>
            <Badge variant="dashed" size="lg" mono>
              @supporter
            </Badge>
          </div>
        )}
      </div>
    </div>
  )
}
