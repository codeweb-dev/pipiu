"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowUpRight } from "@pipiu/ui"

export function SiteFooter() {
  const path = usePathname()

  const cleanPath = path.replace(/\/$/, "")
  const isDocs = cleanPath === "/docs"
  const isMinimal = path === "/" || cleanPath === "/sounds" || cleanPath === "/playground" || isDocs

  if (isMinimal) {
    return (
      <footer className="home-footer mt-auto w-full">
        <div
          className={`mx-auto flex w-full ${isDocs ? "max-w-[900px]" : "max-w-[640px]"} items-center justify-between gap-4 px-5 pt-14 pb-10 sm:px-6 sm:pt-16 sm:pb-12`}
        >
          <div className="flex w-full items-center justify-between gap-4 border-t border-border/80 pt-6 font-sans text-[15px] leading-none tracking-[-0.01em] text-muted-foreground">
            <span>Pipiu</span>
            <a
              href="https://github.com/codeweb-dev/pipiu"
              target="_blank"
              rel="noopener"
              className="group inline-flex min-h-[36px] items-center gap-1 text-[15px] text-muted-foreground no-underline transition-colors duration-150 hover:text-foreground"
            >
              GitHub
              <ArrowUpRight
                className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer>
      <nav className="frame" aria-label="Footer">
        <div className="footer-brand">
          <strong>Pipiu</strong>
          <span className="meta">Little sounds. Big feelings.</span>
        </div>
        <div className="footer-links">
          <Link href="/sounds/">Sound library</Link>
          <Link href="/playground/">Playground</Link>
          <Link href="/docs/">Documentation</Link>
          <a href="https://github.com/codeweb-dev/pipiu" target="_blank" rel="noopener">
            GitHub ↗
          </a>
          <a href="#top">Back to top ↑</a>
        </div>
      </nav>
    </footer>
  )
}
