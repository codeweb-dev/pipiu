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
import { SITE_GITHUB_LICENSE_URL, SITE_GITHUB_URL, createPageMetadata } from "../../lib/site"
import { buildBreadcrumbJsonLd } from "../../lib/structured-data"

export const metadata = createPageMetadata({
  title: "License",
  description:
    "Licensing details for Pipiu: MIT-licensed sound library code, exported audio permissions, SIL OFL 1.1 fonts, and brand/website visual asset restrictions.",
  path: "/license/",
})

const summary = [
  "Pipiu is a UI sound library (not an animated icon library): the sound engine, framework adapters, and technical documentation are licensed under the MIT License.",
  "Sounds exported from Pipiu may be used, modified, and distributed as part of personal and commercial projects.",
  "Standalone sound-pack redistribution, raw audio resale, and audio attribution terms remain pending owner confirmation before release.",
  "Brand and website-specific visual assets (Pipiu name, logo, wordmark, sound mark, social images, and the 24 custom animated icons used on the website to demonstrate each sound) are excluded from public icon distribution (formal exclusion wording pending owner confirmation).",
] as const

const sections: readonly LegalSection[] = [
  {
    id: "overview",
    title: "Licensing overview",
    content: (
      <>
        <p>
          Pipiu keeps software source code, exported audio output, self-hosted fonts, and brand
          identity assets distinct so developers know exactly what applies to each part of the
          project.
        </p>
        <Table>
          <TableCaption className="sr-only">
            Summary of licenses and permissions across Pipiu components
          </TableCaption>
          <TableHeader className="bg-transparent [&_tr]:border-black/[0.06]">
            <TableRow className="border-black/[0.06] hover:bg-transparent">
              <TableHead scope="col" className="pl-0 text-muted-foreground">
                Asset
              </TableHead>
              <TableHead scope="col" className="text-muted-foreground">
                License / Scope
              </TableHead>
              <TableHead scope="col" className="pr-0 text-muted-foreground">
                Notes
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow className="border-black/[0.06] hover:bg-transparent">
              <th
                scope="row"
                className="py-3 pr-3 pl-0 text-left align-top font-semibold text-foreground"
              >
                Sound library &amp; adapters
              </th>
              <TableCell className="py-3 align-top">MIT License</TableCell>
              <TableCell className="py-3 pr-0 align-top">
                Covers <code>@pipiu/core</code>, <code>@pipiu/react</code>, <code>@pipiu/next</code>
                , <code>@pipiu/vue</code>, <code>@pipiu/nuxt</code>, and technical docs
              </TableCell>
            </TableRow>
            <TableRow className="border-black/[0.06] hover:bg-transparent">
              <th
                scope="row"
                className="py-3 pr-3 pl-0 text-left align-top font-semibold text-foreground"
              >
                Exported audio
              </th>
              <TableCell className="py-3 align-top">Project use permitted</TableCell>
              <TableCell className="py-3 pr-0 align-top">
                Use &amp; edit in personal/commercial projects; standalone resale pending owner
                confirmation
              </TableCell>
            </TableRow>
            <TableRow className="border-black/[0.06] hover:bg-transparent">
              <th
                scope="row"
                className="py-3 pr-3 pl-0 text-left align-top font-semibold text-foreground"
              >
                Typefaces
              </th>
              <TableCell className="py-3 align-top">SIL OFL 1.1</TableCell>
              <TableCell className="py-3 pr-0 align-top">
                Geist &amp; IBM Plex Mono (&ldquo;Plex&rdquo; is a reserved font name)
              </TableCell>
            </TableRow>
            <TableRow className="border-black/[0.06] hover:bg-transparent">
              <th
                scope="row"
                className="py-3 pr-3 pl-0 text-left align-top font-semibold text-foreground"
              >
                Brand &amp; website visual assets
              </th>
              <TableCell className="py-3 align-top">
                All rights reserved (pending confirmation)
              </TableCell>
              <TableCell className="py-3 pr-0 align-top">
                Pipiu name, logo, wordmark, sound mark icon, favicon, social cards, and the 24
                custom animated website sound icons
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </>
    ),
  },
  {
    id: "mit-code",
    title: "MIT License (sound library & code)",
    content: (
      <>
        <p>
          Pipiu&apos;s source code and technical documentation are governed by the{" "}
          <LegalExternalLink href={SITE_GITHUB_LICENSE_URL}>MIT License</LegalExternalLink> in the
          repository root (<code>Copyright (c) 2026 Pipiu contributors</code>, pending final holder
          confirmation before public package release).
        </p>
        <pre className="overflow-x-auto rounded-2xl border border-black/[0.07] bg-[#FAFAFA] p-4 font-code text-code text-foreground">
          {`MIT License

Copyright (c) 2026 Pipiu contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`}
        </pre>
      </>
    ),
  },
  {
    id: "audio-and-presets",
    title: "Sound presets and exported WAV audio",
    content: (
      <>
        <p>
          The procedural preset definitions in <code>packages/core</code> are part of the
          MIT-licensed codebase. When you render or export audio files (such as 16-bit PCM WAVs from
          the Sound Library, Playground, or <code>exportWav()</code>), you may use, modify, and
          distribute those sounds as part of your personal or commercial applications, websites,
          games, videos, and prototypes.
        </p>
        <p>
          Terms governing standalone sound packs, resale or redistribution of raw exported audio
          files on their own, and any audio attribution requirements remain pending owner
          confirmation before launch. Until finalized, please do not bundle or sell raw Pipiu WAV
          files as a standalone audio pack without explicit permission.
        </p>
      </>
    ),
  },
  {
    id: "brand-and-fonts",
    title: "Website visual assets, brand identity, and fonts",
    content: (
      <ul className="grid list-disc gap-2 pl-5">
        <li>
          <strong className="font-semibold text-foreground">
            Brand identity &amp; website visual assets:
          </strong>{" "}
          The Pipiu name, custom wordmark, primary logo, standalone sound mark icon, favicons, Open
          Graph cards, and the 24 custom animated SVG icons used exclusively on the Pipiu website to
          visually demonstrate each sound are not distributed as an open-source icon library and may
          not be used to represent another product, redistributed as an icon pack, or imply
          endorsement without permission (formal license exclusion wording pending owner
          confirmation).
        </li>
        <li>
          <strong className="font-semibold text-foreground">Fonts:</strong> Geist and IBM Plex Mono
          are self-hosted unmodified under the SIL Open Font License 1.1 with their respective{" "}
          <code>Geist-OFL.txt</code> and <code>IBMPlexMono-OFL.txt</code> license files preserved.
        </li>
      </ul>
    ),
  },
  {
    id: "questions",
    title: "Questions",
    content: (
      <p>
        For licensing questions or commercial brand permissions, please open an issue or inquiry via
        the <LegalExternalLink href={SITE_GITHUB_URL}>Pipiu GitHub repository</LegalExternalLink>.
      </p>
    ),
  },
]

export default function LicensePage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "License", path: "/license/" },
        ])}
      />
      <LegalDocument
        title="License"
        updatedLabel="December 16, 2026"
        updatedDateTime="2026-12-16"
        intro="How Pipiu licenses its open-source sound library code, synthesized audio, self-hosted fonts, and brand and website visual assets."
        summary={summary}
        sections={sections}
        relatedLink={{ href: "/terms/", label: "Read Terms of Use" }}
      />
    </>
  )
}
