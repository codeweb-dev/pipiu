"use client"

import { useRef, useState, type ReactNode } from "react"
import {
  ChevronRight,
  Chip,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Surface,
  cn,
  pageContainerVariants,
} from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { PageEndNav } from "./page-end-nav"
import { ExternalLink } from "./sound-link"

export type LegalSection = {
  id: string
  title: string
  content: ReactNode
}

export function LegalExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return <ExternalLink href={href}>{children}</ExternalLink>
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
  const { playUi } = useUiSound()

  function handleSummaryChange(nextOpen: boolean) {
    setSummaryOpen(nextOpen)
    playUi(nextOpen ? "open" : "close", triggerRef.current)
  }

  return (
    <article className={cn("legal-page", pageContainerVariants({ size: "md" }))}>
      <header>
        <h1 tabIndex={-1} className="text-foreground">
          {title}
        </h1>
        <p className="mt-1.5 text-muted-foreground">
          Last updated <time dateTime={updatedDateTime}>{updatedLabel}</time>
        </p>
        <p className="mt-4 text-secondary-text">{intro}</p>
      </header>

      <Surface asChild variant="subtle" padding="bar" className="mt-6 border-black/[0.06]">
        <Collapsible open={summaryOpen} onOpenChange={handleSummaryChange}>
          <CollapsibleTrigger asChild>
            <button
              ref={triggerRef}
              type="button"
              className="group flex min-h-9 w-full cursor-pointer items-center justify-between gap-3 text-left text-foreground"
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
            <ul className="mt-3 grid list-disc gap-1.5 pl-4 text-secondary-text">
              {summary.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      </Surface>

      <nav aria-label="On this page" className="mt-6 flex flex-wrap items-center gap-1.5">
        {sections.map((section) => (
          <Chip key={section.id} asChild variant="soft" size="md">
            <a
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
            >
              {section.title}
            </a>
          </Chip>
        ))}
      </nav>

      <div className="mt-10 grid gap-9">
        {sections.map((section) => (
          <section key={section.id} id={section.id} tabIndex={-1} className="grid min-w-0 gap-3">
            <h2 className="text-foreground">{section.title}</h2>
            <div className="grid gap-3 text-secondary-text">{section.content}</div>
          </section>
        ))}
      </div>

      <PageEndNav href={relatedLink.href} label={relatedLink.label} />
    </article>
  )
}
