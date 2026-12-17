"use client"

import { PageSection, SectionHeader } from "@pipiu/ui"
import { homeFaqItems, type FaqItem } from "../lib/faq"
import { FaqAccordion } from "./faq-accordion"

export function HomeFaq({ items = homeFaqItems }: { items?: readonly FaqItem[] }) {
  return (
    <PageSection id="faq" aria-labelledby="home-faq-heading">
      <SectionHeader
        headingId="home-faq-heading"
        title="Frequently asked questions."
        description="Answers on procedural audio, framework support, exports, and licensing."
      />

      <FaqAccordion items={items} className="mt-7" />
    </PageSection>
  )
}
