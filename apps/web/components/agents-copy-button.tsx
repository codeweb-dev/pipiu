"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Copy, Tooltip, TooltipContent, TooltipTrigger, cn } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { copyTextToClipboard, useAiIntegrationPrompt } from "../lib/ai-integration"
import { buildAiIntegrationPrompt } from "../lib/site"

export function AgentsCopyButton() {
  const { prompt } = useAiIntegrationPrompt()
  const { playUi, onIconHover } = useUiSound()
  const [status, setStatus] = useState<"ready" | "copied" | "error">("ready")
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (status === "ready") return
    const delay = status === "copied" ? 1800 : 2400
    const timer = window.setTimeout(() => setStatus("ready"), delay)
    return () => window.clearTimeout(timer)
  }, [status])

  async function handleCopy() {
    const resolvedPrompt =
      typeof window !== "undefined" ? buildAiIntegrationPrompt(window.location.origin) : prompt
    const ok = await copyTextToClipboard(resolvedPrompt)
    if (ok) {
      setStatus("copied")
      playUi("success", buttonRef.current)
      return
    }
    setStatus("error")
    playUi("error", buttonRef.current)
  }

  const isCopied = status === "copied"
  const isError = status === "error"

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            ref={buttonRef}
            type="button"
            onClick={() => void handleCopy()}
            onPointerEnter={onIconHover}
            data-copied={isCopied || undefined}
            aria-label={
              isCopied
                ? "Copied AI integration prompt for agents.md"
                : "Copy AI integration prompt for agents.md"
            }
            className={cn(
              "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border align-middle transition-[border-color,background-color,transform] duration-150 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
              isCopied
                ? "border-black/[0.18] bg-[#EAEAEA] text-foreground"
                : "border-black/[0.08] bg-[#F5F5F5] text-foreground hover:border-black/[0.16] hover:bg-[#EFEFEF]",
            )}
          >
            <span key={isCopied ? "copied" : "copy"} className="icon-swap inline-flex">
              {isCopied ? (
                <Check className="copied-icon size-3.5 text-foreground" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5 text-foreground" aria-hidden="true" />
              )}
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent sideOffset={6}>
          {isCopied ? "Prompt copied" : isError ? "Clipboard unavailable" : "Copy agents.md prompt"}
        </TooltipContent>
      </Tooltip>
      <span className="sr-only" role="status" aria-live="polite">
        {isCopied && "Copied AI integration prompt to clipboard."}
        {isError && "Clipboard unavailable. Open /agents.md to view the guide."}
      </span>
    </>
  )
}
