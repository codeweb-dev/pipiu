"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { usePipiu } from "@pipiu/react"
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Button,
  Code2,
  Lock,
  MessageCircle,
  cn,
} from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { dispatchDocsNavigate, resolveDocPageId } from "./docs/navigation"
import { PipiuLogo } from "./pipiu-logo"

type FooterLink = {
  label: string
  href: string
  external?: boolean
  rawFile?: boolean
}

type FooterColumn = {
  id: string
  title: string
  icon: typeof AudioLines
  links: readonly FooterLink[]
}

const columns: readonly FooterColumn[] = [
  {
    id: "footer-sounds",
    title: "Sounds",
    icon: AudioLines,
    links: [
      { label: "Sampler", href: "/" },
      { label: "Library", href: "/sounds/" },
      { label: "Playground", href: "/playground/" },
      { label: "WAV export", href: "/docs/#wav-export" },
    ],
  },
  {
    id: "footer-developers",
    title: "Developers",
    icon: Code2,
    links: [
      { label: "Docs", href: "/docs/" },
      { label: "Installation", href: "/docs/#installation" },
      { label: "Quick start", href: "/docs/#quick-start" },
      { label: "AI integration", href: "/docs/#ai-integration" },
      { label: "agents.md", href: "/agents.md", rawFile: true },
      { label: "Playback", href: "/docs/#playback" },
      { label: "Releases", href: "/releases/" },
    ],
  },
  {
    id: "footer-connect",
    title: "Connect",
    icon: MessageCircle,
    links: [
      { label: "Blog", href: "/blog/" },
      { label: "Sponsor", href: "/sponsor/" },
      { label: "GitHub", href: "https://github.com/codeweb-dev/pipiu", external: true },
      { label: "X", href: "https://x.com/a11endev", external: true },
    ],
  },
  {
    id: "footer-legal",
    title: "Legal",
    icon: Lock,
    links: [
      { label: "Terms", href: "/terms/" },
      { label: "Privacy", href: "/privacy/" },
      { label: "License", href: "/license/" },
    ],
  },
]

function isPlainLeftClick(event: React.MouseEvent<HTMLAnchorElement>) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  )
}

function scrollWindowToTop() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  window.scrollTo({ top: 0, left: 0, behavior: reduced ? "auto" : "smooth" })
}

export function SiteFooter() {
  const path = usePathname()
  const { preview, stop } = usePipiu()
  const { playUi } = useUiSound()

  const cleanPath = path.replace(/\/$/, "")
  const isDocs = cleanPath === "/docs"

  function handleInternalLinkClick(
    href: string,
    event: React.MouseEvent<HTMLAnchorElement>,
    cue: "tap" | "click" = "tap",
  ) {
    const [rawPath = "", rawHash = ""] = href.split("#")
    const targetPath = rawPath.replace(/\/$/, "")

    if (isDocs && targetPath === "/docs") {
      if (isPlainLeftClick(event)) {
        event.preventDefault()
        stop()
        playUi(cue, event)
        const pageId = rawHash ? resolveDocPageId(rawHash) : "introduction"
        dispatchDocsNavigate({ pageId, clearHash: !rawHash })
      }
      return
    }

    if (!rawHash && targetPath === cleanPath) {
      if (isPlainLeftClick(event)) {
        event.preventDefault()
        stop()
        playUi(cue, event)
        if (window.location.hash) {
          window.history.replaceState(null, "", href)
        }
        scrollWindowToTop()
      }
      return
    }

    playUi(cue, event)
  }

  return (
    <footer className="home-footer mt-auto w-full">
      <div
        className={`mx-auto w-full ${isDocs ? "max-w-[960px]" : "max-w-[640px]"} px-5 pt-16 pb-12 sm:px-6 sm:pt-20 sm:pb-16`}
      >
        <div className="pt-4 sm:pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                href="/"
                aria-label="Pipiu home"
                onNavigate={stop}
                onClick={(event) => handleInternalLinkClick("/", event, "tap")}
                className="group inline-flex min-h-[36px] items-center rounded-full text-foreground no-underline transition-transform duration-150 active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                <PipiuLogo playing={preview?.state === "playing"} />
              </Link>
              <p className="mt-1.5 text-muted-foreground">Little sounds. Big feelings.</p>
            </div>

            <Button
              asChild
              variant="secondary"
              className="group min-h-10 rounded-full border border-black/[0.06] bg-[#F3F3F3] px-5 text-foreground shadow-none transition-[background-color,border-color,transform] duration-150 hover:border-black/[0.1] hover:bg-[#EAEAEA] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <Link
                href="/sounds/"
                onNavigate={stop}
                onClick={(event) => handleInternalLinkClick("/sounds/", event, "click")}
              >
                Explore sounds
                <ArrowRight
                  className="size-3.5 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                  aria-hidden="true"
                />
              </Link>
            </Button>
          </div>

          <nav
            aria-label="Footer"
            className="mt-10 grid grid-cols-2 items-start gap-x-8 gap-y-8 sm:grid-cols-4 sm:gap-x-6"
          >
            {columns.map((column) => {
              const Icon = column.icon
              return (
                <div key={column.id} className="min-w-0">
                  <div
                    id={column.id}
                    className="inline-flex items-center gap-2 font-semibold text-foreground"
                  >
                    <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span>{column.title}</span>
                  </div>
                  <ul aria-labelledby={column.id} className="mt-3 flex flex-col gap-2">
                    {column.links.map((item) => {
                      if (item.external) {
                        return (
                          <li key={item.href}>
                            <a
                              href={item.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(event) => playUi("click", event)}
                              className="group inline-flex w-fit items-center gap-1 py-0.5 text-muted-foreground no-underline transition-[color,transform] duration-150 hover:text-foreground active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
                            >
                              {item.label}
                              <ArrowUpRight
                                className="size-3 opacity-60 transition-[transform,opacity] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                                aria-hidden="true"
                              />
                            </a>
                          </li>
                        )
                      }

                      if (item.rawFile) {
                        return (
                          <li key={item.href}>
                            <a
                              href={item.href}
                              onClick={(event) => playUi("tap", event)}
                              className="inline-flex w-fit items-center py-0.5 text-muted-foreground no-underline transition-[color,transform] duration-150 hover:text-foreground active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
                            >
                              {item.label}
                            </a>
                          </li>
                        )
                      }

                      const target = item.href.replace(/\/$/, "")
                      const isCurrent =
                        !item.href.includes("#") &&
                        (target === ""
                          ? cleanPath === ""
                          : cleanPath === target || cleanPath.startsWith(`${target}/`))

                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={isCurrent ? "page" : undefined}
                            onNavigate={stop}
                            onClick={(event) => handleInternalLinkClick(item.href, event, "tap")}
                            className={cn(
                              "inline-flex w-fit items-center py-0.5 no-underline transition-[color,transform] duration-150 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
                              isCurrent
                                ? "text-foreground"
                                : "text-muted-foreground hover:text-foreground",
                            )}
                          >
                            {item.label}
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )
            })}
          </nav>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-muted-foreground">
            <span>
              © 2026 Pipiu by{" "}
              <a
                href="https://www.madebyallen.fun/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => playUi("click", event)}
                className="text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
              >
                Allen Labrague
              </a>
            </span>
            <span>Made to be heard.</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
