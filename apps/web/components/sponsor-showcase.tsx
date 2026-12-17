"use client"

import { usePipiu } from "@pipiu/react"
import { ArrowUpRight } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { sponsorTierLabels, type SponsorRecord } from "../lib/sponsors"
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

  const partners = sponsors.filter((sponsor) => sponsor.tier === "partner")
  const backers = sponsors.filter((sponsor) => sponsor.tier === "backer")
  const supporters = sponsors.filter((sponsor) => sponsor.tier === "supporter")

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-foreground">Partners</span>
          <span className="font-code text-code text-muted-foreground">Featured</span>
        </div>

        {partners.length > 0 ? (
          <div className="grid gap-2.5">
            {partners.map((sponsor) => (
              <div
                key={sponsor.id}
                className="rounded-xl border border-black/[0.08] bg-background p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {sponsor.url ? (
                    <a
                      href={sponsor.url}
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

                  <span className="inline-flex items-center rounded-full border border-black/[0.07] bg-[#FAFAFA] px-2.5 py-0.5 font-code text-code text-muted-foreground">
                    {sponsorTierLabels[sponsor.tier]}
                  </span>
                </div>

                {sponsor.tagline && <p className="mt-1.5 text-secondary-text">{sponsor.tagline}</p>}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-black/[0.14] bg-background/80 p-4 sm:p-5">
            <div className="min-w-0">
              <span className="block font-semibold text-foreground">Featured partner slot</span>
              <span className="mt-0.5 block text-muted-foreground">
                Full-width card with name, description, and link.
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
                Sponsor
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
                Sponsor
              </SoundLink>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-foreground">Backers</span>
          <span className="font-code text-code text-muted-foreground">Studios &amp; teams</span>
        </div>

        {backers.length > 0 ? (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {backers.map((sponsor) => (
              <div
                key={sponsor.id}
                className="rounded-xl border border-black/[0.06] bg-background px-4 py-3.5"
              >
                {sponsor.url ? (
                  <a
                    href={sponsor.url}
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

                {sponsor.tagline && <p className="mt-1 text-muted-foreground">{sponsor.tagline}</p>}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-dashed border-black/[0.12] bg-background/70 px-4 py-3">
              <span className="block font-medium text-foreground">Backer slot</span>
              <span className="block text-muted-foreground">Studio or indie team card</span>
            </div>
            <div className="rounded-xl border border-dashed border-black/[0.12] bg-background/70 px-4 py-3">
              <span className="block font-medium text-foreground">Backer slot</span>
              <span className="block text-muted-foreground">Studio or indie team card</span>
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-foreground">Supporters</span>
          <span className="font-code text-code text-muted-foreground">Individuals</span>
        </div>

        {supporters.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {supporters.map((sponsor) =>
              sponsor.url ? (
                <a
                  key={sponsor.id}
                  href={sponsor.url}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  onClick={(event) => playUi("click", event)}
                  className="group inline-flex items-center gap-1 rounded-full border border-black/[0.07] bg-background px-3.5 py-1.5 text-foreground no-underline transition-colors hover:border-black/[0.16]"
                >
                  <span>{sponsor.name}</span>
                  <ArrowUpRight
                    className="size-3.5 text-muted-foreground transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                    aria-hidden="true"
                  />
                </a>
              ) : (
                <span
                  key={sponsor.id}
                  className="inline-flex items-center rounded-full border border-black/[0.07] bg-background px-3.5 py-1.5 text-foreground"
                >
                  {sponsor.name}
                </span>
              ),
            )}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center rounded-full border border-dashed border-black/[0.12] bg-background/70 px-3.5 py-1 text-muted-foreground">
              Your name
            </span>
            <span className="inline-flex items-center rounded-full border border-dashed border-black/[0.12] bg-background/70 px-3.5 py-1 text-muted-foreground">
              Supporter
            </span>
            <span className="inline-flex items-center rounded-full border border-dashed border-black/[0.12] bg-background/70 px-3.5 py-1 text-muted-foreground">
              Supporter
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
