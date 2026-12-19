"use client"

import { useRef, useState } from "react"
import {
  ChevronRight,
  Chip,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Surface,
  cn,
} from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { SmoothHashLink } from "./interactive-primitives"

export function LegalSummaryCollapsible({ summary }: { summary: readonly string[] }) {
  const [summaryOpen, setSummaryOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { playUi, onIconHover } = useUiSound()

  function handleSummaryChange(nextOpen: boolean) {
    setSummaryOpen(nextOpen)
    playUi(nextOpen ? "open" : "close", triggerRef.current)
  }

  return (
    <Surface asChild variant="subtle" padding="bar" className="mt-6 border-black/[0.06]">
      <Collapsible open={summaryOpen} onOpenChange={handleSummaryChange}>
        <CollapsibleTrigger asChild>
          <button
            ref={triggerRef}
            type="button"
            onPointerEnter={onIconHover}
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
  )
}

export function LegalTocNav({ items }: { items: ReadonlyArray<{ id: string; title: string }> }) {
  return (
    <nav aria-label="On this page" className="mt-6 flex flex-wrap items-center gap-1.5">
      {items.map((section) => (
        <Chip key={section.id} asChild variant="soft" size="md">
          <SmoothHashLink hoverSound targetId={section.id}>
            {section.title}
          </SmoothHashLink>
        </Chip>
      ))}
    </nav>
  )
}
