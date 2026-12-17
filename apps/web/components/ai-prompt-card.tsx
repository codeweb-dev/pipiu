"use client"

import { CodeFrame, InfoTooltip } from "@pipiu/ui"
import { useAiIntegrationPrompt } from "../lib/ai-integration"
import { SiteCopy } from "./site-copy"

export function AiPromptCard({ className }: { className?: string }) {
  const { prompt } = useAiIntegrationPrompt()

  return (
    <CodeFrame
      className={className}
      header={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <span className="font-code text-code text-muted-foreground">agents.md</span>
            <InfoTooltip
              label="About agents.md"
              content="Instructions that help AI coding agents integrate Pipiu into your project."
              align="start"
            />
          </span>
          <div className="home-dev-copy flex shrink-0 flex-col items-end gap-1">
            <SiteCopy text={prompt} label="Copy prompt" />
          </div>
        </div>
      }
    >
      <div className="px-4 py-3.5">
        <p className="m-0 break-words font-code text-code leading-6 text-foreground select-all">
          {prompt}
        </p>
      </div>
    </CodeFrame>
  )
}
