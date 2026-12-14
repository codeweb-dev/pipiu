"use client"

import { useState, useSyncExternalStore } from "react"
import { Moon } from "lucide-react"
import foundations from "../../../../docs/foundations/tokens.json"

const darkQuery = "(prefers-color-scheme: dark)"
function subscribe(onChange: () => void) {
  const media = window.matchMedia(darkQuery)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

export function ThemeToggle() {
  const systemDark = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(darkQuery).matches,
    () => false,
  )
  const [choice, setChoice] = useState<boolean>()
  const dark = choice ?? systemDark
  function toggle() {
    document.documentElement.dataset.theme = dark ? "light" : "dark"
    setChoice(!dark)
  }
  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Dark mode"
      title="Dark mode"
      aria-pressed={dark}
      onClick={toggle}
    >
      <Moon size={foundations.icon.default} absoluteStrokeWidth aria-hidden="true" />
    </button>
  )
}
