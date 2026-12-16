"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useRef, useState } from "react"
import { ArrowUpRight, Button, Menu, Separator, X } from "@pipiu/ui"
import { usePipiu } from "@pipiu/react"
import { useUiSound } from "../hooks/use-ui-sound"
import { PreviewControls, PreviewPreferencesSync, SoundToggle } from "./monitor"
import { PipiuLogo } from "./pipiu-logo"

const routes = [
  ["Sounds", "/sounds/"],
  ["Playground", "/playground/"],
  ["Docs", "/docs/"],
] as const

export function Header() {
  const path = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { stop, preview } = usePipiu()
  const { playUi, onIconHover } = useUiSound()

  function navigate() {
    setMenuOpen(false)
    stop()
  }

  const cleanPath = path.replace(/\/$/, "")
  const isDocs = cleanPath === "/docs"
  const isMinimal =
    path === "/" ||
    cleanPath === "/sounds" ||
    cleanPath === "/playground" ||
    isDocs ||
    cleanPath === "/terms" ||
    cleanPath === "/privacy"

  if (isMinimal) {
    return (
      <header
        className={`home-header mx-auto flex w-full ${isDocs ? "max-w-[900px]" : "max-w-[640px]"} flex-wrap items-center justify-between gap-x-3 gap-y-2 px-5 pt-10 pb-8 sm:px-6 sm:pt-16 sm:pb-10`}
      >
        <PreviewPreferencesSync />
        <Link
          href="/"
          aria-label="Pipiu home"
          aria-current={path === "/" ? "page" : undefined}
          onNavigate={navigate}
          onPointerEnter={onIconHover}
          onClick={(event) => {
            if (path !== "/") playUi("tap", event)
          }}
          className="group inline-flex min-h-[44px] shrink-0 items-center rounded-full py-1 text-foreground no-underline transition-transform duration-150 active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <PipiuLogo playing={preview?.state === "playing"} />
        </Link>
        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          <nav
            id="main-nav-home"
            aria-label="Main"
            className="flex flex-wrap items-center gap-0.5 sm:gap-1"
          >
            {routes.map(([label, href]) => {
              const isCurrent = path.replace(/\/$/, "") === href.slice(0, -1)
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isCurrent ? "page" : undefined}
                  onNavigate={navigate}
                  onClick={(event) => {
                    if (!isCurrent) playUi("tap", event)
                  }}
                  className={
                    isCurrent
                      ? "inline-flex min-h-[34px] items-center rounded-full bg-muted/90 px-2.5 py-1.5 font-sans text-[14px] leading-none font-medium tracking-[-0.01em] text-foreground no-underline transition-[color,background-color,transform] duration-150 active:scale-[0.97] sm:px-3"
                      : "inline-flex min-h-[34px] items-center rounded-full px-2.5 py-1.5 font-sans text-[14px] leading-none font-normal tracking-[-0.01em] text-muted-foreground no-underline transition-[color,background-color,transform] duration-150 hover:bg-muted/80 hover:text-foreground active:scale-[0.97] sm:px-3"
                  }
                >
                  {label}
                </Link>
              )
            })}
          </nav>
          <Separator
            orientation="vertical"
            className="mx-1 hidden data-[orientation=vertical]:h-4 sm:block"
          />
          <SoundToggle />
        </div>
      </header>
    )
  }

  return (
    <header
      className="frame site-header"
      data-menu-open={menuOpen || undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          setMenuOpen(false)
          playUi("close", triggerRef.current)
          triggerRef.current?.focus()
        }
      }}
    >
      <PreviewPreferencesSync />
      <Link
        className="brand"
        href="/"
        aria-label="Pipiu home"
        aria-current={path === "/" ? "page" : undefined}
        onNavigate={navigate}
        onPointerEnter={onIconHover}
        onClick={(event) => {
          if (path !== "/") playUi("tap", event)
        }}
      >
        <Image
          src="/branding/wordmark.svg"
          width={96}
          height={41}
          alt=""
          loading="eager"
          unoptimized
        />
      </Link>
      <Button
        ref={triggerRef}
        variant="outline"
        size="sm"
        className="mobile-menu-trigger h-9 gap-1.5 px-3"
        aria-expanded={menuOpen}
        aria-controls="main-nav"
        onClick={(event) => {
          const next = !menuOpen
          setMenuOpen(next)
          playUi(next ? "open" : "close", event)
        }}
      >
        {menuOpen ? (
          <X className="size-4" aria-hidden="true" />
        ) : (
          <Menu className="size-4" aria-hidden="true" />
        )}
        Menu
      </Button>
      <nav id="main-nav" aria-label="Main">
        {routes.map(([label, href]) => {
          const isCurrent = path.replace(/\/$/, "") === href.slice(0, -1)
          return (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent ? "page" : undefined}
              onNavigate={navigate}
              onClick={(event) => {
                if (!isCurrent) playUi("tap", event)
              }}
            >
              {label}
            </Link>
          )
        })}
        <a
          href="https://github.com/codeweb-dev/pipiu"
          target="_blank"
          rel="noopener"
          className="group"
          onClick={(event) => playUi("tap", event)}
        >
          GitHub{" "}
          <ArrowUpRight
            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
            aria-hidden="true"
          />
        </a>
      </nav>
      <PreviewControls />
    </header>
  )
}
