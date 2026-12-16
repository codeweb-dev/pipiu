"use client"

import { useRef, useState } from "react"
import { CodeBlock, CodeFrame, Tabs, TabsContent, TabsList, TabsTrigger, cn } from "@pipiu/ui"
import { useUiSound } from "../../hooks/use-ui-sound"
import { SiteCopy } from "../site-copy"

export function DocCodeCard({
  title,
  text,
  label,
  className,
}: {
  title: string
  text: string
  label?: string
  className?: string
}) {
  return (
    <CodeFrame
      className={cn("rounded-2xl border-black/[0.07] bg-[#FAFAFA] shadow-none", className)}
      header={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-code text-code text-muted-foreground">{title}</span>
          <div className="docs-copy flex flex-col items-end gap-1">
            <SiteCopy text={text} label="Copy" />
          </div>
        </div>
      }
    >
      <CodeBlock label={label ?? title} text={text} />
    </CodeFrame>
  )
}

export type DocCodeTab = {
  id: string
  label: string
  code: string
}

export function DocCodeTabs({
  tabs,
  ariaLabel = "Code example",
}: {
  tabs: readonly DocCodeTab[]
  ariaLabel?: string
}) {
  const [active, setActive] = useState(tabs[0]?.id ?? "")
  const listRef = useRef<HTMLDivElement>(null)
  const { playUi } = useUiSound()
  const activeTab = tabs.find((tab) => tab.id === active) ?? tabs[0]
  if (!activeTab) return null

  return (
    <Tabs
      value={activeTab.id}
      onValueChange={(next) => {
        setActive(next)
        const trigger = listRef.current?.querySelector<HTMLElement>(`[data-state="active"]`)
        playUi("select", trigger ?? listRef.current)
      }}
    >
      <CodeFrame
        className="rounded-2xl border-black/[0.07] bg-[#FAFAFA] shadow-none"
        header={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <TabsList
              ref={listRef}
              aria-label={ariaLabel}
              className="min-h-9 flex-wrap rounded-full bg-[#F3F3F3] p-0.5"
            >
              {tabs.map((tab) => (
                <TabsTrigger key={tab.id} value={tab.id} className="rounded-full px-3">
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="docs-copy flex flex-col items-end gap-1">
              <SiteCopy key={activeTab.code} text={activeTab.code} label="Copy" />
            </div>
          </div>
        }
      >
        {tabs.map((tab) => (
          <TabsContent key={tab.id} value={tab.id}>
            <CodeBlock label={`${tab.label} example`} text={tab.code} />
          </TabsContent>
        ))}
      </CodeFrame>
    </Tabs>
  )
}
