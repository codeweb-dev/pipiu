import type { Metadata, Viewport } from "next"
import type { ReactNode } from "react"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { Header } from "../components/header"
import { JsonLd } from "../components/json-ld"
import { Providers } from "../components/providers"
import { ScrollBlur } from "../components/scroll-blur"
import { SiteFooter } from "../components/site-footer"
import {
  SITE_CREATOR,
  SITE_CREATOR_URL,
  SITE_DEFAULT_TITLE,
  SITE_DESCRIPTION,
  SITE_LANGUAGE,
  SITE_LOCALE,
  SITE_NAME,
  SITE_THEME_COLOR,
  SITE_TITLE_TEMPLATE,
  SITE_X_HANDLE,
  absoluteAssetUrl,
  getSiteUrl,
  getVerificationMetadata,
  isIndexingEnabled,
} from "../lib/site"
import { buildRootJsonLd } from "../lib/structured-data"
import "../styles/site.css"

const siteUrl = getSiteUrl()
const indexingEnabled = isIndexingEnabled()
const verification = getVerificationMetadata()
const telemetryEnabled =
  process.env.NODE_ENV === "production" && process.env.VERCEL_ENV !== "preview"

export const viewport: Viewport = {
  themeColor: SITE_THEME_COLOR,
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
}

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: siteUrl } : {}),
  title: {
    default: SITE_DEFAULT_TITLE,
    template: SITE_TITLE_TEMPLATE,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_CREATOR, url: SITE_CREATOR_URL }],
  creator: SITE_CREATOR,
  publisher: SITE_CREATOR,
  category: "technology",
  robots: indexingEnabled
    ? {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-video-preview": -1,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      }
    : {
        index: false,
        follow: false,
      },
  ...(verification ? { verification } : {}),
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/favicon.ico"],
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: SITE_DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    type: "website",
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    images: [
      {
        url: absoluteAssetUrl("/og-image.png"),
        width: 1200,
        height: 630,
        alt: "Pipiu: Little sounds. Big feelings. Open-source UI sound library.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: SITE_X_HANDLE,
    creator: SITE_X_HANDLE,
    title: SITE_DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: absoluteAssetUrl("/twitter-image.png"),
        alt: "Pipiu: Little sounds. Big feelings. Open-source UI sound library.",
      },
    ],
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={SITE_LANGUAGE}>
      <head>
        <link
          rel="preload"
          href="/fonts/Geist.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body id="top">
        <a className="skip sr-only focus:not-sr-only" href="#main">
          Skip to content
        </a>
        <JsonLd data={buildRootJsonLd()} />
        <Providers>
          <Header />
          <main id="main" tabIndex={-1} className="frame">
            {children}
          </main>
          <SiteFooter />
        </Providers>
        <ScrollBlur />
        {telemetryEnabled ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  )
}
