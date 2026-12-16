"use client"

import { useRef, useState } from "react"
import { usePipiu } from "@pipiu/react"
import {
  ArrowRight,
  ChevronDown,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  cn,
} from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { homeFaqItems, type FaqItem } from "../lib/faq"
import { SoundLink } from "./sound-link"

export function HomeFaq({ items = homeFaqItems }: { items?: readonly FaqItem[] }) {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({})
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const { stop } = usePipiu()
  const { playUi } = useUiSound()

  function handleOpenChange(id: string, nextOpen: boolean) {
    setOpenItems((prev) => ({ ...prev, [id]: nextOpen }))
    playUi(nextOpen ? "open" : "close", triggerRefs.current[id])
  }

  return (
    <section id="faq" aria-labelledby="home-faq-heading" className="mt-20 sm:mt-24">
      <h2 id="home-faq-heading" className="text-foreground">
        Frequently asked questions.
      </h2>
      <p className="mt-1.5 text-secondary-text">
        Answers on procedural audio, framework support, exports, and licensing.
      </p>

      <div className="mt-7 divide-y divide-black/[0.06] rounded-2xl border border-black/[0.06] bg-[#FAFAFA]">
        {items.map((item, index) => {
          const isOpen = Boolean(openItems[item.id])
          const isFirst = index === 0
          const isLast = index === items.length - 1

          return (
            <Collapsible
              key={item.id}
              open={isOpen}
              onOpenChange={(nextOpen) => handleOpenChange(item.id, nextOpen)}
            >
              <h3>
                <CollapsibleTrigger asChild>
                  <button
                    ref={(node) => {
                      triggerRefs.current[item.id] = node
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
  )
}
