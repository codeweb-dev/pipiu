"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"
import { Header } from "./header"
import { PreviewPreferencesSync } from "./monitor"
import { ScrollBlur } from "./scroll-blur"
import { SiteFooter } from "./site-footer"

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isDemo = pathname === "/demo" || pathname.startsWith("/demo/")

  if (isDemo) {
    return (
      <>
        <PreviewPreferencesSync />
        {children}
      </>
    )
  }

  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className="frame">
        {children}
      </main>
      <SiteFooter />
      <ScrollBlur />
    </>
  )
}
