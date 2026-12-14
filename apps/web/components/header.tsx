"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useRef } from "react"
import { ThemeToggle, ArrowUpRight } from "@pipiu/ui"
import { usePipiu } from "@pipiu/react"
import { PreviewControls } from "./monitor"

const routes = [
  ["Sounds", "/sounds/"],
  ["Playground", "/playground/"],
  ["Docs", "/docs/"],
] as const

export function Header() {
  const path = usePathname()
  const menu = useRef<HTMLDetailsElement>(null)
  const { stop } = usePipiu()

  function navigate() {
    if (menu.current) menu.current.open = false
    stop()
  }

  return (
    <header
      className="frame site-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && menu.current?.open) {
          menu.current.open = false
          menu.current.querySelector("summary")?.focus()
        }
      }}
    >
      <Link
        className="brand"
        href="/"
        aria-label="Pipiu home"
        aria-current={path === "/" ? "page" : undefined}
        onNavigate={navigate}
      >
        <Image
          className="light-art"
          src="/branding/wordmark.svg"
          width={96}
          height={41}
          alt=""
          loading="eager"
          unoptimized
        />
        <Image
          className="dark-art"
          src="/branding/inverted.svg"
          width={96}
          height={41}
          alt=""
          loading="eager"
          unoptimized
        />
      </Link>
      <details ref={menu} className="mobile-menu">
        <summary aria-controls="main-nav">Menu</summary>
      </details>
      <nav id="main-nav" aria-label="Main">
        {routes.map(([label, href]) => (
          <Link
            key={href}
            href={href}
            aria-current={path.replace(/\/$/, "") === href.slice(0, -1) ? "page" : undefined}
            onNavigate={navigate}
          >
            {label}
          </Link>
        ))}
        <a href="https://github.com/codeweb-dev/pipiu" target="_blank" rel="noopener">
          GitHub <ArrowUpRight aria-hidden="true" />
        </a>
      </nav>
      <PreviewControls />
      <ThemeToggle />
    </header>
  )
}
