"use client"

import { usePipiu } from "@pipiu/react"
import { ArrowUpRight } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import {
  getSponsorHref,
  getVisibleSponsors,
  sponsorTierLabels,
  type SponsorRecord,
} from "../lib/sponsors"
import { SoundLink } from "./sound-link"

export function SponsorShowcase({
  sponsors,
  slotHref = "/sponsor/#tiers",
  slotExternal = false,
}: {
  sponsors: readonly SponsorRecord[]
  slotHref?: string
  slotExternal?: boolean
}) {
  const { stop } = usePipiu()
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
                <div
                  key={sponsor.id}
                  className="rounded-2xl border border-black/[0.1] bg-background p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6"
                >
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
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer sponsored"
                          onClick={(event) => playUi("click", event)}
                          className="group inline-flex items-center gap-1 font-semibold text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
                        >
                          {sponsor.name}
                          <ArrowUpRight
                            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                            aria-hidden="true"
                          />
                        </a>
                      ) : (
                        <span className="font-semibold text-foreground">{sponsor.name}</span>
                      )}
                    </div>

                    <span className="inline-flex items-center rounded-full border border-black/[0.07] bg-[#FAFAFA] px-2.5 py-0.5 font-code text-code text-muted-foreground">
                      {sponsorTierLabels[sponsor.tier]}
                    </span>
                  </div>

                  {sponsor.tagline && <p className="mt-2 text-secondary-text">{sponsor.tagline}</p>}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-black/[0.14] bg-background/80 p-5 sm:p-6">
            <div className="min-w-0">
              <span className="block font-semibold text-foreground">Featured partner spot</span>
              <span className="mt-1 block text-muted-foreground">
                Large full-width showcase on Home, /sponsor/, and /docs/ with your name,
                description, and link.
              </span>
            </div>

            {slotExternal ? (
              <a
                href={slotHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => playUi("click", event)}
                className="group inline-flex min-h-9 shrink-0 items-center gap-1 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
              >
                Become a partner
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                  aria-hidden="true"
                />
              </a>
            ) : (
              <SoundLink
                cue="tap"
                href={slotHref}
                onNavigate={stop}
                className="inline-flex min-h-9 shrink-0 items-center text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
              >
                Become a partner
              </SoundLink>
            )}
          </div>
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
                <div
                  key={sponsor.id}
                  className="rounded-xl border border-black/[0.06] bg-background px-3.5 py-2.5"
                >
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
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        onClick={(event) => playUi("click", event)}
                        className="group inline-flex items-center gap-1 font-semibold text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
                      >
                        {sponsor.name}
                        <ArrowUpRight
                          className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <span className="font-semibold text-foreground">{sponsor.name}</span>
                    )}
                  </div>

                  {sponsor.tagline && (
                    <p className="mt-0.5 text-muted-foreground">{sponsor.tagline}</p>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-dashed border-black/[0.12] bg-background/70 px-3.5 py-2.5">
              <span className="block font-medium text-foreground">Backer slot</span>
              <span className="block text-muted-foreground">Compact studio card</span>
            </div>
            <div className="rounded-xl border border-dashed border-black/[0.12] bg-background/70 px-3.5 py-2.5">
              <span className="block font-medium text-foreground">Backer slot</span>
              <span className="block text-muted-foreground">Compact studio card</span>
            </div>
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
                <a
                  key={sponsor.id}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  onClick={(event) => playUi("click", event)}
                  className="group inline-flex items-center gap-1 rounded-full border border-black/[0.07] bg-background px-3 py-1 text-foreground no-underline transition-colors hover:border-black/[0.16]"
                >
                  <span className={sponsor.github ? "font-code text-code" : undefined}>
                    {label}
                  </span>
                  <ArrowUpRight
                    className="size-3.5 text-muted-foreground transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                    aria-hidden="true"
                  />
                </a>
              ) : (
                <span
                  key={sponsor.id}
                  className="inline-flex items-center rounded-full border border-black/[0.07] bg-background px-3 py-1 text-foreground"
                >
                  {label}
                </span>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center rounded-full border border-dashed border-black/[0.12] bg-background/70 px-3 py-1 font-code text-code text-muted-foreground">
              @your-github
            </span>
            <span className="inline-flex items-center rounded-full border border-dashed border-black/[0.12] bg-background/70 px-3 py-1 font-code text-code text-muted-foreground">
              @supporter
            </span>
            <span className="inline-flex items-center rounded-full border border-dashed border-black/[0.12] bg-background/70 px-3 py-1 font-code text-code text-muted-foreground">
              @supporter
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
