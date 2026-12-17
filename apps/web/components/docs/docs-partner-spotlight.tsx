"use client"

import { usePipiu } from "@pipiu/react"
import { ArrowRight, ArrowUpRight } from "@pipiu/ui"
import { useUiSound } from "../../hooks/use-ui-sound"
import { getSponsorHref, getVisibleSponsors, sponsors } from "../../lib/sponsors"
import { SoundLink } from "../sound-link"

export function DocsPartnerSpotlight() {
  const { stop } = usePipiu()
  const { playUi } = useUiSound()

  const partners = getVisibleSponsors(sponsors, "partner")

  return (
    <aside
      aria-labelledby="docs-partner-heading"
      className="mt-10 rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-4 sm:p-5"
    >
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
              <div
                key={partner.id}
                className="rounded-xl border border-black/[0.08] bg-background p-4 sm:p-5"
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
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        onClick={(event) => playUi("click", event)}
                        className="group inline-flex items-center gap-1 font-semibold text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
                      >
                        {partner.name}
                        <ArrowUpRight
                          className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <span className="font-semibold text-foreground">{partner.name}</span>
                    )}
                  </div>

                  <SoundLink
                    cue="tap"
                    href="/sponsor/"
                    onNavigate={stop}
                    className="text-muted-foreground underline decoration-black/15 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
                  >
                    Sponsor Pipiu
                  </SoundLink>
                </div>

                {partner.tagline && <p className="mt-1.5 text-secondary-text">{partner.tagline}</p>}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-black/[0.14] bg-background/80 p-4 sm:p-5">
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
            onNavigate={stop}
            className="group inline-flex min-h-9 shrink-0 items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            Become a partner
            <ArrowRight
              className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </SoundLink>
        </div>
      )}
    </aside>
  )
}
