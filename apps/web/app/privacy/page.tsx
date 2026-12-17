import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@pipiu/ui"
import { JsonLd } from "../../components/json-ld"
import {
  LegalDocument,
  LegalExternalLink,
  type LegalSection,
} from "../../components/legal-document"
import { SITE_GITHUB_URL, createPageMetadata } from "../../lib/site"
import { buildBreadcrumbJsonLd } from "../../lib/structured-data"

const VERCEL_PRIVACY_URL = "https://vercel.com/legal/privacy-policy"

export const metadata = createPageMetadata({
  title: "Privacy Policy",
  description:
    "How the Pipiu website handles privacy-focused Vercel Web Analytics, Speed Insights, localStorage preferences, and client-side Web Audio synthesis, while keeping published Pipiu npm packages telemetry-free.",
  path: "/privacy/",
})

const summary = [
  "Pipiu is a static website with no user accounts, sign-in flows, or data-collection forms.",
  "The production website uses cookie-free Vercel Web Analytics and Vercel Speed Insights to measure aggregated page views and Web Vitals performance without advertising trackers, Google Analytics, or cross-site profiling.",
  "No custom user identifiers, sensitive information, or audio interaction data (such as sound auditions, Playground edits, or WAV downloads) are sent to analytics.",
  "All five published Pipiu npm packages (@pipiu/core, @pipiu/react, @pipiu/next, @pipiu/vue, and @pipiu/nuxt) contain zero analytics, telemetry, or external network requests.",
  "Only three localStorage keys (pipiu-preview, pipiu-playground, and pipiu-package-manager) store preferences on your device, and all 24 UI sounds, waveforms, and WAV exports run locally in your browser.",
] as const

const sections: readonly LegalSection[] = [
  {
    id: "collection",
    title: "Information we collect",
    content: (
      <>
        <p>
          Pipiu does not require an account and has no login flows, contact forms, or user database.
          On the production website, Pipiu uses{" "}
          <strong className="font-semibold text-foreground">Vercel Web Analytics</strong> and{" "}
          <strong className="font-semibold text-foreground">Vercel Speed Insights</strong> to
          collect aggregated, cookie-free page view statistics and anonymous real-user performance
          metrics.
        </p>
        <p>
          We do not collect custom user identifiers, sensitive personal information, advertising
          profiles, or audio interaction data. Search queries on the Sounds page, sound auditions,
          Playground parameter edits, and WAV exports run entirely inside your browser and are never
          sent to analytics or any backend.
        </p>
      </>
    ),
  },
  {
    id: "local-storage",
    title: "Local storage and sound preferences",
    content: (
      <>
        <p>
          Pipiu uses your browser&apos;s <code>localStorage</code> solely to remember your audio
          preferences and custom sound edits across visits on the same device. This data never
          leaves your browser.
        </p>
        <Table>
          <TableCaption className="sr-only">
            Browser localStorage keys used by the Pipiu website
          </TableCaption>
          <TableHeader className="bg-transparent [&_tr]:border-black/[0.06]">
            <TableRow className="border-black/[0.06] hover:bg-transparent">
              <TableHead scope="col" className="pl-0 text-muted-foreground">
                Key
              </TableHead>
              <TableHead scope="col" className="text-muted-foreground">
                Purpose
              </TableHead>
              <TableHead scope="col" className="pr-0 text-muted-foreground">
                Stored values
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow className="border-black/[0.06] hover:bg-transparent">
              <th
                scope="row"
                className="py-3 pr-3 pl-0 text-left align-top font-code text-code text-foreground"
              >
                pipiu-preview
              </th>
              <TableCell className="py-3 align-top">Persists preview audio controls</TableCell>
              <TableCell className="py-3 pr-0 align-top">
                <code>muted</code> boolean and preview <code>volume</code> (0–1)
              </TableCell>
            </TableRow>
            <TableRow className="border-black/[0.06] hover:bg-transparent">
              <th
                scope="row"
                className="py-3 pr-3 pl-0 text-left align-top font-code text-code text-foreground"
              >
                pipiu-playground
              </th>
              <TableCell className="py-3 align-top">Saves per-preset Playground edits</TableCell>
              <TableCell className="py-3 pr-0 align-top">
                Schema <code>version</code> and validated sound parameter overrides
              </TableCell>
            </TableRow>
            <TableRow className="border-black/[0.06] hover:bg-transparent">
              <th
                scope="row"
                className="py-3 pr-3 pl-0 text-left align-top font-code text-code text-foreground"
              >
                pipiu-package-manager
              </th>
              <TableCell className="py-3 align-top">
                Remembers your selected documentation package manager tab
              </TableCell>
              <TableCell className="py-3 pr-0 align-top">
                <code>npm</code>, <code>pnpm</code>, <code>yarn</code>, or <code>bun</code>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <p>
          If <code>localStorage</code> is blocked or unavailable, Pipiu falls back to temporary
          in-memory preferences for the current visit. You can clear saved sound edits per preset
          with the Playground <strong className="font-semibold text-foreground">Reset</strong>{" "}
          button or clear all three keys at any time through your browser&apos;s site-data settings.
        </p>
      </>
    ),
  },
  {
    id: "cookies-analytics",
    title: "Analytics, performance metrics, cookies, and fonts",
    content: (
      <ul className="grid list-disc gap-2 pl-5">
        <li>
          <strong className="font-semibold text-foreground">Vercel Web Analytics:</strong>{" "}
          Production website pages load <code>@vercel/analytics</code> through first-party endpoints
          (<code>/_vercel/insights/*</code>) to measure aggregated page views, referrers,
          country-level region, device type, browser, and operating system. Vercel uses a daily
          rotating request hash that is discarded after 24 hours rather than persistent cookies or
          cross-site tracking identifiers. No custom events or audio interactions are recorded.
        </li>
        <li>
          <strong className="font-semibold text-foreground">Vercel Speed Insights:</strong>{" "}
          Production website pages load <code>@vercel/speed-insights</code> through first-party
          endpoints (<code>/_vercel/speed-insights/*</code>) to measure anonymous Core Web Vitals
          and performance metrics (such as LCP, INP, CLS, FCP, and TTFB) alongside visited routes
          and high-level device, browser, network, and country context.
        </li>
        <li>
          <strong className="font-semibold text-foreground">
            No cookies, ads, or Google Analytics:
          </strong>{" "}
          Pipiu sets no first-party or third-party cookies in application code and does not use
          Google Analytics, advertising networks, or cross-site behavioral trackers.
        </li>
        <li>
          <strong className="font-semibold text-foreground">
            Published Pipiu audio packages have zero telemetry:
          </strong>{" "}
          Web Analytics and Speed Insights apply strictly to the Pipiu website (
          <code>apps/web</code>). The published public npm packages (<code>@pipiu/core</code>,{" "}
          <code>@pipiu/react</code>, <code>@pipiu/next</code>, <code>@pipiu/vue</code>, and{" "}
          <code>@pipiu/nuxt</code>) and standalone browser bundles contain no analytics, telemetry,
          or outbound network requests.
        </li>
        <li>
          <strong className="font-semibold text-foreground">Self-hosted fonts:</strong> The Geist
          and Geist Mono fonts are served directly from Pipiu&apos;s own static assets (
          <code>/fonts/</code>), so loading pages does not contact external font providers.
        </li>
        <li>
          <strong className="font-semibold text-foreground">Clipboard access:</strong> Clicking a
          Copy button writes the selected code snippet to your clipboard using{" "}
          <code>navigator.clipboard.writeText()</code>. Pipiu never reads your clipboard.
        </li>
      </ul>
    ),
  },
  {
    id: "audio-processing",
    title: "Sound processing and WAV exports",
    content: (
      <>
        <p>
          All 24 sounds are generated procedurally on your device using your browser&apos;s Web
          Audio API (<code>AudioContext</code> for live previews and{" "}
          <code>OfflineAudioContext</code> for custom waveforms and exports). Pipiu never requests
          microphone access, records audio, uploads sound settings, or reports audio playback or
          Playground interactions to analytics.
        </p>
        <p>
          When you click <strong className="font-semibold text-foreground">Download WAV</strong>,
          Pipiu renders the sound locally at 44.1 kHz, 16-bit PCM (stereo when native spatial audio
          is active, or mono when spatial audio is disabled), creates a temporary in-memory{" "}
          <code>Blob</code> URL (<code>URL.createObjectURL</code>) to trigger the file download, and
          revokes that URL when parameters change or you leave the page. Up to eight recently
          rendered audio buffers may be cached in browser memory during your visit and are cleared
          when the tab closes.
        </p>
      </>
    ),
  },
  {
    id: "third-party",
    title: "Third-party services and hosting",
    content: (
      <ul className="grid list-disc gap-2 pl-5">
        <li>
          <strong className="font-semibold text-foreground">
            Vercel (hosting, Web Analytics, and Speed Insights):
          </strong>{" "}
          The Pipiu website is hosted on Vercel, which processes standard technical request metadata
          (such as IP address, timestamp, requested path, and user agent) for delivery, reliability,
          and security, and processes aggregated website metrics for Vercel Web Analytics and Speed
          Insights in accordance with the{" "}
          <LegalExternalLink href={VERCEL_PRIVACY_URL}>Vercel Privacy Policy</LegalExternalLink>.
        </li>
        <li>
          <strong className="font-semibold text-foreground">GitHub:</strong> Pipiu links to its
          source repository and GitHub Sponsors page on{" "}
          <LegalExternalLink href={SITE_GITHUB_URL}>GitHub</LegalExternalLink>. If you follow an
          external link, GitHub&apos;s own privacy policy governs your visit.
        </li>
      </ul>
    ),
  },
  {
    id: "retention",
    title: "Data retention",
    content: (
      <p>
        Pipiu maintains no user database or server-side personal profiles. Browser{" "}
        <code>localStorage</code> entries remain on your device until you reset them or clear site
        storage. In-memory audio buffers and WAV download object URLs exist only for the duration of
        your active page session. Aggregated website analytics and Speed Insights performance
        metrics are retained by Vercel under its service retention policies, and Vercel Web
        Analytics discards its daily visitor hash after 24 hours.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your privacy rights",
    content: (
      <p>
        You control browser-stored preferences directly and can inspect, modify, or delete them at
        any time through Playground controls or your browser&apos;s storage settings. You can also
        block analytics or performance scripts using your browser&apos;s privacy controls or content
        blockers without affecting sound previews, Playground editing, documentation, or WAV export.
        Depending on where you live, you may also have statutory rights regarding any personal data
        processed in connection with a web service; you can contact the project with privacy
        questions using the repository link below.
      </p>
    ),
  },
  {
    id: "changes-contact",
    title: "Changes and contact",
    content: (
      <p>
        If Pipiu introduces new features, hosting disclosures, or third-party integrations in a
        future release, this Privacy Policy will be updated and the &ldquo;Last updated&rdquo; date
        revised accordingly. For privacy questions or requests, please reach out through the{" "}
        <LegalExternalLink href={SITE_GITHUB_URL}>Pipiu GitHub repository</LegalExternalLink>.
      </p>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy/" },
        ])}
      />
      <LegalDocument
        title="Privacy Policy"
        updatedLabel="December 17, 2026"
        updatedDateTime="2026-12-17"
        intro="Pipiu is a static website built to synthesize UI sounds locally in your browser without user accounts or cookies, using privacy-focused Vercel Web Analytics and Speed Insights on production pages while keeping all published Pipiu audio packages free of telemetry."
        summary={summary}
        sections={sections}
        relatedLink={{ href: "/license/", label: "Read License" }}
      />
    </>
  )
}
