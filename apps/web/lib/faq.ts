export type FaqLink = {
  label: string
  href: string
}

export type FaqItem = {
  id: string
  question: string
  answer: string
  links?: readonly FaqLink[]
}

export const homeFaqItems: readonly FaqItem[] = [
  {
    id: "how-it-works",
    question: "What is Pipiu and how do the sounds work?",
    answer:
      "Pipiu is a free, open-source UI sound library with 24 procedurally synthesized cues across six categories. Every sound is generated mathematically in real time with the Web Audio API, so there are zero external MP3 or WAV files to bundle, host, or preload.",
    links: [{ label: "Browse all 24 sounds", href: "/sounds/" }],
  },
  {
    id: "sounds-only",
    question: "Does Pipiu include icons, or only UI sounds?",
    answer:
      "Pipiu provides UI sounds only, not an animated icon library. Pair Pipiu with any icon set, custom SVG, or interface component using its hooks, components, directives, or DOM helpers. The animated icons on this website are internal visual demos used solely to illustrate each sound.",
  },
  {
    id: "frameworks",
    question: "Which frameworks and runtimes are supported?",
    answer:
      "The core engine (@pipiu/core) has zero runtime dependencies and works in JavaScript, TypeScript, and no-build HTML (dist/browser/pipiu.mjs and dist/browser/pipiu.global.js). SSR-safe adapters for React (@pipiu/react), Next.js (@pipiu/next), Vue (@pipiu/vue), and Nuxt (@pipiu/nuxt) are prepared for the 0.1.0 public npm release alongside tree-shakeable single-sound imports (@pipiu/core/sounds/<id>).",
    links: [{ label: "Framework docs", href: "/docs/#react" }],
  },
  {
    id: "spatial-audio",
    question: "How does spatial audio work?",
    answer:
      "Spatial audio is enabled by default using native Web Audio HRTF PannerNode positioning, with automatic fallbacks to StereoPannerNode, equal-power stereo panning, and distance gain. Pass a click event or DOM element with spatialFromInteraction or spatialFromElement so cues pan naturally from where the user interacted.",
    links: [{ label: "Spatial audio guide", href: "/docs/#spatial-audio" }],
  },
  {
    id: "customization-wav",
    question: "Can I customize sounds and export WAV files?",
    answer:
      "Yes. Every preset supports pitch, duration, volume, ADSR envelope, waveform, filter, and 2D spatial controls. Offline rendering shares the same scheduler as live playback and exports 16-bit PCM WAV files at 44.1 kHz or 48 kHz in stereo spatial or mono.",
    links: [{ label: "Open Playground", href: "/playground/" }],
  },
  {
    id: "autoplay-accessibility",
    question: "How does Pipiu handle browser autoplay rules and accessibility?",
    answer:
      "Pipiu never initializes AudioContext or reads window or localStorage on module import, SSR, or page load. Audio unlocks lazily inside the user's first gesture, global mute and volume controls stay in sync, and sound is always designed as supplemental feedback rather than the only cue for essential state.",
  },
  {
    id: "licensing",
    question: "Can I use Pipiu and exported sounds in commercial projects?",
    answer:
      "Pipiu's sound library source code and technical documentation are under the MIT License, and exported audio files may be used and edited in personal and commercial projects. Brand assets, bundled fonts, and website-only animated icons remain private and carry separate terms; the five public sound packages are prepared for their 0.1.0 npm release pending publication confirmation.",
    links: [{ label: "License & permissions", href: "/terms/#code-license" }],
  },
]
