"use client"

import { CodeBlock, CodeFrame } from "@pipiu/ui"
import { CodeSnippetTabs, type CodeSnippetTab } from "../code-snippet-tabs"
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
      className={className}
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

export type DocCodeTab = Pick<CodeSnippetTab, "id" | "label" | "code">

export function DocCodeTabs({
  tabs,
  ariaLabel = "Code example",
}: {
  tabs: readonly DocCodeTab[]
  ariaLabel?: string
}) {
  return (
    <CodeSnippetTabs
      tabs={tabs}
      ariaLabel={ariaLabel}
      copyLabel="Copy"
      scrollable={false}
      copyWrapperClassName="docs-copy"
    />
  )
}
