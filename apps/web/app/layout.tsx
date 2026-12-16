import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { PipiuProvider } from "@pipiu/react"
import { Header } from "../components/header"
import "../styles/site.css"

export const metadata: Metadata = {
  title: { default: "Pipiu · Little sounds. Big feelings.", template: "Pipiu · %s" },
  description:
    "Play 24 little sounds for buttons, messages and more. Adjust the pitch and timing, then copy the code or save a WAV.",
  icons: { icon: "/branding/favicon.svg" },
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/GoogleSansFlex.woff2"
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
          <nav className="frame" aria-label="Footer">
            <div>
              <strong>Pipiu</strong>
              <a href="#top">Back to top ↑</a>
            </div>
            <div>
              <strong>Explore</strong>
              <Link href="/sounds/">Sound library</Link>
              <Link href="/playground/">Playground</Link>
            </div>
            <div>
              <strong>Resources</strong>
              <Link href="/docs/">Documentation</Link>
              <a href="https://github.com/codeweb-dev/pipiu">GitHub ↗</a>
            </div>
          </nav>
        </footer>
      </body>
    </html>
  )
}
