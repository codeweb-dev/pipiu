"use client"

import { useRef, useState } from "react"
import {
  CodeFrame,
  ScrollableRail,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type ScrollableRailHandle,
  cn,
} from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { formatLanguageLabel } from "../lib/syntax-highlight"
import { HighlightedCodeBlock } from "./docs/code-card"
import { SiteCopy } from "./site-copy"

export interface CodeSnippetTab {
  id: string
  label: string
  code: string
  language?: string
  filename?: string
  highlightLines?: readonly number[]
  blockLabel?: string
}

function inferLanguageFromLabel(label: string, explicit?: string): string | undefined {
  if (explicit) return explicit
  const lower = label.toLowerCase()
  if (lower.includes("tsx") || lower.includes("react") || lower.includes("next")) return "tsx"
  if (lower.includes("typescript") || lower.endsWith(".ts")) return "ts"
  if (lower.includes("javascript") || lower.includes("wav") || lower.endsWith(".js")) return "ts"
  if (lower.includes("vue") || lower.includes("nuxt")) return "vue"
  if (lower.includes("html")) return "html"
  if (lower.includes("bash") || lower.includes("shell") || lower.includes("terminal")) return "sh"
  return undefined
}

export function CodeSnippetTabs({
  tabs,
  ariaLabel = "Code example",
  copyLabel = "Copy",
  variant = "card",
  scrollable = true,
  copyWrapperClassName,
  className,
}: {
  tabs: readonly CodeSnippetTab[]
  ariaLabel?: string
  copyLabel?: string
  variant?: "card" | "minimal"
  scrollable?: boolean
  copyWrapperClassName?: string
  className?: string
}) {
  const [active, setActive] = useState(tabs[0]?.id ?? "")
  const railRef = useRef<ScrollableRailHandle>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const { playUi, onIconHover } = useUiSound()

  const activeTab = tabs.find((tab) => tab.id === active) ?? tabs[0]
  if (!activeTab) return null

  function handleChange(nextId: string) {
    setActive(nextId)
    const index = tabs.findIndex((tab) => tab.id === nextId)
    const nextTrigger =
      index >= 0 ? (listRef.current?.children.item(index) as HTMLElement | null) : null
    if (scrollable && variant === "card") {
      railRef.current?.scrollElementIntoView(nextTrigger, 8)
    }
    playUi("select", nextTrigger ?? listRef.current)
  }

  if (variant === "minimal") {
    return (
      <Tabs value={activeTab.id} onValueChange={handleChange} className={className}>
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <TabsList ref={listRef} aria-label={ariaLabel} variant="minimal">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                variant="minimal"
                onPointerEnter={onIconHover}
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className={cn("framework-copy flex flex-col items-end gap-1", copyWrapperClassName)}>
            <SiteCopy key={activeTab.code} text={activeTab.code} label={copyLabel} />
          </div>
        </div>
        {tabs.map((tab) => (
          <TabsContent key={tab.id} value={tab.id}>
            {tab.id === activeTab.id && (
              <HighlightedCodeBlock
                code={tab.code}
                language={inferLanguageFromLabel(tab.label, tab.language)}
                highlightLines={tab.highlightLines}
                label={tab.blockLabel ?? `${tab.label} example`}
                className="rounded-2xl border-black/[0.06] bg-[#F6F6F7] py-4"
              />
            )}
          </TabsContent>
        ))}
      </Tabs>
    )
  }

  return (
    <Tabs value={activeTab.id} onValueChange={handleChange} className={className}>
      <CodeFrame
        header={
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center">
              {scrollable ? (
                <ScrollableRail
                  ref={railRef}
                  fadeTone="muted"
                  className="w-fit max-w-full rounded-full bg-[#F3F3F3]"
                  railClassName="p-0.5"
                >
                  <TabsList ref={listRef} aria-label={ariaLabel} variant="rail">
                    {tabs.map((tab) => (
                      <TabsTrigger
                        key={tab.id}
                        value={tab.id}
                        variant="pill"
                        onPointerEnter={onIconHover}
                      >
                        {tab.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </ScrollableRail>
              ) : (
                <div className="max-w-full overflow-x-auto">
                  <TabsList ref={listRef} aria-label={ariaLabel} variant="pill">
                    {tabs.map((tab) => (
                      <TabsTrigger
                        key={tab.id}
                        value={tab.id}
                        variant="pill"
                        onPointerEnter={onIconHover}
                      >
                        {tab.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>
              )}
            </div>
            <div className={cn("flex shrink-0 flex-col items-end gap-1", copyWrapperClassName)}>
              <SiteCopy key={activeTab.code} text={activeTab.code} label={copyLabel} />
            </div>
          </div>
        }
      >
        {tabs.map((tab) => {
          const isCurrent = tab.id === activeTab.id
          const lang = isCurrent ? inferLanguageFromLabel(tab.label, tab.language) : undefined
          const langLabel = isCurrent ? formatLanguageLabel(lang) : undefined
          return (
            <TabsContent key={tab.id} value={tab.id}>
              {isCurrent && (
                <>
                  {tab.filename && (
                    <div className="flex items-center justify-between gap-2 border-b border-black/[0.05] bg-[#F5F5F5]/70 px-4 py-1.5">
                      <span className="truncate font-code text-[12px] leading-5 text-muted-foreground">
                        {tab.filename}
                      </span>
                      {langLabel && (
                        <span className="font-code text-[11px] leading-4 text-muted-foreground">
                          {langLabel}
                        </span>
                      )}
                    </div>
                  )}
                  <HighlightedCodeBlock
                    code={tab.code}
                    language={lang}
                    highlightLines={tab.highlightLines}
                    label={tab.blockLabel ?? `${tab.label} example`}
                  />
                </>
              )}
            </TabsContent>
          )
        })}
      </CodeFrame>
    </Tabs>
  )
}
