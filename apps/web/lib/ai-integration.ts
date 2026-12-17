"use client"

import { useSyncExternalStore } from "react"
import { buildAiIntegrationPrompt, getAgentsGuideUrl, getSiteUrl } from "./site"

export const AI_INTEGRATION_HEADING = "Add Pipiu with one prompt."
export const AI_INTEGRATION_DESCRIPTION =
  "Let your AI coding agent add thoughtful interaction sounds to your project. One prompt handles the installation, sound selection, spatial audio, and integration."
export const AI_COMPATIBLE_AGENTS = ["Codex", "Claude Code", "Cursor", "Antigravity"] as const

const noopSubscribe = () => () => {}

function getClientOrigin(): string {
  const configured = getSiteUrl()
  if (configured) return configured.origin
  return typeof window !== "undefined" ? window.location.origin : ""
}

function getServerOrigin(): string {
  const configured = getSiteUrl()
  return configured ? configured.origin : ""
}

export function useAiIntegrationPrompt() {
  const origin = useSyncExternalStore(noopSubscribe, getClientOrigin, getServerOrigin)
  const fallback = origin || undefined

  return {
    guideUrl: getAgentsGuideUrl(fallback),
    prompt: buildAiIntegrationPrompt(fallback),
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      /* Fall back to hidden textarea selection when Clipboard API is restricted. */
    }
  }

  if (typeof document === "undefined" || !document.body) return false

  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.readOnly = true
  textarea.setAttribute("aria-hidden", "true")
  textarea.style.position = "fixed"
  textarea.style.top = "-9999px"
  textarea.style.left = "-9999px"
  textarea.style.opacity = "0"

  document.body.appendChild(textarea)
  const previousFocus =
    document.activeElement instanceof HTMLElement ? document.activeElement : null
  textarea.select()
  textarea.setSelectionRange(0, text.length)

  try {
    return document.execCommand("copy")
  } catch {
    return false
  } finally {
    document.body.removeChild(textarea)
    previousFocus?.focus({ preventScroll: true })
  }
}
