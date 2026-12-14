import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Header } from "../components/header"
import "../styles/site.css"

export const metadata: Metadata = {
  title: { default: "Pipiu · Little sounds. Big feelings.", template: "Pipiu · %s" },
  description: "Development preview of Pipiu, an open-source UI sound library in progress.",
  icons: { icon: "/branding/favicon.svg" },
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/Nunito.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a className="skip not-focus:sr-only" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="frame">
          {children}
          <p>
            <code>Phase 5</code> · Development preview. Audio and downloads are unavailable.
          </p>
        </main>
      </body>
    </html>
  )
}
