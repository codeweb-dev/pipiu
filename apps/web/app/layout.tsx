import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { PipiuProvider } from "@pipiu/react"
import { ThemeInit } from "@pipiu/ui"
import { Header } from "../components/header"
import "../styles/site.css"

export const metadata: Metadata = {
  title: { default: "Pipiu · Little sounds. Big feelings.", template: "Pipiu · %s" },
  description: "Explore and play 24 original procedural UI sounds for your app.",
  icons: { icon: "/branding/favicon.svg" },
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeInit />
        <link
          rel="preload"
          href="/fonts/Nunito.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/IBMPlexMono.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body id="top">
        <a className="skip not-focus:sr-only" href="#main">
          Skip to content
        </a>
        <PipiuProvider>
          <Header />
          <main id="main" tabIndex={-1} className="frame">
            {children}
          </main>
        </PipiuProvider>
        <footer>
          <div className="frame between">
            <Link href="/docs/">Docs</Link>
            <a href="#top">Back to top ↑</a>
          </div>
        </footer>
      </body>
    </html>
  )
}
