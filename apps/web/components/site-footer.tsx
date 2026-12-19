"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { AudioLines, Button, Code2, LinkArrow, Lock, MessageCircle, PageContainer } from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import {
  SITE_GITHUB_DISCUSSIONS_URL,
  SITE_GITHUB_URL,
  SITE_NPM_CORE_URL,
  SITE_X_URL,
} from "../lib/site"
import { dispatchDocsNavigate, resolveDocPageId } from "./docs/navigation"
import { LivePipiuLogo } from "./pipiu-logo"
import { useWebAudioActions } from "./providers"
import { ExternalLink } from "./sound-link"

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
      { label: "Live Demo", href: "/demo/" },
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
    ],
  },
  {
    id: "footer-connect",
    title: "Connect",
    icon: MessageCircle,
    links: [
      { label: "Sponsor", href: "/sponsor/" },
      { label: "Feedback", href: "/#feedback" },
      { label: "Community", href: SITE_GITHUB_DISCUSSIONS_URL, external: true },
      { label: "npm", href: SITE_NPM_CORE_URL, external: true },
      { label: "GitHub", href: SITE_GITHUB_URL, external: true },
      { label: "X", href: SITE_X_URL, external: true },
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
  const { stop } = useWebAudioActions()
  const { playUi, onIconHover } = useUiSound()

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
      <PageContainer size={isDocs ? "lg" : "md"} className="pt-16 pb-12 sm:pt-20 sm:pb-16">
        <div className="pt-4 sm:pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                href="/"
                aria-label="Pipiu home"
                onNavigate={stop}
                onPointerEnter={onIconHover}
                onClick={(event) => handleInternalLinkClick("/", event, "tap")}
                className="group inline-flex min-h-[36px] items-center rounded-full text-foreground no-underline transition-transform duration-150 active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                <LivePipiuLogo />
              </Link>
              <p className="mt-1.5 text-muted-foreground">Little sounds. Big feelings.</p>
            </div>

            <Button asChild variant="secondary" size="md" className="group px-5">
              <Link
                href="/sounds/"
                onNavigate={stop}
                onPointerEnter={onIconHover}
                onClick={(event) => handleInternalLinkClick("/sounds/", event, "click")}
              >
                Explore sounds
                <LinkArrow direction="right" tone="muted" />
              </Link>
            </Button>
          </div>

          <nav
            aria-label="Footer"
            className="mt-10 grid grid-cols-2 items-start gap-x-8 gap-y-8 sm:flex sm:items-start sm:justify-between sm:gap-8"
          >
            {columns.map((column) => {
              const Icon = column.icon
              return (
                <div key={column.id} className="min-w-0 sm:w-fit sm:shrink-0">
                  <div
                    id={column.id}
                    className="inline-flex items-center gap-2 font-semibold text-foreground"
                  >
                    <Icon
                      className="size-4 shrink-0 text-foreground"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>{column.title}</span>
                  </div>
                  <ul aria-labelledby={column.id} className="mt-3 flex flex-col gap-2">
                    {column.links.map((item) => {
                      if (item.external) {
                        return (
                          <li key={item.href}>
                            <ExternalLink
                              href={item.href}
                              variant="plain"
                              hoverSound
                              className="active:scale-[0.98]"
                            >
                              {item.label}
                            </ExternalLink>
                          </li>
                        )
                      }

                      if (item.rawFile) {
                        return (
                          <li key={item.href}>
                            <a
                              href={item.href}
                              onPointerEnter={onIconHover}
                              onClick={(event) => playUi("tap", event)}
                              className="inline-flex w-fit items-center text-muted-foreground no-underline transition-[color,transform] duration-150 hover:text-foreground active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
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
                            onPointerEnter={onIconHover}
                            onClick={(event) => handleInternalLinkClick(item.href, event, "tap")}
                            className="inline-flex w-fit items-center text-muted-foreground no-underline transition-[color,transform] duration-150 hover:text-foreground active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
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
              <ExternalLink href="https://www.madebyallen.fun/" arrow={false} hoverSound>
                Allen Labrague
              </ExternalLink>
            </span>
            <span>Made to be heard.</span>
          </div>
        </div>
      </PageContainer>
    </footer>
  )
}
