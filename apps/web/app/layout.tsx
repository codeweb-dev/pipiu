import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Providers } from "../components/providers"
import { Header } from "../components/header"
import { ScrollBlur } from "../components/scroll-blur"
import { SiteFooter } from "../components/site-footer"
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
          href="/fonts/Geist.woff2"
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
        <Providers>
          <Header />
          <main id="main" tabIndex={-1} className="frame">
            {children}
          </main>
          <SiteFooter />
        </Providers>
        <ScrollBlur />
      </body>
    </html>
  )
}
