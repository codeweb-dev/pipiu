"use client"

import { useState, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import {
  Button,
  LinkArrow,
  PageSection,
  SectionHeader,
  Surface,
  pageContainerVariants,
} from "@pipiu/ui"
import type { SoundId } from "@pipiu/core"
import { useUiSound } from "../hooks/use-ui-sound"
import { SITE_GITHUB_URL, SITE_X_URL } from "../lib/site"
import { spatialFromEvent } from "../lib/spatial"
import {
  SPONSOR_CONFIG,
  sponsorFaqItems,
  sponsorSupportAreas,
  type SponsorRecord,
} from "../lib/sponsors"
import { FaqAccordion } from "./faq-accordion"
import { PageEndNav } from "./page-end-nav"
import { SoundTileButton } from "./sound"
import { SoundLink } from "./sound-link"
import { SponsorShowcase } from "./sponsor-showcase"
import { SponsorTiersGrid, sponsorTiersContainerClass } from "./sponsor-tiers"

export function SponsorView({
  sponsorUrl = SPONSOR_CONFIG.profileUrl,
  sponsors,
}: {
  sponsorUrl?: string
  sponsors: readonly SponsorRecord[]
}) {
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({})

  const { playCue, stop } = usePipiu()
  const { playUi, onIconHover } = useUiSound()

  function auditionIcon(key: string, soundId: SoundId, event: MouseEvent<HTMLButtonElement>) {
    setPlayCounts((counts) => ({ ...counts, [key]: (counts[key] ?? 0) + 1 }))
    stop()
    void playCue(soundId, {
      spatial: spatialFromEvent(event, { distance: 0.28, intensity: 0.85 }),
    }).catch(() => {})
  }

  function handleScrollToTiers(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
    playUi("tap", event)
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    document.getElementById("tiers")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })
    window.history.replaceState(null, "", "#tiers")
  }

  return (
    <article className="sponsor-page">
      <header className={pageContainerVariants({ size: "md" })}>
        <div className="flex items-center gap-3">
          <SoundTileButton
            soundId="heart"
            label="Play heart cue"
            playId={playCounts["hero:heart"] ?? 0}
            size="sm"
            onPointerEnter={onIconHover}
            onClick={(event) => auditionIcon("hero:heart", "heart", event)}
          />
          <h1 tabIndex={-1} className="text-foreground">
            Sponsor Pipiu
          </h1>
        </div>

        <p className="mt-3 text-secondary-text">
          Support independent sound design, spatial audio, and free open-source packages.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button asChild variant="default" size="md" className="group">
            <a
              href={sponsorUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => playUi("click", event)}
            >
              Sponsor on GitHub
              <LinkArrow direction="up-right" tone="on-primary" />
            </a>
          </Button>

          <Button asChild variant="secondary" size="md">
            <a href="#tiers" onPointerEnter={onIconHover} onClick={handleScrollToTiers}>
              View tiers
            </a>
          </Button>
        </div>
      </header>

      <PageSection
        id="what-it-funds"
        aria-labelledby="what-it-funds-heading"
        spacing="md"
        className={pageContainerVariants({ size: "md" })}
      >
        <SectionHeader
          headingId="what-it-funds-heading"
          title="What sponsorship supports."
          description="Direct funding for new sounds, packages, and docs."
        />

        <Surface variant="muted" padding="md" className="mt-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {sponsorSupportAreas.map((area) => {
              const key = `area:${area.id}`
              return (
                <Surface key={area.id} variant="default" padding="none" radius="xl" className="p-4">
                  <SoundTileButton
                    soundId={area.soundId}
                    label={`Play ${area.soundId} cue for ${area.title}`}
                    playId={playCounts[key] ?? 0}
                    size="sm"
                    onPointerEnter={onIconHover}
                    onClick={(event) => auditionIcon(key, area.soundId, event)}
                  />

                  <h3 className="mt-3.5 font-semibold text-foreground">{area.title}</h3>
                  <p className="mt-1 text-muted-foreground">{area.description}</p>
                </Surface>
              )
            })}
          </div>
        </Surface>
      </PageSection>

      <PageSection
        id="tiers"
        aria-labelledby="tiers-heading"
        spacing="md"
        className={sponsorTiersContainerClass}
      >
        <SectionHeader
          headingId="tiers-heading"
          title="Ways to sponsor."
          description="One-time or monthly on GitHub Sponsors. Every tier is credited on Home."
        />

        <SponsorTiersGrid sponsorUrl={sponsorUrl} className="mt-7" />
      </PageSection>

      <PageSection
        id="sponsors"
        aria-labelledby="sponsors-heading"
        spacing="md"
        className={pageContainerVariants({ size: "md" })}
      >
        <SectionHeader
          headingId="sponsors-heading"
          title="Sponsors."
          description="Listed publicly only with permission."
        />

        <Surface variant="muted" padding="md" className="mt-6">
          <SponsorShowcase sponsors={sponsors} slotHref={sponsorUrl} slotExternal />
        </Surface>
      </PageSection>

      <PageSection
        id="other-ways"
        aria-labelledby="other-ways-heading"
        spacing="md"
        className={pageContainerVariants({ size: "md" })}
      >
        <SectionHeader
          headingId="other-ways-heading"
          title="Other ways to help."
          description="Non-financial support helps just as much."
        />

        <Surface variant="subtle" padding="none" divided className="mt-6 border-black/[0.06]">
          <a
            href={SITE_GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => playUi("click", event)}
            className="group flex items-center justify-between gap-4 rounded-t-[15px] px-4 py-3.5 no-underline transition-colors duration-150 hover:bg-black/[0.02] sm:px-5"
          >
            <div className="min-w-0">
              <span className="block font-medium text-foreground">Star on GitHub</span>
              <span className="block text-muted-foreground">
                Help developers discover Pipiu or report bugs.
              </span>
            </div>
            <LinkArrow direction="up-right" tone="muted" className="size-4" />
          </a>

          <SoundLink
            cue="tap"
            href="/docs/#contributing"
            stopOnNavigate
            className="group flex items-center justify-between gap-4 px-4 py-3.5 no-underline transition-colors duration-150 hover:bg-black/[0.02] sm:px-5"
          >
            <div className="min-w-0">
              <span className="block font-medium text-foreground">Contribute</span>
              <span className="block text-muted-foreground">
                Share code, presets, or docs improvements.
              </span>
            </div>
            <LinkArrow direction="right" tone="muted" className="size-4" />
          </SoundLink>

          <a
            href={SITE_X_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => playUi("click", event)}
            className="group flex items-center justify-between gap-4 rounded-b-[15px] px-4 py-3.5 no-underline transition-colors duration-150 hover:bg-black/[0.02] sm:px-5"
          >
            <div className="min-w-0">
              <span className="block font-medium text-foreground">Share with @a11endev</span>
              <span className="block text-muted-foreground">
                Tag what you built with Pipiu on X.
              </span>
            </div>
            <LinkArrow direction="up-right" tone="muted" className="size-4" />
          </a>
        </Surface>
      </PageSection>

      <PageSection
        id="faq"
        aria-labelledby="sponsor-faq-heading"
        spacing="md"
        className={pageContainerVariants({ size: "md" })}
      >
        <SectionHeader
          headingId="sponsor-faq-heading"
          title="Sponsor FAQ."
          description="Billing, recognition, and licensing."
        />

        <FaqAccordion items={sponsorFaqItems} className="mt-6" />
      </PageSection>

      <div className={pageContainerVariants({ size: "md" })}>
        <PageEndNav href="/sounds/" label="Explore all 24 sounds" bordered />
      </div>
    </article>
  )
}
