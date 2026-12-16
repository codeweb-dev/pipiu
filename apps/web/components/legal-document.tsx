"use client"

import Link from "next/link"
import { useRef, useState, type ReactNode } from "react"
import { usePipiu } from "@pipiu/react"
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  cn,
} from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"

export type LegalSection = {
  id: string
  title: string
  content: ReactNode
}

export function LegalExternalLink({ href, children }: { href: string; children: ReactNode }) {
  const { playUi } = useUiSound()

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => playUi("click", event)}
      className="group inline-flex items-center gap-0.5 font-medium text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
    >
      {children}
      <ArrowUpRight
        className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
        aria-hidden="true"
      />
    </a>
  )
}

export function LegalDocument({
  title,
  updatedLabel,
  updatedDateTime,
  intro,
  summary,
  sections,
  relatedLink,
}: {
  title: string
  updatedLabel: string
  updatedDateTime: string
  intro: ReactNode
  summary: readonly string[]
  sections: readonly LegalSection[]
  relatedLink: { href: string; label: string }
}) {
  const [summaryOpen, setSummaryOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { stop } = usePipiu()
  const { playUi } = useUiSound()

  function handleSummaryChange(nextOpen: boolean) {
    setSummaryOpen(nextOpen)
    playUi(nextOpen ? "open" : "close", triggerRef.current)
  }

  return (
    <article className="legal-page mx-auto w-full max-w-[640px] px-5 sm:px-6">
      <header>
        <h1
          tabIndex={-1}
          className="font-sans text-[20px] leading-tight font-semibold tracking-[-0.02em] text-foreground"
        >
          {title}
        </h1>
        <p className="mt-1.5 font-sans text-[13px] leading-normal tracking-[-0.008em] text-muted-foreground">
          Last updated <time dateTime={updatedDateTime}>{updatedLabel}</time>
        </p>
        <p className="mt-4 font-sans text-[14.5px] leading-[1.65] tracking-[-0.01em] text-secondary-text">
          {intro}
        </p>
      </header>

      <Collapsible
        open={summaryOpen}
        onOpenChange={handleSummaryChange}
        className="mt-6 rounded-2xl border border-black/[0.06] bg-[#FAFAFA] px-4 py-3"
      >
        <CollapsibleTrigger asChild>
          <button
            ref={triggerRef}
            type="button"
            className="group flex min-h-[32px] w-full cursor-pointer items-center justify-between gap-3 text-left font-sans text-[13.5px] font-medium tracking-[-0.01em] text-foreground"
          >
            <span>Plain-language summary</span>
            <ChevronRight
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform duration-150 motion-reduce:transition-none",
                summaryOpen && "rotate-90",
              )}
              aria-hidden="true"
            />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="mt-3 grid list-disc gap-1.5 border-t border-black/[0.06] pt-3 pl-4 font-sans text-[13.5px] leading-[1.6] tracking-[-0.008em] text-secondary-text">
            {summary.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>

      <nav aria-label="On this page" className="mt-6 flex flex-wrap items-center gap-1.5">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            onClick={(event) => {
              event.preventDefault()
              playUi("tap", event)
              const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
              document
                .getElementById(section.id)
                ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })
              window.history.replaceState(null, "", `#${section.id}`)
            }}
            className="inline-flex min-h-[32px] items-center rounded-full border border-black/[0.06] bg-[#F5F5F5] px-3 py-1 font-sans text-[13px] font-medium tracking-[-0.008em] text-secondary-text no-underline transition-colors duration-150 hover:border-black/[0.1] hover:bg-[#ECECEC] hover:text-foreground"
          >
            {section.title}
          </a>
        ))}
      </nav>

      <div className="mt-9 grid gap-9 border-t border-black/[0.06] pt-9">
        {sections.map((section) => (
          <section key={section.id} id={section.id} tabIndex={-1} className="grid min-w-0 gap-3">
            <h2 className="font-sans text-[15px] leading-snug font-semibold tracking-[-0.015em] text-foreground">
              {section.title}
            </h2>
            <div className="grid gap-3 font-sans text-[14.5px] leading-[1.65] tracking-[-0.01em] text-secondary-text">
              {section.content}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.06] pt-6">
        <Link
          href={relatedLink.href}
          onNavigate={stop}
          onClick={(event) => playUi("tap", event)}
          className="group inline-flex min-h-[36px] items-center gap-1.5 font-sans text-[14px] font-medium tracking-[-0.01em] text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
        >
          {relatedLink.label}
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
          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 font-sans text-[14px] tracking-[-0.01em] text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          Back to top
        </button>
      </div>
    </article>
  )
}
