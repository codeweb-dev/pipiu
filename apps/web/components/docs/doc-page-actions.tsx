"use client"

import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Button,
  Check,
  ChevronDown,
  Copy,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
} from "@pipiu/ui"
import type { Preset } from "@pipiu/core"
import { useUiSound } from "../../hooks/use-ui-sound"
import { copyTextToClipboard } from "../../lib/ai-integration"
import {
  AI_PROVIDERS,
  buildAiDocsPrompt,
  getDocMarkdownUrl,
  type AiProviderId,
} from "../../lib/docs-ai"
import { getDocMarkdownPath, renderDocPageMarkdown } from "../../lib/docs-markdown"
import type { DocItem, DocPageId } from "../../lib/docs-navigation"
import { getSiteUrl } from "../../lib/site"
import { ChatGptIcon, ClaudeIcon, MarkdownIcon } from "./doc-action-icons"

type CopyStatus = "idle" | "copied-page" | "copied-prompt" | "error"

export function DocPageActions({
  pageId,
  pageTitle,
  prevItem,
  nextItem,
  onNavigate,
  sounds,
}: {
  pageId: DocPageId
  pageTitle: string
  prevItem?: DocItem
  nextItem?: DocItem
  onNavigate: (id: DocPageId, event?: React.MouseEvent<HTMLElement>, cue?: "tap" | "back") => void
  sounds: readonly Preset[]
}) {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle")
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuTipOpen, setMenuTipOpen] = useState(false)
  const copyButtonRef = useRef<HTMLButtonElement>(null)
  const menuTriggerRef = useRef<HTMLButtonElement>(null)
  const skipNextCloseSoundRef = useRef(false)
  const { playUi, onIconHover } = useUiSound()

  useEffect(() => {
    if (copyStatus === "idle") return
    const delay = copyStatus === "error" ? 2400 : 1800
    const timer = window.setTimeout(() => setCopyStatus("idle"), delay)
    return () => window.clearTimeout(timer)
  }, [copyStatus])

  async function handleCopyPage() {
    const siteUrl = getSiteUrl()?.origin ?? window.location.origin
    const markdown = renderDocPageMarkdown(pageId, { siteUrl, sounds })
    const ok = await copyTextToClipboard(markdown)
    if (ok) {
      setCopyStatus("copied-page")
      playUi("success", copyButtonRef.current)
      return
    }
    setCopyStatus("error")
    playUi("error", copyButtonRef.current)
  }

  function handleViewMarkdown() {
    skipNextCloseSoundRef.current = true
    playUi("select", menuTriggerRef.current)
    window.open(getDocMarkdownPath(pageId), "_blank", "noopener,noreferrer")
  }

  async function handleOpenAi(providerId: AiProviderId) {
    skipNextCloseSoundRef.current = true
    const markdownUrl = getDocMarkdownUrl(pageId, window.location.origin)
    const prompt = buildAiDocsPrompt(markdownUrl)
    const provider = AI_PROVIDERS[providerId]

    if (provider.supportsPrefill) {
      const opened = window.open(provider.buildUrl(prompt), "_blank", "noopener,noreferrer")
      if (opened) {
        playUi("select", menuTriggerRef.current)
        return
      }
    }

    const ok = await copyTextToClipboard(prompt)
    if (ok) {
      setCopyStatus("copied-prompt")
      playUi("success", copyButtonRef.current)
      return
    }
    setCopyStatus("error")
    playUi("error", copyButtonRef.current)
  }

  async function handleCopyPrompt() {
    skipNextCloseSoundRef.current = true
    const markdownUrl = getDocMarkdownUrl(pageId, window.location.origin)
    const prompt = buildAiDocsPrompt(markdownUrl)
    const ok = await copyTextToClipboard(prompt)
    if (ok) {
      setCopyStatus("copied-prompt")
      playUi("success", copyButtonRef.current)
      return
    }
    setCopyStatus("error")
    playUi("error", copyButtonRef.current)
  }

  function handleMenuOpenChange(nextOpen: boolean) {
    setMenuOpen(nextOpen)
    if (nextOpen) {
      playUi("open", menuTriggerRef.current)
      return
    }
    if (skipNextCloseSoundRef.current) {
      skipNextCloseSoundRef.current = false
      return
    }
    playUi("close", menuTriggerRef.current)
  }

  const isCopied = copyStatus === "copied-page" || copyStatus === "copied-prompt"
  const copyButtonLabel =
    copyStatus === "copied-page"
      ? "Copied!"
      : copyStatus === "copied-prompt"
        ? "Prompt copied!"
        : "Copy Page"

  const menuItemClass = "gap-2 px-2 py-1.5 text-[13px] leading-5"

  return (
    <div className="flex shrink-0 items-center gap-1">
      <div className="inline-flex items-stretch overflow-hidden rounded-lg border border-black/[0.08] bg-[#FAFAFA] transition-[border-color] duration-150 hover:border-black/[0.14]">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              ref={copyButtonRef}
              variant="ghost"
              size="xs"
              shape="none"
              onClick={() => void handleCopyPage()}
              onPointerEnter={onIconHover}
              data-copied={isCopied || undefined}
              aria-label={
                copyStatus === "copied-page"
                  ? `Copied ${pageTitle} page as Markdown`
                  : copyStatus === "copied-prompt"
                    ? `Copied AI prompt for ${pageTitle}`
                    : `Copy ${pageTitle} page as Markdown`
              }
              className={cn(
                "h-7 min-h-0 px-2 py-0 text-[13px] leading-none text-foreground hover:bg-[#F3F3F3]",
                isCopied && "bg-[#F3F3F3]",
              )}
            >
              {isCopied ? (
                <Check className="copied-icon size-3.5" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
              )}
              <span className="whitespace-nowrap">{copyButtonLabel}</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {copyStatus === "copied-page"
              ? "Page copied as Markdown"
              : copyStatus === "copied-prompt"
                ? "AI prompt copied"
                : "Copy this page as clean Markdown for AI tools or notes"}
          </TooltipContent>
        </Tooltip>

        <span aria-hidden="true" className="w-px self-stretch bg-black/[0.08]" />

        <DropdownMenu open={menuOpen} onOpenChange={handleMenuOpenChange}>
          <Tooltip open={!menuOpen && menuTipOpen} onOpenChange={setMenuTipOpen}>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <IconButton
                  ref={menuTriggerRef}
                  variant="ghost"
                  size="xs"
                  shape="none"
                  onPointerEnter={onIconHover}
                  aria-label="More documentation actions"
                  className="w-6 hover:bg-[#F3F3F3] data-[state=open]:bg-[#EFEFEF] data-[state=open]:text-foreground"
                >
                  <ChevronDown
                    className={cn(
                      "size-3.5 transition-transform duration-150 ease-[var(--motion-ease-out)] motion-reduce:transition-none",
                      menuOpen && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </IconButton>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent>View Markdown or open this page in ChatGPT or Claude</TooltipContent>
          </Tooltip>
          <DropdownMenuContent align="end" className="min-w-[12rem]">
            <DropdownMenuItem className={menuItemClass} onSelect={handleViewMarkdown}>
              <MarkdownIcon className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="flex-1">View as Markdown</span>
              <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden="true" />
            </DropdownMenuItem>
            <DropdownMenuItem
              className={menuItemClass}
              onSelect={() => void handleOpenAi("chatgpt")}
            >
              <ChatGptIcon className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="flex-1">Open in ChatGPT</span>
              <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden="true" />
            </DropdownMenuItem>
            <DropdownMenuItem
              className={menuItemClass}
              onSelect={() => void handleOpenAi("claude")}
            >
              <ClaudeIcon className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="flex-1">Open in Claude</span>
              <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden="true" />
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className={menuItemClass} onSelect={() => void handleCopyPrompt()}>
              <Copy className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="flex-1">Copy AI prompt</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="inline-flex items-center gap-1" role="group" aria-label="Page navigation">
        {prevItem ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                variant="subtle"
                size="xs"
                shape="square"
                onClick={(event) => onNavigate(prevItem.id, event, "back")}
                onPointerEnter={onIconHover}
                aria-label={`Previous page: ${prevItem.label}`}
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent>Previous: {prevItem.label}</TooltipContent>
          </Tooltip>
        ) : (
          <IconButton
            variant="subtle"
            size="xs"
            shape="square"
            disabled
            aria-label="No previous page"
            className="disabled:opacity-35"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
          </IconButton>
        )}

        {nextItem ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                variant="subtle"
                size="xs"
                shape="square"
                onClick={(event) => onNavigate(nextItem.id, event, "tap")}
                onPointerEnter={onIconHover}
                aria-label={`Next page: ${nextItem.label}`}
              >
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent>Next: {nextItem.label}</TooltipContent>
          </Tooltip>
        ) : (
          <IconButton
            variant="subtle"
            size="xs"
            shape="square"
            disabled
            aria-label="No next page"
            className="disabled:opacity-35"
          >
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </IconButton>
        )}
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {copyStatus === "copied-page" && `Copied ${pageTitle} page as Markdown.`}
        {copyStatus === "copied-prompt" && "AI prompt copied to clipboard."}
        {copyStatus === "error" &&
          "Unable to copy automatically. Use View as Markdown to copy manually."}
      </span>
    </div>
  )
}
