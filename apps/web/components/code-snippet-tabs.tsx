"use client"

import { useRef, useState } from "react"
import {
  CodeBlock,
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
import { SiteCopy } from "./site-copy"

export interface CodeSnippetTab {
  id: string
  label: string
  code: string
  blockLabel?: string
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
  const { playUi } = useUiSound()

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
              <TabsTrigger key={tab.id} value={tab.id} variant="minimal">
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
            <CodeBlock
              label={tab.blockLabel ?? `${tab.label} example`}
              text={tab.code}
              className="rounded-2xl border-black/[0.06] bg-[#F6F6F7] px-5 py-4"
            />
          </TabsContent>
        ))}
      </Tabs>
    )
  }

  return (
    <Tabs value={activeTab.id} onValueChange={handleChange} className={className}>
      <CodeFrame
        header={
          <div className="flex flex-wrap items-center justify-between gap-2">
            {scrollable ? (
              <ScrollableRail
                ref={railRef}
                fadeTone="muted"
                className="max-w-[260px] flex-1 rounded-full bg-[#F3F3F3] sm:max-w-[340px]"
                railClassName="p-0.5"
              >
                <TabsList ref={listRef} aria-label={ariaLabel} variant="rail">
                  {tabs.map((tab) => (
                    <TabsTrigger key={tab.id} value={tab.id} variant="pill">
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </ScrollableRail>
            ) : (
              <TabsList ref={listRef} aria-label={ariaLabel} variant="pill">
                {tabs.map((tab) => (
                  <TabsTrigger key={tab.id} value={tab.id} variant="pill">
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            )}
            <div className={cn("flex shrink-0 flex-col items-end gap-1", copyWrapperClassName)}>
              <SiteCopy key={activeTab.code} text={activeTab.code} label={copyLabel} />
            </div>
          </div>
        }
      >
        {tabs.map((tab) => (
          <TabsContent key={tab.id} value={tab.id}>
            <CodeBlock label={tab.blockLabel ?? `${tab.label} example`} text={tab.code} />
          </TabsContent>
        ))}
      </CodeFrame>
    </Tabs>
  )
}
