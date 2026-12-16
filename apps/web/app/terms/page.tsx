import { JsonLd } from "../../components/json-ld"
import {
  LegalDocument,
  LegalExternalLink,
  type LegalSection,
} from "../../components/legal-document"
import { SITE_GITHUB_URL, createPageMetadata } from "../../lib/site"
import { buildBreadcrumbJsonLd } from "../../lib/structured-data"

export const metadata = createPageMetadata({
  title: "Terms of Use",
  description:
    "Terms governing use of the Pipiu website, MIT-licensed sound library code, synthesized UI sounds, and website brand/visual assets.",
  path: "/terms/",
})

const summary = [
  "Pipiu is an open-source UI sound library (not an animated icon library). Its sound engine, framework adapters, and technical documentation are licensed under the MIT License (Copyright (c) 2026 Pipiu contributors).",
  "You may use, modify, and include sounds exported from Pipiu in personal and commercial projects such as apps, websites, games, videos, and prototypes.",
  "Terms for standalone sound packs, resale of raw audio files, and audio attribution remain pending owner confirmation before release.",
  "Website-specific visual assets (including the Pipiu name, wordmark, sound mark icon, favicon, social graphics, and the 24 custom animated icons used on the website to demonstrate each sound) are excluded from public icon distribution; formal exclusion terms remain pending owner confirmation.",
] as const

const sections: readonly LegalSection[] = [
  {
    id: "purpose",
    title: "Purpose and services",
    content: (
      <>
        <p>
          Pipiu is a web application and open-source TypeScript UI sound library offering 24
          procedurally synthesized sounds and native Web Audio spatialization for developers and
          designers. On the website, animated sound icons visually demonstrate each cue alongside
          browser auditions, Playground parameter customization, integration code snippets, and
          local WAV export.
        </p>
        <p>
          By accessing or using the Pipiu website, software, or exported audio, you agree to these
          Terms of Use. No user account or registration is required.
        </p>
      </>
    ),
  },
  {
    id: "code-license",
    title: "Source code license",
    content: (
      <>
        <p>
          Pipiu&apos;s reusable sound library source code (including the core audio engine,
          framework adapters, and accompanying technical documentation) is licensed under the{" "}
          <strong className="font-semibold text-foreground">MIT License</strong> (
          <code>Copyright (c) 2026 Pipiu contributors</code>, subject to final release notice
          confirmation). Under the MIT License, you may use, copy, modify, merge, publish,
          distribute, sublicense, and sell copies of the software, provided that the copyright
          notice and MIT permission notice are included in all copies or substantial portions of the
          software.
        </p>
        <p>
          Third-party dependencies retain their own licenses. The website self-hosts the{" "}
          <strong className="font-semibold text-foreground">Geist</strong> and{" "}
          <strong className="font-semibold text-foreground">IBM Plex Mono</strong> typefaces
          unmodified under the SIL Open Font License 1.1 (with &ldquo;Plex&rdquo; as a reserved font
          name); their respective license notices are preserved alongside the font files.
        </p>
      </>
    ),
  },
  {
    id: "sound-licensing",
    title: "Sound licensing and permitted use",
    content: (
      <>
        <p>
          Permissions for exported audio output are kept distinct from the MIT source code grant in{" "}
          <code>docs/LICENSING.md</code>:
        </p>
        <ul className="grid list-disc gap-2 pl-5">
          <li>
            <strong className="font-semibold text-foreground">
              Personal and commercial projects:
            </strong>{" "}
            You may use, edit, and include sounds exported from Pipiu in personal and commercial
            projects, including applications, websites, games, videos, and prototypes, and you may
            distribute those sounds as part of your projects.
          </li>
          <li>
            <strong className="font-semibold text-foreground">Modification:</strong> You may adjust
            synthesis settings (such as pitch, duration, envelope, waveform, and spatial position)
            in Pipiu or edit exported WAV files to fit your project.
          </li>
          <li>
            <strong className="font-semibold text-foreground">
              Redistribution and attribution:
            </strong>{" "}
            If you distribute Pipiu&apos;s source code, synthesis engine, or sound preset modules,
            the MIT License copyright and permission notice still applies to that code. Separate
            terms for standalone sound packs, resale or redistribution of raw audio files on their
            own, and any attribution requirements for exported audio remain pending owner
            confirmation prior to public release. Until those terms are finalized, do not resell or
            redistribute raw Pipiu audio files as standalone assets or sound libraries without
            permission.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "intellectual-property",
    title: "Intellectual property, brand, and website visual assets",
    content: (
      <>
        <p>
          Pipiu distributes reusable sound software, not an animated icon library. The MIT License
          applies to Pipiu&apos;s reusable sound library code and technical documentation; it does
          not grant trademark rights to the Pipiu name, custom wordmark, primary brand logo, sound
          mark icon, favicon, or social sharing images, nor does it imply endorsement by Pipiu or
          its creator.
        </p>
        <p>
          The 24 custom animated SVG sound icons displayed on the Pipiu website are internal
          website-specific visual assets used solely to demonstrate each sound. They are not
          published as an open-source icon package, and formal repository exclusion wording for
          website-specific visual assets remains pending owner confirmation before release. Do not
          redistribute, adapt, or reuse Pipiu&apos;s brand assets or website-specific animated icons
          as another product&apos;s icon set or identity without permission from the project owner.
        </p>
      </>
    ),
  },
  {
    id: "availability",
    title: "Service availability",
    content: (
      <>
        <p>
          The Pipiu website, sound presets, APIs, and documentation are provided on an &ldquo;as
          available&rdquo; basis. Features, presets, or availability may be updated, suspended, or
          discontinued at any time without prior notice.
        </p>
        <p>
          Browser audio previews, waveform rendering, and WAV exports rely on standard Web Audio API
          support (<code>AudioContext</code> and <code>OfflineAudioContext</code>) and your
          browser&apos;s audio playback permissions.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Disclaimer and limitation of liability",
    content: (
      <p>
        Consistent with the MIT License, the Pipiu website, software, documentation, and sounds are
        provided &ldquo;AS IS&rdquo;, without warranty of any kind, express or implied, including
        but not limited to the warranties of merchantability, fitness for a particular purpose, and
        noninfringement. To the fullest extent permitted by applicable law, in no event shall the
        authors or copyright holders be liable for any claim, damages, or other liability, whether
        in an action of contract, tort, or otherwise, arising from, out of, or in connection with
        the website, software, or sounds.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    content: (
      <p>
        These Terms of Use may be updated as Pipiu evolves or as remaining distribution,
        attribution, and brand terms are finalized for public release. When changes are made, the
        &ldquo;Last updated&rdquo; date at the top of this page will be revised. Continued use of
        the website after an update indicates acceptance of the revised terms.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    content: (
      <p>
        For questions about these Terms of Use, licensing, or brand asset permissions, please reach
        out through the{" "}
        <LegalExternalLink href={SITE_GITHUB_URL}>Pipiu GitHub repository</LegalExternalLink>.
      </p>
    ),
  },
]

export default function TermsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Terms of Use", path: "/terms/" },
        ])}
      />
      <LegalDocument
        title="Terms of Use"
        updatedLabel="December 16, 2026"
        updatedDateTime="2026-12-16"
        intro="These Terms of Use explain how you may use the Pipiu website, open-source code, synthesized UI sounds, and brand assets."
        summary={summary}
        sections={sections}
        relatedLink={{ href: "/privacy/", label: "Read Privacy Policy" }}
      />
    </>
  )
}
