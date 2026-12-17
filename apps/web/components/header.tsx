"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { usePipiu } from "@pipiu/react"
import { cn } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { dispatchDocsNavigate } from "./docs/navigation"
import { PreviewPreferencesSync, SoundToggle } from "./monitor"
import { PipiuLogo } from "./pipiu-logo"

const routes = [
  ["Sounds", "/sounds/"],
  ["Playground", "/playground/"],
  ["Docs", "/docs/"],
  ["Sponsor", "/sponsor/"],
] as const

export function Header() {
  const path = usePathname()
  const { stop, preview } = usePipiu()
  const { playUi } = useUiSound()

  const cleanPath = path.replace(/\/$/, "")
  const isDocs = cleanPath === "/docs"

  return (
    <header
      className={`home-header mx-auto flex w-full ${isDocs ? "max-w-[960px]" : "max-w-[640px]"} flex-wrap items-center justify-between gap-x-3 gap-y-2 px-5 pt-10 pb-8 sm:px-6 sm:pt-16 sm:pb-10`}
    >
      <PreviewPreferencesSync />
      <Link
        href="/"
        aria-label="Pipiu home"
        aria-current={path === "/" ? "page" : undefined}
        onNavigate={stop}
        onClick={(event) => {
          if (path !== "/") playUi("tap", event)
        }}
        className={cn(
          "group inline-flex min-h-[44px] shrink-0 items-center rounded-full py-1 text-foreground no-underline transition-transform duration-150 active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100",
          isDocs && "pl-2.5",
        )}
      >
        <PipiuLogo playing={preview?.state === "playing"} />
      </Link>
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <nav id="main-nav-home" aria-label="Main" className="flex flex-wrap items-center gap-0.5">
          {routes.map(([label, href]) => {
            const routePrefix = href.slice(0, -1)
            const isCurrent = cleanPath === routePrefix || cleanPath.startsWith(`${routePrefix}/`)
            return (
              <Link
                key={href}
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                onNavigate={stop}
                onClick={(event) => {
                  if (
                    isDocs &&
                    href === "/docs/" &&
                    !event.defaultPrevented &&
                    event.button === 0 &&
                    !event.metaKey &&
                    !event.ctrlKey &&
                    !event.shiftKey &&
                    !event.altKey
                  ) {
                    event.preventDefault()
                    stop()
                    playUi("tap", event)
                    dispatchDocsNavigate({ pageId: "introduction", clearHash: true })
                    return
                  }
                  if (!isCurrent) playUi("tap", event)
                }}
                className={
                  isCurrent
                    ? "inline-flex min-h-9 items-center rounded-full bg-muted/90 px-2 py-1.5 font-sans text-base leading-6 font-medium tracking-normal text-foreground no-underline transition-[color,background-color,transform] duration-150 active:scale-[0.97] sm:px-2.5"
                    : "inline-flex min-h-9 items-center rounded-full px-2 py-1.5 font-sans text-base leading-6 font-medium tracking-normal text-muted-foreground no-underline transition-[color,background-color,transform] duration-150 hover:bg-muted/80 hover:text-foreground active:scale-[0.97] sm:px-2.5"
                }
              >
                {label}
              </Link>
            )
          })}
        </nav>
        <SoundToggle />
      </div>
    </header>
  )
}
