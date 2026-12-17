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

export const metadata = createPageMetadata({
  title: "Privacy Policy",
  description:
    "How Pipiu handles browser localStorage preferences, client-side Web Audio synthesis, WAV exports, and privacy without cookies or analytics.",
  path: "/privacy/",
})

const summary = [
  "Pipiu is a static website with no user accounts, sign-in flows, or data-collection forms.",
  "The application sets no cookies and loads no analytics, advertising, or behavioral tracking scripts.",
  "Only three localStorage keys (pipiu-preview, pipiu-playground, and pipiu-package-manager) store your listening, Playground, and documentation preferences on your own device.",
  "All 24 UI sounds, waveforms, and WAV exports are synthesized locally in your browser without uploading audio.",
] as const

const sections: readonly LegalSection[] = [
  {
    id: "collection",
    title: "Information we collect",
    content: (
      <>
        <p>
          Pipiu does not require an account and has no login flows, contact forms, or backend
          endpoints that collect personal information. The website makes no background network
          requests to track usage or transmit your listening activity.
        </p>
        <p>
          Search queries on the Sounds page and parameter adjustments in the Playground run entirely
          inside your browser.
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
    title: "Cookies, analytics, and fonts",
    content: (
      <ul className="grid list-disc gap-2 pl-5">
        <li>
          <strong className="font-semibold text-foreground">Cookies:</strong> Pipiu sets no
          first-party or third-party cookies in application code.
        </li>
        <li>
          <strong className="font-semibold text-foreground">Analytics and tracking:</strong> Pipiu
          does not include analytics, advertising, or cross-site tracking scripts.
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
          microphone access, records audio, or uploads sound settings.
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
          <strong className="font-semibold text-foreground">GitHub:</strong> Pipiu links to its
          source repository on <LegalExternalLink href={SITE_GITHUB_URL}>GitHub</LegalExternalLink>.
          If you follow an external link, GitHub&apos;s own privacy policy governs your visit.
        </li>
        <li>
          <strong className="font-semibold text-foreground">Static hosting logs:</strong> When the
          static site is served over the internet, the hosting provider delivering the files may
          automatically process standard technical request metadata (such as IP address, timestamp,
          requested path, and user agent) for delivery, reliability, and security.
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
        your active page session.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your privacy rights",
    content: (
      <p>
        Because Pipiu stores preferences only locally in your browser, you control them directly and
        can inspect, modify, or delete them at any time through Playground controls or your
        browser&apos;s storage settings. Depending on where you live, you may also have statutory
        rights regarding any personal data processed in connection with a web service; you can
        contact the project with privacy questions using the repository link below.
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
        updatedLabel="December 16, 2026"
        updatedDateTime="2026-12-16"
        intro="Pipiu is a static website built to synthesize UI sounds locally in your browser without user accounts, cookies, or analytics."
        summary={summary}
        sections={sections}
        relatedLink={{ href: "/license/", label: "Read License" }}
      />
    </>
  )
}
