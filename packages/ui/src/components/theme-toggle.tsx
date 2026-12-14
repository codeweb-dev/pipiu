"use client"

import { useSyncExternalStore } from "react"
import { Moon } from "lucide-react"
import { IconButton } from "./actions"

const query = "(prefers-color-scheme: dark)"
import { themeKey } from "./theme-init"
const event = "pipiu-theme-change"

function darkMode() {
  const choice = document.documentElement.dataset.theme
  return choice ? choice === "dark" : window.matchMedia(query).matches
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener("change", onChange)
  window.addEventListener(event, onChange)
  return () => {
    media.removeEventListener("change", onChange)
    window.removeEventListener(event, onChange)
  }
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, darkMode, () => false)
  function toggle() {
    const theme = dark ? "light" : "dark"
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(themeKey, theme)
    } catch {
      /* The current tab keeps its theme. */
    }
    window.dispatchEvent(new Event(event))
  }
  return (
    <IconButton
      className="theme-toggle"
      aria-label="Dark mode"
      title="Dark mode"
      aria-pressed={dark}
      onClick={toggle}
    >
      <Moon aria-hidden="true" />
    </IconButton>
  )
}
