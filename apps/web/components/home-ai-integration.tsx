"use client"

import { ArrowRight, InfoTooltip } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import {
  AI_COMPATIBLE_AGENTS,
  AI_INTEGRATION_DESCRIPTION,
  AI_INTEGRATION_HEADING,
  useAiIntegrationPrompt,
} from "../lib/ai-integration"
import { AGENTS_GUIDE_PATH } from "../lib/site"
import { SiteCopy } from "./site-copy"

const agentList = `${AI_COMPATIBLE_AGENTS.slice(0, -1).join(", ")}, and ${AI_COMPATIBLE_AGENTS.at(-1)}`

export function HomeAiIntegration() {
  const { prompt } = useAiIntegrationPrompt()
  const { playUi } = useUiSound()

  return (
    <section id="ai-integration" aria-labelledby="home-ai-heading" className="mt-20 sm:mt-24">
      <h2 id="home-ai-heading" className="text-foreground">
        {AI_INTEGRATION_HEADING}
      </h2>
      <p className="mt-1.5 text-secondary-text">{AI_INTEGRATION_DESCRIPTION}</p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-black/[0.07] bg-[#FAFAFA]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-background px-4 py-2.5">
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
        <div className="px-4 py-3.5">
          <p className="m-0 break-words font-code text-code leading-6 text-foreground select-all">
            {prompt}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <a
          href={AGENTS_GUIDE_PATH}
          onClick={(event) => playUi("tap", event)}
          className="group inline-flex w-fit items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
        >
          View agents.md
          <ArrowRight
            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
            aria-hidden="true"
          />
        </a>
      </div>

      <p className="mt-3 text-muted-foreground">
        Compatible with AI coding agents such as {agentList}, or any coding agent that can read a
        Markdown URL and edit your project.
      </p>
    </section>
  )
}
