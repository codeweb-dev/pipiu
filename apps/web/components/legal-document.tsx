import type { ReactNode } from "react"
import { cn, pageContainerVariants } from "@pipiu/ui"
import { LegalSummaryCollapsible, LegalTocNav } from "./legal-controls"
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
  const tocItems = sections.map(({ id, title: sectionTitle }) => ({ id, title: sectionTitle }))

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

      <LegalSummaryCollapsible summary={summary} />
      <LegalTocNav items={tocItems} />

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
