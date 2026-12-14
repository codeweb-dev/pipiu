"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { ThemeToggle } from "@pipiu/ui"

export function Header() {
  const path = usePathname().replace(/\/$/, "")
  return (
    <header className="frame grid grid-cols-[1fr_auto] items-center tablet:flex tablet:flex-wrap tablet:justify-between">
      <Link
        className="justify-self-start"
        href="/"
        aria-label="Pipiu home"
        aria-current={path === "" ? "page" : undefined}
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
      <nav aria-label="Main" className="col-span-full row-start-2 flex flex-wrap">
        {["Sounds", "Playground", "Docs"].map((label) => {
          const href = "/" + label.toLowerCase()
          return (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
              {label}
            </Link>
          )
        })}
      </nav>
      <ThemeToggle />
    </header>
  )
}
