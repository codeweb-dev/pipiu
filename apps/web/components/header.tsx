"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  AudioLines,
  Button,
  FileText,
  Heart,
  LayoutDashboard,
  Menu,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SlidersHorizontal,
  X,
  cn,
  pageContainerVariants,
} from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { dispatchDocsNavigate } from "./docs/navigation"
import { PreviewPreferencesSync, SoundToggle } from "./monitor"
import { LivePipiuLogo } from "./pipiu-logo"
import { useWebAudioActions } from "./providers"

type HeaderRoute = {
  readonly label: string
  readonly href: string
  readonly icon: typeof AudioLines
}

const routes: readonly HeaderRoute[] = [
  { label: "Sounds", href: "/sounds/", icon: AudioLines },
  { label: "Playground", href: "/playground/", icon: SlidersHorizontal },
  { label: "Demo", href: "/demo/", icon: LayoutDashboard },
  { label: "Docs", href: "/docs/", icon: FileText },
  { label: "Sponsor", href: "/sponsor/", icon: Heart },
]

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  )
}

export function Header() {
  const path = usePathname()
  const { stop } = useWebAudioActions()
  const { playUi, onIconHover } = useUiSound()
  const [openPath, setOpenPath] = useState<string | null>(null)

  const headerRef = useRef<HTMLElement>(null)
  const desktopNavRef = useRef<HTMLElement>(null)
  const menuTriggerRef = useRef<HTMLButtonElement>(null)
  const popoverContentRef = useRef<HTMLDivElement>(null)
  const openedByPointerRef = useRef(false)
  const closingForNavigationRef = useRef(false)

  const menuOpen = openPath === path
  const cleanPath = path.replace(/\/$/, "")
  const isDocs = cleanPath === "/docs"

  // Close the compact popover if the header widens past the desktop breakpoint or history navigates
  useEffect(() => {
    if (!menuOpen) return
    const headerEl = headerRef.current
    const desktopNavEl = desktopNavRef.current

    const syncCompactVisibility = () => {
      if (desktopNavEl && window.getComputedStyle(desktopNavEl).display !== "none") {
        setOpenPath(null)
      }
    }

    const handlePopState = () => {
      setOpenPath(null)
    }

    window.addEventListener("popstate", handlePopState)

    if (!headerEl || !desktopNavEl || typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", syncCompactVisibility)
      return () => {
        window.removeEventListener("popstate", handlePopState)
        window.removeEventListener("resize", syncCompactVisibility)
      }
    }

    const observer = new ResizeObserver(syncCompactVisibility)
    observer.observe(headerEl)
    return () => {
      window.removeEventListener("popstate", handlePopState)
      observer.disconnect()
    }
  }, [menuOpen])

  const handleMenuOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        closingForNavigationRef.current = false
        setOpenPath(path)
        playUi("pop", menuTriggerRef.current)
        return
      }
      openedByPointerRef.current = false
      setOpenPath(null)
      playUi("close", menuTriggerRef.current)
    },
    [path, playUi],
  )

  function handleRouteClick(
    href: string,
    isCurrent: boolean,
    event: MouseEvent<HTMLAnchorElement>,
    fromPopover: boolean,
  ) {
    const plainClick = isPlainLeftClick(event)

    if (isDocs && href === "/docs/" && plainClick) {
      event.preventDefault()
      stop()
      playUi("tap", event)
      if (fromPopover) {
        closingForNavigationRef.current = true
        setOpenPath(null)
      }
      dispatchDocsNavigate({ pageId: "introduction", clearHash: true })
      return
    }

    if (!isCurrent) {
      playUi("tap", event)
      if (fromPopover) {
        if (plainClick) {
          closingForNavigationRef.current = true
        }
        setOpenPath(null)
      }
      return
    }

    if (fromPopover) {
      playUi("close", menuTriggerRef.current)
      setOpenPath(null)
    }
  }

  function handlePopoverNavKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (
      event.key !== "ArrowDown" &&
      event.key !== "ArrowUp" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return
    }

    const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>("a[href]"))
    if (links.length === 0) return

    const activeEl = document.activeElement
    const currentIndex = links.findIndex((link) => link === activeEl)

    let nextIndex = 0
    if (event.key === "ArrowDown") {
      nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % links.length
    } else if (event.key === "ArrowUp") {
      nextIndex = currentIndex <= 0 ? links.length - 1 : currentIndex - 1
    } else if (event.key === "Home") {
      nextIndex = 0
    } else if (event.key === "End") {
      nextIndex = links.length - 1
    }

    event.preventDefault()
    links[nextIndex]?.focus()
  }

  return (
    <header
      ref={headerRef}
      className={cn(
        pageContainerVariants({ size: isDocs ? "lg" : "md" }),
        "home-header @container/header flex flex-nowrap items-center justify-between gap-3 pt-6 pb-5 sm:pt-16 sm:pb-10",
      )}
    >
      <PreviewPreferencesSync />
      <Link
        href="/"
        aria-label="Pipiu home"
        aria-current={path === "/" ? "page" : undefined}
        onNavigate={stop}
        onPointerEnter={path !== "/" ? onIconHover : undefined}
        onClick={(event) => {
          if (path !== "/") playUi("tap", event)
        }}
        className={cn(
          "group inline-flex min-h-[44px] shrink-0 touch-manipulation select-none items-center rounded-full py-1 text-foreground no-underline [-webkit-tap-highlight-color:transparent] transition-transform duration-150 active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100",
          isDocs && "md:pl-2.5",
        )}
      >
        <LivePipiuLogo />
      </Link>

      <div className="flex shrink-0 items-center gap-2">
        <nav
          ref={desktopNavRef}
          id="main-nav-home"
          aria-label="Main"
          className="hidden flex-nowrap items-center gap-0.5 @[36rem]/header:flex"
        >
          {routes.map(({ label, href }) => {
            const routePrefix = href.slice(0, -1)
            const isCurrent = cleanPath === routePrefix || cleanPath.startsWith(`${routePrefix}/`)
            return (
              <Button
                key={href}
                asChild
                variant="ghost"
                size="sm"
                className={cn(
                  "px-2.5 whitespace-nowrap no-underline",
                  isCurrent
                    ? "bg-muted/90 text-foreground hover:bg-muted/90"
                    : "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
                )}
              >
                <Link
                  href={href}
                  aria-current={isCurrent ? "page" : undefined}
                  onNavigate={stop}
                  onPointerEnter={onIconHover}
                  onClick={(event) => handleRouteClick(href, isCurrent, event, false)}
                >
                  {label}
                </Link>
              </Button>
            )
          })}
        </nav>

        <SoundToggle />

        <div className="inline-flex @[36rem]/header:hidden">
          <Popover open={menuOpen} onOpenChange={handleMenuOpenChange}>
            <PopoverTrigger asChild>
              <Button
                ref={menuTriggerRef}
                variant="outline"
                size="icon-md"
                shape="pill"
                onPointerDown={() => {
                  if (!menuOpen) openedByPointerRef.current = true
                }}
                onPointerEnter={onIconHover}
                aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                className={cn(
                  "relative touch-manipulation select-none [-webkit-tap-highlight-color:transparent] before:absolute before:-inset-1 before:rounded-full before:content-['']",
                  "border-black/[0.08] bg-background text-foreground shadow-none hover:border-black/[0.14] hover:bg-muted/60",
                  "data-[state=open]:border-black/[0.16] data-[state=open]:bg-muted/80 data-[state=open]:text-foreground",
                )}
              >
                <span key={menuOpen ? "open" : "closed"} className="icon-swap inline-flex">
                  {menuOpen ? (
                    <X className="size-4 text-foreground" aria-hidden="true" />
                  ) : (
                    <Menu className="size-4 text-foreground" aria-hidden="true" />
                  )}
                </span>
              </Button>
            </PopoverTrigger>

            <PopoverContent
              ref={popoverContentRef}
              side="bottom"
              align="end"
              sideOffset={8}
              collisionPadding={12}
              tabIndex={-1}
              onKeyDown={handlePopoverNavKeyDown}
              onOpenAutoFocus={(event) => {
                if (openedByPointerRef.current) {
                  openedByPointerRef.current = false
                  event.preventDefault()
                  popoverContentRef.current?.focus({ preventScroll: true })
                }
              }}
              onCloseAutoFocus={(event) => {
                if (closingForNavigationRef.current) {
                  closingForNavigationRef.current = false
                  event.preventDefault()
                }
              }}
              className="w-56 max-w-[calc(100vw-24px)] p-1.5"
            >
              <nav id="main-nav-popover" aria-label="Main" className="flex flex-col gap-0.5">
                {routes.map(({ label, href, icon: Icon }) => {
                  const routePrefix = href.slice(0, -1)
                  const isCurrent =
                    cleanPath === routePrefix || cleanPath.startsWith(`${routePrefix}/`)
                  return (
                    <Link
                      key={href}
                      href={href}
                      aria-current={isCurrent ? "page" : undefined}
                      onNavigate={stop}
                      onPointerEnter={onIconHover}
                      onClick={(event) => handleRouteClick(href, isCurrent, event, true)}
                      className={cn(
                        "group flex min-h-11 w-full touch-manipulation select-none items-center gap-3 rounded-lg px-3 py-2 text-base leading-6 font-medium tracking-normal no-underline [-webkit-tap-highlight-color:transparent] transition-[background-color,color,transform] duration-150 ease-[var(--motion-ease-out)] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
                        isCurrent
                          ? "bg-muted/90 font-semibold text-foreground hover:bg-muted/90"
                          : "text-muted-foreground hover:bg-muted/80 hover:text-foreground active:bg-muted",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-4 shrink-0 transition-colors duration-150 motion-reduce:transition-none",
                          isCurrent
                            ? "text-foreground"
                            : "text-muted-foreground group-hover:text-foreground",
                        )}
                        aria-hidden="true"
                      />
                      <span className="truncate">{label}</span>
                      {isCurrent && (
                        <span
                          aria-hidden="true"
                          className="ml-auto size-1.5 shrink-0 rounded-full bg-foreground"
                        />
                      )}
                    </Link>
                  )
                })}
              </nav>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  )
}
