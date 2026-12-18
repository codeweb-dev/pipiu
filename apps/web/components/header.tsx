"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button, cn, pageContainerVariants } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { dispatchDocsNavigate } from "./docs/navigation"
import { PreviewPreferencesSync, SoundToggle } from "./monitor"
import { LivePipiuLogo } from "./pipiu-logo"
import { useWebAudioActions } from "./providers"

const routes = [
  ["Sounds", "/sounds/"],
  ["Playground", "/playground/"],
  ["Demo", "/demo/"],
  ["Docs", "/docs/"],
  ["Sponsor", "/sponsor/"],
] as const

export function Header() {
  const path = usePathname()
  const { stop } = useWebAudioActions()
  const { playUi } = useUiSound()

  const cleanPath = path.replace(/\/$/, "")
  const isDocs = cleanPath === "/docs"

  return (
    <header
      className={cn(
        pageContainerVariants({ size: isDocs ? "lg" : "md" }),
        "home-header flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-10 pb-8 sm:pt-16 sm:pb-10",
      )}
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
        <LivePipiuLogo />
      </Link>
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <nav id="main-nav-home" aria-label="Main" className="flex flex-wrap items-center gap-0.5">
          {routes.map(([label, href]) => {
            const routePrefix = href.slice(0, -1)
            const isCurrent = cleanPath === routePrefix || cleanPath.startsWith(`${routePrefix}/`)
            return (
              <Button
                key={href}
                asChild
                variant="ghost"
                size="sm"
                className={cn(
                  "px-2 no-underline sm:px-2.5",
                  isCurrent
                    ? "bg-muted/90 text-foreground hover:bg-muted/90"
                    : "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
                )}
              >
                <Link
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
                >
                  {label}
                </Link>
              </Button>
            )
          })}
        </nav>
        <SoundToggle />
      </div>
    </header>
  )
}
