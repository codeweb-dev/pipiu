"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { CodeBlock, CodeFrame, Tabs, TabsContent, TabsList, TabsTrigger, cn } from "@pipiu/ui"
import type { SoundId, SoundOptions } from "pipiu"
import { useUiSound } from "../hooks/use-ui-sound"
import { integrationExamples } from "../lib/sounds"
import { SiteCopy } from "./site-copy"

const languages = ["JavaScript", "TypeScript", "React", "Next.js", "Vue", "Nuxt", "HTML"] as const

export function Frameworks({
  sound = "bubble",
  options = {},
  variant = "card",
}: {
  sound?: SoundId
  options?: SoundOptions
  variant?: "card" | "minimal"
}) {
  const examples = integrationExamples(sound, options)
  const [language, setLanguage] = useState<(typeof languages)[number]>("JavaScript")
  const [fade, setFade] = useState({ left: false, right: true })
  const railRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const { playUi } = useUiSound()
  const text = examples[language]

  const syncFade = useCallback(() => {
    const rail = railRef.current
    if (!rail) return
    const left = rail.scrollLeft > 4
    const right = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4
    setFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }))
  }, [])

  useEffect(() => {
    if (variant !== "card") return
    syncFade()
    const rail = railRef.current
    if (!rail || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(syncFade)
    observer.observe(rail)
    return () => observer.disconnect()
  }, [syncFade, variant])

  function handleLanguageChange(value: string) {
    setLanguage(value as (typeof languages)[number])
    const index = languages.indexOf(value as (typeof languages)[number])
    const nextTab =
      index >= 0 ? (listRef.current?.children.item(index) as HTMLElement | null) : null
    const rail = railRef.current
    if (nextTab && rail && variant === "card") {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      const padding = 8
      const railRect = rail.getBoundingClientRect()
      const tabRect = nextTab.getBoundingClientRect()
      const tabLeft = tabRect.left - railRect.left + rail.scrollLeft
      const tabRight = tabLeft + tabRect.width
      let nextLeft: number | null = null
      if (tabLeft < rail.scrollLeft + padding) {
        nextLeft = tabLeft - padding
      } else if (tabRight > rail.scrollLeft + rail.clientWidth - padding) {
        nextLeft = tabRight - rail.clientWidth + padding
      }
      if (nextLeft !== null) {
        const maxLeft = Math.max(0, rail.scrollWidth - rail.clientWidth)
        rail.scrollTo({
          left: Math.min(Math.max(0, nextLeft), maxLeft),
          behavior: reduced ? "auto" : "smooth",
        })
      }
    }
    playUi("select", nextTab ?? listRef.current)
  }

  if (variant === "minimal") {
    return (
      <Tabs value={language} onValueChange={handleLanguageChange}>
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <TabsList
            ref={listRef}
            aria-label="Integration"
            className="h-auto gap-3.5 bg-transparent p-0"
          >
            {languages.map((item) => (
              <TabsTrigger
                key={item}
                value={item}
                className="h-auto flex-none rounded-none border-0 bg-transparent p-0 text-muted-foreground shadow-none hover:text-foreground data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:shadow-none"
              >
                {item}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="framework-copy flex flex-col items-end gap-1">
            <SiteCopy key={text} text={text} />
          </div>
        </div>
        {languages.map((item) => (
          <TabsContent key={item} value={item}>
            <CodeBlock
              label={item + " button example"}
              text={examples[item]}
              className="rounded-2xl border border-black/[0.06] bg-[#F6F6F7] px-5 py-4"
            />
          </TabsContent>
        ))}
      </Tabs>
    )
  }

  return (
    <Tabs value={language} onValueChange={handleLanguageChange}>
      <CodeFrame
        className="rounded-2xl border-black/[0.07] bg-[#FAFAFA] shadow-none"
        header={
          <div className="flex items-center justify-between gap-2">
            <div className="relative min-w-0 max-w-[260px] flex-1 overflow-clip rounded-full bg-[#F3F3F3] sm:max-w-[340px]">
              <div
                ref={railRef}
                onScroll={syncFade}
                className="sounds-filter-rail flex w-full overflow-x-auto p-0.5"
              >
                <TabsList
                  ref={listRef}
                  aria-label="Integration"
                  className="min-h-9 w-max max-w-none flex-nowrap justify-start rounded-none bg-transparent p-0"
                >
                  {languages.map((item) => (
                    <TabsTrigger
                      key={item}
                      value={item}
                      className="flex-none shrink-0 rounded-full px-3 whitespace-nowrap"
                    >
                      {item}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#F3F3F3] via-[#F3F3F3]/80 to-transparent transition-opacity duration-150",
                  fade.left ? "opacity-100" : "opacity-0",
                )}
              />
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#F3F3F3] via-[#F3F3F3]/80 to-transparent transition-opacity duration-150",
                  fade.right ? "opacity-100" : "opacity-0",
                )}
              />
            </div>
            <div className="framework-copy flex shrink-0 flex-col items-end gap-1">
              <SiteCopy key={text} text={text} label="Copy" />
            </div>
          </div>
        }
      >
        {languages.map((item) => (
          <TabsContent key={item} value={item}>
            <CodeBlock label={item + " button example"} text={examples[item]} />
          </TabsContent>
        ))}
      </CodeFrame>
    </Tabs>
  )
}
