"use client"

import { memo } from "react"
import { CodeFrame, cn } from "@pipiu/ui"
import { SYNTAX_TOKEN_CLASSES, formatLanguageLabel, tokenizeCode } from "../../lib/syntax-highlight"
import { CodeSnippetTabs, type CodeSnippetTab } from "../code-snippet-tabs"
import { SiteCopy } from "../site-copy"

export const HighlightedCodeBlock = memo(function HighlightedCodeBlock({
  code,
  language,
  label,
  highlightLines,
  className,
}: {
  code: string
  language?: string
  label: string
  highlightLines?: readonly number[]
  className?: string
}) {
  const lines = tokenizeCode(code, language)
  const highlighted = highlightLines?.length ? new Set(highlightLines) : undefined

  return (
    <pre
      tabIndex={0}
      aria-label={label}
      className={cn(
        "m-0 w-full max-w-full overflow-x-auto rounded-xl border border-black/[0.06] bg-[#FAFAFA] py-3.5 font-code text-code text-foreground",
        className,
      )}
    >
      <code className="grid min-w-max border-0 bg-transparent p-0 font-code text-code">
        {lines.map((tokens, lineIndex) => {
          const lineNumber = lineIndex + 1
          const isHighlighted = highlighted?.has(lineNumber) ?? false
          return (
            <span
              key={lineIndex}
              data-highlighted={isHighlighted || undefined}
              className={cn(
                "block px-4 leading-[1.65]",
                isHighlighted && "border-l-2 border-foreground bg-black/[0.04] pl-[14px]",
              )}
            >
              {tokens.length > 0
                ? tokens.map((token, tokenIndex) => (
                    <span key={tokenIndex} className={SYNTAX_TOKEN_CLASSES[token.kind]}>
                      {token.value}
                    </span>
                  ))
                : " "}
            </span>
          )
        })}
      </code>
    </pre>
  )
})

export const DocCodeCard = memo(function DocCodeCard({
  title,
  text,
  language,
  highlightLines,
  label,
  className,
}: {
  title: string
  text: string
  language?: string
  highlightLines?: readonly number[]
  label?: string
  className?: string
}) {
  const langLabel = formatLanguageLabel(language)
  const showLanguageBadge =
    langLabel !== undefined && langLabel.toLowerCase() !== title.trim().toLowerCase()

  return (
    <CodeFrame
      className={className}
      header={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate font-code text-code text-foreground">{title}</span>
            {showLanguageBadge && (
              <span className="rounded-md bg-black/[0.04] px-1.5 py-0.5 font-code text-[11px] leading-4 text-muted-foreground">
                {langLabel}
              </span>
            )}
          </div>
          <div className="docs-copy flex shrink-0 flex-col items-end gap-1">
            <SiteCopy text={text} label="Copy" />
          </div>
        </div>
      }
    >
      <HighlightedCodeBlock
        code={text}
        language={language}
        highlightLines={highlightLines}
        label={label ?? title}
      />
    </CodeFrame>
  )
})

type DocCodeTab = Pick<
  CodeSnippetTab,
  "id" | "label" | "code" | "language" | "filename" | "highlightLines"
>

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
      scrollable
      copyWrapperClassName="docs-copy"
    />
  )
}
