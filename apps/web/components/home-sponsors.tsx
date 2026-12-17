"use client"

import { usePipiu } from "@pipiu/react"
import { ArrowRight, ArrowUpRight, Button } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { SPONSOR_CONFIG, type SponsorRecord } from "../lib/sponsors"
import { SoundLink } from "./sound-link"
import { SponsorShowcase } from "./sponsor-showcase"

export function HomeSponsors({ sponsors }: { sponsors: readonly SponsorRecord[] }) {
  const { stop } = usePipiu()
  const { playUi } = useUiSound()

  return (
    <section id="sponsors" aria-labelledby="home-sponsors-heading" className="mt-20 sm:mt-24">
      <h2 id="home-sponsors-heading" className="text-foreground">
        Sponsors.
      </h2>
      <p className="mt-1.5 text-secondary-text">
        Individuals, studios, and companies helping keep Pipiu free, open source, and independently
        crafted.
      </p>

      <div className="mt-7 grid gap-4 rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-4 sm:p-5">
        <SponsorShowcase sponsors={sponsors} slotHref="/sponsor/#tiers" />

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.06] bg-background px-4 py-3">
          <div className="flex flex-wrap items-center gap-3.5">
            <Button
              asChild
              variant="default"
              className="min-h-10 rounded-full px-4 shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
            >
              <SoundLink cue="click" href="/sponsor/" onNavigate={stop} className="group">
                Become a sponsor
                <ArrowRight
                  className="size-3.5 text-primary-foreground/80 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                  aria-hidden="true"
                />
              </SoundLink>
            </Button>

            <a
              href={SPONSOR_CONFIG.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => playUi("click", event)}
              className="group inline-flex min-h-9 w-fit items-center gap-1 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
            >
              GitHub Sponsors
              <ArrowUpRight
                className="size-3.5 opacity-70 transition-[transform,opacity] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                aria-hidden="true"
              />
            </a>

            <SoundLink
              cue="tap"
              href="/sponsor/#tiers"
              onNavigate={stop}
              className="text-muted-foreground underline decoration-black/15 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
            >
              View tiers &amp; perks
            </SoundLink>
          </div>
        </div>
      </div>
    </section>
  )
}
