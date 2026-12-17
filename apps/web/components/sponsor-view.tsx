"use client"

import Link from "next/link"
import { useEffect, useRef, useState, type MouseEvent } from "react"
import { usePipiu } from "@pipiu/react"
import {
  ArrowRight,
  ArrowUpRight,
  Button,
  Check,
  ChevronDown,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Copy,
  cn,
} from "@pipiu/ui"
import type { SoundId } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import { SITE_GITHUB_URL, SITE_X_URL } from "../lib/site"
import { spatialFromEvent } from "../lib/spatial"
import {
  buildSponsorInquiryNote,
  sponsorFaqItems,
  sponsorSupportAreas,
  sponsorTiers,
  type SponsorRecord,
} from "../lib/sponsors"
import { SoundIcon } from "./sound-icons"
import { SoundLink } from "./sound-link"
import { SponsorShowcase } from "./sponsor-showcase"

export function SponsorView({
  sponsorUrl,
  sponsors,
}: {
  sponsorUrl?: string
  sponsors: readonly SponsorRecord[]
}) {
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({})
  const [copiedKey, setCopiedKey] = useState<string>()
  const [copyStatusText, setCopyStatusText] = useState("")
  const [openFaq, setOpenFaq] = useState<Record<string, boolean>>({})

  const copyTimerRef = useRef<number | undefined>(undefined)
  const faqTriggerRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const { playCue, stop } = usePipiu()
  const { playUi, onIconHover } = useUiSound()

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  function auditionIcon(key: string, soundId: SoundId, event: MouseEvent<HTMLButtonElement>) {
    setPlayCounts((counts) => ({ ...counts, [key]: (counts[key] ?? 0) + 1 }))
    stop()
    void playCue(soundId, {
      spatial: spatialFromEvent(event, { distance: 0.28, intensity: 0.85 }),
    }).catch(() => {})
  }

  async function handleCopyNote(
    key: string,
    tierName: string | undefined,
    event: MouseEvent<HTMLButtonElement>,
  ) {
    try {
      if (typeof window === "undefined" || !navigator.clipboard?.writeText) {
        playUi("error", event)
        setCopyStatusText("Clipboard is unavailable in this browser.")
        return
      }
      await navigator.clipboard.writeText(buildSponsorInquiryNote(tierName))
      setCopiedKey(key)
      setCopyStatusText(
        tierName
          ? `Copied ${tierName} sponsorship inquiry note to clipboard.`
          : "Copied sponsorship inquiry note to clipboard.",
      )
      playUi("success", event)
      if (copyTimerRef.current !== undefined) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? undefined : current))
        copyTimerRef.current = undefined
      }, 1600)
    } catch {
      playUi("error", event)
      setCopyStatusText("Could not copy sponsorship inquiry note.")
    }
  }

  function handleFaqOpenChange(id: string, nextOpen: boolean) {
    setOpenFaq((prev) => ({ ...prev, [id]: nextOpen }))
    playUi(nextOpen ? "open" : "close", faqTriggerRefs.current[id])
  }

  const primaryCtaHref = sponsorUrl ?? SITE_X_URL
  const primaryCtaLabel = sponsorUrl ? "Become a sponsor" : "Sponsor via X"

  return (
    <article className="sponsor-page mx-auto w-full max-w-[640px] px-5 sm:px-6">
      <p className="sr-only" aria-live="polite">
        {copyStatusText}
      </p>

      <header>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Play heart cue"
            onPointerEnter={onIconHover}
            onClick={(event) => auditionIcon("hero:heart", "heart", event)}
            className="home-tile-icon-btn inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-black/[0.07] bg-[#FAFAFA] text-foreground transition-[border-color,box-shadow,transform] duration-150 hover:border-black/[0.15] hover:shadow-[0_2px_5px_rgba(0,0,0,0.04)] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <span className="home-tile-icon inline-flex items-center justify-center">
              <SoundIcon id="heart" playId={playCounts["hero:heart"] ?? 0} className="size-5" />
            </span>
          </button>
          <h1 tabIndex={-1} className="text-foreground">
            Sponsor Pipiu
          </h1>
        </div>

        <p className="mt-2 text-muted-foreground">
          Help keep Pipiu free, open source, and independently crafted.
        </p>

        <p className="mt-4 text-secondary-text">
          Pipiu ships 24 procedurally synthesized Web Audio sounds, native spatial audio,
          multi-framework adapters, and offline WAV export with zero external audio files, zero
          tracking, and no paywalls—built independently by Allen Labrague.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button
            asChild
            variant="default"
            className="min-h-10 rounded-full px-4 shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
          >
            <a
              href={primaryCtaHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => playUi("click", event)}
              className="group"
            >
              {primaryCtaLabel}
              <ArrowUpRight
                className="size-3.5 text-primary-foreground/80 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                aria-hidden="true"
              />
            </a>
          </Button>

          <Button
            type="button"
            variant="secondary"
            onPointerEnter={onIconHover}
            onClick={(event) => void handleCopyNote("hero", undefined, event)}
            className="min-h-10 rounded-full border border-black/[0.06] bg-[#F3F3F3] px-4 text-foreground shadow-none transition-[background-color,border-color,transform] duration-150 hover:border-black/[0.1] hover:bg-[#EAEAEA] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            {copiedKey === "hero" ? (
              <>
                <Check className="size-3.5 text-foreground" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <span>Copy inquiry note</span>
              </>
            )}
          </Button>

          <a
            href={SITE_GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            onPointerEnter={onIconHover}
            onClick={(event) => playUi("click", event)}
            className="group inline-flex min-h-9 w-fit items-center gap-1 text-muted-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
          >
            View on GitHub
            <ArrowUpRight
              className="size-3.5 opacity-70 transition-[transform,opacity] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </a>
        </div>
      </header>

      <section
        id="what-it-funds"
        aria-labelledby="what-it-funds-heading"
        className="mt-14 sm:mt-16"
      >
        <h2 id="what-it-funds-heading" className="text-foreground">
          What sponsorship supports.
        </h2>
        <p className="mt-1.5 text-secondary-text">
          Contributions directly fund engineering time, acoustic tuning, and hosting across the
          library.
        </p>

        <div className="mt-6 rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {sponsorSupportAreas.map((area) => {
              const key = `area:${area.id}`
              return (
                <div
                  key={area.id}
                  className="rounded-xl border border-black/[0.06] bg-background p-4"
                >
                  <button
                    type="button"
                    aria-label={`Play ${area.soundId} cue for ${area.title}`}
                    onPointerEnter={onIconHover}
                    onClick={(event) => auditionIcon(key, area.soundId, event)}
                    className="home-tile-icon-btn inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-black/[0.07] bg-[#FAFAFA] text-foreground transition-[border-color,box-shadow,transform] duration-150 hover:border-black/[0.15] hover:shadow-[0_2px_5px_rgba(0,0,0,0.04)] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
                  >
                    <span className="home-tile-icon inline-flex items-center justify-center">
                      <SoundIcon
                        id={area.soundId}
                        playId={playCounts[key] ?? 0}
                        className="size-5"
                      />
                    </span>
                  </button>

                  <h3 className="mt-3.5 font-semibold text-foreground">{area.title}</h3>
                  <p className="mt-1 text-muted-foreground">{area.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="tiers" aria-labelledby="tiers-heading" className="mt-14 sm:mt-16">
        <h2 id="tiers-heading" className="text-foreground">
          Ways to sponsor.
        </h2>
        <p className="mt-1.5 text-secondary-text">
          Support Pipiu with a one-time contribution—as an individual, studio, or product team.
          Every tier is recognized on the home screen.
        </p>

        <div className="mt-6 grid gap-3 rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-4 sm:p-5">
          {sponsorTiers.map((tier) => {
            const key = `tier:${tier.id}`
            const tierHref = tier.url ?? sponsorUrl
            const isCopied = copiedKey === key
            return (
              <div
                key={tier.id}
                className="rounded-xl border border-black/[0.06] bg-background p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label={`Play ${tier.soundId} cue for ${tier.name} tier`}
                      onPointerEnter={onIconHover}
                      onClick={(event) => auditionIcon(key, tier.soundId, event)}
                      className="home-tile-icon-btn inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-black/[0.07] bg-[#FAFAFA] text-foreground transition-[border-color,box-shadow,transform] duration-150 hover:border-black/[0.15] hover:shadow-[0_2px_5px_rgba(0,0,0,0.04)] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
                    >
                      <span className="home-tile-icon inline-flex items-center justify-center">
                        <SoundIcon
                          id={tier.soundId}
                          playId={playCounts[key] ?? 0}
                          className="size-5"
                        />
                      </span>
                    </button>
                    <div>
                      <h3 className="font-semibold text-foreground">{tier.name}</h3>
                      <p className="text-muted-foreground">{tier.audience}</p>
                    </div>
                  </div>

                  <span className="inline-flex items-center rounded-full border border-black/[0.07] bg-[#FAFAFA] px-2.5 py-0.5 font-code text-code text-muted-foreground">
                    {tier.amountLabel ?? tier.cadence}
                  </span>
                </div>

                <p className="mt-3.5 text-secondary-text">{tier.summary}</p>

                <ul className="mt-3 grid list-disc gap-1.5 pl-5 text-secondary-text">
                  {tier.perks.map((perk) => (
                    <li key={perk}>{perk}</li>
                  ))}
                </ul>

                <div className="mt-4">
                  {tierHref ? (
                    <a
                      href={tierHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onPointerEnter={onIconHover}
                      onClick={(event) => playUi("click", event)}
                      className="group inline-flex min-h-9 w-fit items-center gap-1 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
                    >
                      Sponsor as {tier.name}
                      <ArrowUpRight
                        className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                        aria-hidden="true"
                      />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onPointerEnter={onIconHover}
                      onClick={(event) => void handleCopyNote(key, tier.name, event)}
                      className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.07] bg-[#FAFAFA] px-3.5 py-1 text-foreground transition-[background-color,border-color,transform] duration-150 hover:border-black/[0.15] hover:bg-[#F3F3F3] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
                    >
                      {isCopied ? (
                        <>
                          <Check className="size-3.5 text-foreground" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
                          <span>Copy {tier.name} note</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.06] bg-background px-4 py-3">
            <div className="flex flex-wrap items-center gap-3.5">
              <Button
                asChild
                variant="default"
                className="min-h-10 rounded-full px-4 shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
              >
                <a
                  href={primaryCtaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => playUi("click", event)}
                  className="group"
                >
                  {primaryCtaLabel}
                  <ArrowUpRight
                    className="size-3.5 text-primary-foreground/80 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                    aria-hidden="true"
                  />
                </a>
              </Button>

              <a
                href={SITE_GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                onPointerEnter={onIconHover}
                onClick={(event) => playUi("click", event)}
                className="group inline-flex min-h-9 w-fit items-center gap-1 text-muted-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
              >
                View on GitHub
                <ArrowUpRight
                  className="size-3.5 opacity-70 transition-[transform,opacity] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                  aria-hidden="true"
                />
              </a>

              <SoundLink
                cue="tap"
                href="/license/"
                onNavigate={stop}
                className="text-muted-foreground underline decoration-black/15 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
              >
                License &amp; permissions
              </SoundLink>
            </div>
          </div>
        </div>
      </section>

      <section id="sponsors" aria-labelledby="sponsors-heading" className="mt-14 sm:mt-16">
        <h2 id="sponsors-heading" className="text-foreground">
          Sponsors.
        </h2>
        <p className="mt-1.5 text-secondary-text">
          People, studios, and companies helping keep Pipiu free for everyone.
        </p>

        <div className="mt-6 rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-4 sm:p-5">
          <SponsorShowcase sponsors={sponsors} slotHref={primaryCtaHref} slotExternal />
        </div>
      </section>

      <section id="other-ways" aria-labelledby="other-ways-heading" className="mt-14 sm:mt-16">
        <h2 id="other-ways-heading" className="text-foreground">
          Other ways to help.
        </h2>
        <p className="mt-1.5 text-secondary-text">
          Non-financial support makes just as much difference to an open-source library.
        </p>

        <div className="mt-6 divide-y divide-black/[0.06] rounded-2xl border border-black/[0.06] bg-[#FAFAFA]">
          <a
            href={SITE_GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => playUi("click", event)}
            className="group flex items-center justify-between gap-4 rounded-t-[15px] px-4 py-3.5 no-underline transition-colors duration-150 hover:bg-black/[0.02] sm:px-5"
          >
            <div className="min-w-0">
              <span className="block font-medium text-foreground">Star &amp; share on GitHub</span>
              <span className="block text-muted-foreground">
                Help other developers discover Pipiu and report edge cases.
              </span>
            </div>
            <ArrowUpRight
              className="size-4 shrink-0 text-muted-foreground transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </a>

          <SoundLink
            cue="tap"
            href="/docs/#contributing"
            onNavigate={stop}
            className="group flex items-center justify-between gap-4 px-4 py-3.5 no-underline transition-colors duration-150 hover:bg-black/[0.02] sm:px-5"
          >
            <div className="min-w-0">
              <span className="block font-medium text-foreground">
                Contribute code, presets, or docs
              </span>
              <span className="block text-muted-foreground">
                Review the contributing guide and workspace conventions.
              </span>
            </div>
            <ArrowRight
              className="size-4 shrink-0 text-muted-foreground transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </SoundLink>

          <a
            href={SITE_X_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => playUi("click", event)}
            className="group flex items-center justify-between gap-4 rounded-b-[15px] px-4 py-3.5 no-underline transition-colors duration-150 hover:bg-black/[0.02] sm:px-5"
          >
            <div className="min-w-0">
              <span className="block font-medium text-foreground">
                Share what you built with @a11endev
              </span>
              <span className="block text-muted-foreground">
                Tag your site, app, or custom WAV experiments using Pipiu.
              </span>
            </div>
            <ArrowUpRight
              className="size-4 shrink-0 text-muted-foreground transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </a>
        </div>
      </section>

      <section id="faq" aria-labelledby="sponsor-faq-heading" className="mt-14 sm:mt-16">
        <h2 id="sponsor-faq-heading" className="text-foreground">
          Sponsor FAQ.
        </h2>
        <p className="mt-1.5 text-secondary-text">
          Common questions about supporting Pipiu, recognition, and licensing.
        </p>

        <div className="mt-6 divide-y divide-black/[0.06] rounded-2xl border border-black/[0.06] bg-[#FAFAFA]">
          {sponsorFaqItems.map((item, index) => {
            const isOpen = Boolean(openFaq[item.id])
            const isFirst = index === 0
            const isLast = index === sponsorFaqItems.length - 1

            return (
              <Collapsible
                key={item.id}
                open={isOpen}
                onOpenChange={(nextOpen) => handleFaqOpenChange(item.id, nextOpen)}
              >
                <h3>
                  <CollapsibleTrigger asChild>
                    <button
                      ref={(node) => {
                        faqTriggerRefs.current[item.id] = node
                      }}
                      type="button"
                      className={cn(
                        "group flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 px-4 py-3.5 text-left font-medium text-foreground transition-colors duration-150 hover:bg-black/[0.02] sm:px-5",
                        isFirst && "rounded-t-[15px]",
                        isLast && !isOpen && "rounded-b-[15px]",
                        isOpen && "bg-background",
                      )}
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={cn(
                          "size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:text-foreground motion-reduce:transition-none",
                          isOpen && "rotate-180 text-foreground",
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  </CollapsibleTrigger>
                </h3>
                <CollapsibleContent
                  className={cn(
                    "bg-background px-4 pb-4 sm:px-5 sm:pb-5",
                    isLast && "rounded-b-[15px]",
                  )}
                >
                  <p className="text-secondary-text">{item.answer}</p>
                  {item.links?.length ? (
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                      {item.links.map((link) => (
                        <SoundLink
                          key={link.href}
                          cue="tap"
                          href={link.href}
                          onNavigate={stop}
                          className="group inline-flex w-fit items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
                        >
                          {link.label}
                          <ArrowRight
                            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                            aria-hidden="true"
                          />
                        </SoundLink>
                      ))}
                    </div>
                  ) : null}
                </CollapsibleContent>
              </Collapsible>
            )
          })}
        </div>
      </section>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.06] pt-6">
        <Link
          href="/sounds/"
          onNavigate={stop}
          onClick={(event) => playUi("tap", event)}
          className="group inline-flex min-h-9 items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
        >
          Explore all 24 sounds
          <ArrowRight
            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
            aria-hidden="true"
          />
        </Link>

        <button
          type="button"
          onClick={(event) => {
            playUi("back", event)
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
            window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })
          }}
          className="inline-flex min-h-9 cursor-pointer items-center gap-1 text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          Back to top
        </button>
      </div>
    </article>
  )
}
