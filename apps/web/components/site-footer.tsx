"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { usePipiu } from "@pipiu/react"
import {
  ArrowRight,
  ArrowUpRight,
  Button,
  Code2,
  Lock,
  MessageCircle,
  Volume2,
  cn,
} from "@pipiu/ui"
import { useUiSound } from "../hooks/use-ui-sound"
import { PipiuLogo } from "./pipiu-logo"

type FooterLink = {
  label: string
  href: string
  external?: boolean
}

type FooterColumn = {
  id: string
  title: string
  icon: typeof Volume2
  links: readonly FooterLink[]
}

const columns: readonly FooterColumn[] = [
  {
    id: "footer-sounds",
    title: "Sounds",
    icon: Volume2,
    links: [
      { label: "Sampler", href: "/" },
      { label: "Library", href: "/sounds/" },
      { label: "Playground", href: "/playground/" },
      { label: "WAV export", href: "/docs/#variants" },
    ],
  },
  {
    id: "footer-developers",
    title: "Developers",
    icon: Code2,
    links: [
      { label: "Docs", href: "/docs/" },
      { label: "Installation", href: "/docs/#install" },
      { label: "Quick start", href: "/docs/#quick" },
      { label: "Playback settings", href: "/docs/#options" },
    ],
  },
  {
    id: "footer-connect",
    title: "Connect",
    icon: MessageCircle,
    links: [{ label: "GitHub", href: "https://github.com/codeweb-dev/pipiu", external: true }],
  },
  {
    id: "footer-legal",
    title: "Legal",
    icon: Lock,
    links: [
      { label: "Terms", href: "/terms/" },
      { label: "Privacy", href: "/privacy/" },
      { label: "License", href: "/terms/#code-license" },
    ],
  },
]

export function SiteFooter() {
  const path = usePathname()
  const { preview, stop } = usePipiu()
  const { playUi, onIconHover } = useUiSound()

  const cleanPath = path.replace(/\/$/, "")
  const isDocs = cleanPath === "/docs"

  return (
    <footer className="home-footer mt-auto w-full">
      <div
        className={`mx-auto w-full ${isDocs ? "max-w-[900px]" : "max-w-[640px]"} px-5 pt-16 pb-12 sm:px-6 sm:pt-20 sm:pb-16`}
      >
        <div className="border-t border-black/[0.06] pt-12 sm:pt-14">
          <Link
            href="/"
            aria-label="Pipiu home"
            onNavigate={stop}
            onPointerEnter={onIconHover}
            onClick={(event) => {
              if (path !== "/") playUi("tap", event)
            }}
            className="group inline-flex min-h-[36px] items-center rounded-full text-foreground no-underline transition-transform duration-150 active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <PipiuLogo playing={preview?.state === "playing"} />
          </Link>

          <div className="mt-3 max-w-[300px] font-sans text-[14.5px] leading-[1.55] tracking-[-0.01em] text-muted-foreground">
            24 playful UI sounds that bring your interfaces to life.
          </div>

          <div className="mt-5">
            <Button
              asChild
              variant="secondary"
              className="group h-10 rounded-full border border-black/[0.06] bg-[#F3F3F3] px-5 font-sans text-[14px] font-medium tracking-[-0.01em] text-foreground shadow-none transition-[background-color,border-color,transform] duration-150 hover:border-black/[0.1] hover:bg-[#EAEAEA] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <Link
                href="/sounds/"
                onNavigate={stop}
                onPointerEnter={onIconHover}
                onClick={(event) => {
                  if (cleanPath !== "/sounds") playUi("click", event)
                }}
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
            className="mt-12 grid grid-cols-2 gap-x-8 gap-y-9 sm:mt-14 sm:grid-cols-4 sm:gap-x-6"
          >
            {columns.map((column) => {
              const Icon = column.icon
              return (
                <div key={column.id} className="min-w-0">
                  <div
                    id={column.id}
                    className="flex items-center gap-2 font-sans text-[13.5px] leading-none font-medium tracking-[-0.01em] text-foreground"
                  >
                    <Icon className="size-3.5 shrink-0 text-foreground/85" aria-hidden="true" />
                    <span>{column.title}</span>
                  </div>
                  <ul aria-labelledby={column.id} className="mt-3.5 flex flex-col gap-2">
                    {column.links.map((item) => {
                      if (item.external) {
                        return (
                          <li key={item.href}>
                            <a
                              href={item.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(event) => playUi("click", event)}
                              className="group inline-flex w-fit items-center gap-1 py-0.5 font-sans text-[13.5px] leading-[1.4] tracking-[-0.01em] text-muted-foreground no-underline transition-[color,transform] duration-150 hover:text-foreground active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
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

                      const isCurrent =
                        !item.href.includes("#") && cleanPath === item.href.replace(/\/$/, "")

                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={isCurrent ? "page" : undefined}
                            onNavigate={stop}
                            onClick={(event) => {
                              if (!isCurrent) playUi("tap", event)
                            }}
                            className={cn(
                              "inline-flex w-fit items-center py-0.5 font-sans text-[13.5px] leading-[1.4] tracking-[-0.01em] no-underline transition-[color,transform] duration-150 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
                              isCurrent
                                ? "font-medium text-foreground"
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

          <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-sans text-[13px] leading-normal tracking-[-0.01em] text-muted-foreground sm:mt-14">
            <span>
              © 2026 Pipiu by{" "}
              <span className="font-medium text-secondary-text">Allen Labrague</span>
            </span>
            <span>Made to be heard.</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
