"use client"

import { useRef, useState } from "react"
import {
  ChevronDown,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Surface,
  cn,
} from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import type { FaqItem } from "../lib/faq"
import { SoundLink } from "./sound-link"

export function FaqAccordion({
  items,
  className,
}: {
  items: readonly FaqItem[]
  className?: string
}) {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({})
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const { playUi, onIconHover } = useUiSound()

  function handleOpenChange(id: string, nextOpen: boolean) {
    setOpenItems((prev) => ({ ...prev, [id]: nextOpen }))
    playUi(nextOpen ? "open" : "close", triggerRefs.current[id])
  }

  return (
    <Surface
      variant="subtle"
      padding="none"
      divided
      className={cn("border-black/[0.06]", className)}
    >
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
                  onPointerEnter={onIconHover}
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
                      hoverSound
                      href={link.href}
                      stopOnNavigate
                      variant="default"
                      arrow="right"
                    >
                      {link.label}
                    </SoundLink>
                  ))}
                </div>
              ) : null}
            </CollapsibleContent>
          </Collapsible>
        )
      })}
    </Surface>
  )
}
