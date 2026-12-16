import type { SoundId } from "pipiu"
import { SITE_CREATOR, SITE_CREATOR_URL } from "./site"

/**
 * Structured blog articles powering `/blog/` and `/blog/[slug]/`.
 *
 * To publish a new article:
 * 1. Prepend a new `BlogPost` object to the `blogPosts` array below (newest first).
 * 2. Use a unique kebab-case `slug` (serves as `/blog/<slug>/`).
 * 3. Keep `blocks` composed of paragraphs, headings, lists, code cards, callouts, and sound audition groups.
 * 4. Ensure every `SoundId` referenced in `sounds` blocks or `featuredSounds` exists in `pipiu`'s catalog.
 */

export type BlogTopic = "Sound Design" | "Spatial Audio" | "Accessibility" | "Engineering"

export type BlogListItem = {
  title?: string
  text: string
  code?: string
}

export type BlogBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; id: string; text: string }
  | { type: "list"; ordered?: boolean; items: readonly BlogListItem[] }
  | { type: "code"; title: string; code: string; label?: string }
  | { type: "callout"; title: string; text: string }
  | {
      type: "sounds"
      title: string
      description?: string
      soundIds: readonly SoundId[]
    }

export type BlogPost = {
  slug: string
  title: string
  excerpt: string
  date: string
  dateLabel: string
  readingTime: string
  topic: BlogTopic
  author: {
    name: string
    url: string
  }
  featuredSounds?: readonly SoundId[]
  blocks: readonly BlogBlock[]
}

export const blogPosts: readonly BlogPost[] = [
  {
    slug: "why-we-synthesize-ui-sounds-with-web-audio",
    title: "Why Pipiu synthesizes every UI sound from scratch",
    excerpt:
      "How procedural Web Audio synthesis replaces static MP3 packs with zero-asset cues you can pitch, shape, and export offline.",
    date: "2026-12-17",
    dateLabel: "December 17, 2026",
    readingTime: "4 min read",
    topic: "Sound Design",
    author: {
      name: SITE_CREATOR,
      url: SITE_CREATOR_URL,
    },
    featuredSounds: ["click", "tap", "pop", "bubble"],
    blocks: [
      {
        type: "paragraph",
        text: "Most web applications treat interface sound as an afterthought: drop a few downloaded MP3 clips into a public folder, trigger an HTMLAudioElement on click, and hope they decode fast enough on mobile.",
      },
      {
        type: "paragraph",
        text: "That approach breaks down quickly for real UI work. Network fetches add latency on first interaction, static files cannot adapt to hover states or pitch shifts without sounding smeared, and shipping two dozen audio files bloats bundle budgets.",
      },
      {
        type: "heading",
        id: "procedural-recipes",
        text: "Recipes instead of recordings",
      },
      {
        type: "paragraph",
        text: "Every Pipiu preset is a small deterministic recipe built from Web Audio primitives: oscillators, white/pink/brown colored noise buffers, bandpass and lowpass filter sweeps, and multi-step amplitude curves.",
      },
      {
        type: "list",
        items: [
          {
            title: "Zero external audio files",
            text: "Each sound is computed directly in the browser with no CDN requests, decoding stalls, or sample asset paths.",
          },
          {
            title: "Continuous runtime shaping",
            text: "Adjust pitch, duration, ADSR envelope, and waveform cleanly at call time or per preset.",
          },
          {
            title: "Tree-shakeable modules",
            text: "Import the full engine or a single cue module when bundle size is tight.",
            code: "pipiu/sounds/bubble",
          },
        ],
      },
      {
        type: "sounds",
        title: "Audition tactile synthesis cues",
        description:
          "Compare four Interaction and Delight cues synthesized live in Web Audio on each tap.",
        soundIds: ["click", "tap", "pop", "bubble"],
      },
      {
        type: "heading",
        id: "shared-scheduler",
        text: "One scheduler for live playback and WAV export",
      },
      {
        type: "paragraph",
        text: "Live browser triggers and offline exports run through the exact same scheduling math. Tweaks you test with pipiu.play() or in Playground export identically to 16-bit PCM WAV at 44.1 kHz or 48 kHz.",
      },
      {
        type: "code",
        title: "Play live and export the same recipe",
        label: "Synthesize and export WAV example",
        code: `import { exportWav, pipiu } from "pipiu"

await pipiu.play("bubble", { pitch: 1.1 })

// Render the exact same cue offline as 16-bit PCM WAV
const wavBuffer = await exportWav("bubble", { pitch: 1.1 }, 44100)`,
      },
      {
        type: "callout",
        title: "Icons stay separate from sounds",
        text: "Pipiu focuses strictly on UI sound synthesis. Pair any cue with your existing buttons, custom SVGs, or preferred icon set.",
      },
    ],
  },
  {
    slug: "native-spatial-audio-for-everyday-interfaces",
    title: "Native spatial audio for everyday interfaces",
    excerpt:
      "Using Web Audio HRTF panning, subtle room intimacy, and pointer coordinates so interface cues sound anchored to where people act.",
    date: "2026-12-16",
    dateLabel: "December 16, 2026",
    readingTime: "5 min read",
    topic: "Spatial Audio",
    author: {
      name: SITE_CREATOR,
      url: SITE_CREATOR_URL,
    },
    featuredSounds: ["swipe", "toggle-on", "toggle-off", "notification"],
    blocks: [
      {
        type: "paragraph",
        text: "On wide monitors and laptops, every UI sound traditionally plays dead-center between both ears. Even when a user toggles a switch in the top-right corner or swipes a drawer on the left edge, the sound floats in the middle of the head.",
      },
      {
        type: "paragraph",
        text: "Pipiu enables spatial audio by default so cues sit gently inside a natural front soundstage instead of feeling flat or overly theatrical.",
      },
      {
        type: "heading",
        id: "hrtf-and-fallbacks",
        text: "HRTF panning with automatic fallbacks",
      },
      {
        type: "paragraph",
        text: "When available, Pipiu routes cues through a Web Audio PannerNode configured for HRTF panning, constrained to a subtle ±68° front azimuth, paired with per-preset room intimacy and gentle distance air absorption.",
      },
      {
        type: "list",
        items: [
          {
            title: "Primary stage",
            text: "Web Audio PannerNode with panningModel set to HRTF for natural left/right and elevation cues.",
          },
          {
            title: "Automatic fallbacks",
            text: "Gracefully steps down to StereoPannerNode, an equal-power stereo matrix, or distance-gain attenuation when an environment omits HRTF nodes.",
          },
          {
            title: "Stereo WAV output",
            text: "Offline exports preserve 2-channel spatial rendering when spatial options are active.",
          },
        ],
      },
      {
        type: "sounds",
        title: "Audition directional and state cues",
        description:
          "Tap each button across the row to hear the subtle pointer-driven stereo shift.",
        soundIds: ["swipe", "toggle-on", "toggle-off", "notification"],
      },
      {
        type: "heading",
        id: "interaction-coordinates",
        text: "Anchoring sound to pointer and element coordinates",
      },
      {
        type: "paragraph",
        text: "Passing spatialFromInteraction(event) or spatialFromElement(element) maps the control's viewport position into bounded spatial coordinates without manual math.",
      },
      {
        type: "code",
        title: "Anchor a cue to a pointer or keyboard interaction",
        label: "Spatial interaction example",
        code: `import { pipiu, spatialFromInteraction } from "pipiu"

button.addEventListener("click", (event) => {
  void pipiu.play("toggle-on", {
    spatial: spatialFromInteraction(event),
  })
})`,
      },
    ],
  },
  {
    slug: "designing-accessible-ui-sound-systems",
    title: "Designing UI sound systems that stay quiet and accessible",
    excerpt:
      "Practical rules for lazy gesture-gated Web Audio unlock, loudness hierarchy, voice caps, and user mute controls.",
    date: "2026-12-15",
    dateLabel: "December 15, 2026",
    readingTime: "4 min read",
    topic: "Accessibility",
    author: {
      name: SITE_CREATOR,
      url: SITE_CREATOR_URL,
    },
    featuredSounds: ["hover", "click", "success", "achievement"],
    blocks: [
      {
        type: "paragraph",
        text: "Good interface audio is easy to miss until you turn it off. When UI sounds feel loud, repetitive, or start playing unexpectedly, visitors mute the tab immediately.",
      },
      {
        type: "paragraph",
        text: "Pipiu bakes restraint into the engine defaults and pairs every cue with visual and semantic feedback so no essential information ever depends on hearing a sound.",
      },
      {
        type: "heading",
        id: "gesture-gated-unlock",
        text: "Never wake audio before a user gesture",
      },
      {
        type: "paragraph",
        text: "Importing pipiu or rendering components on the server never touches AudioContext, window, or localStorage. Audio initialization happens lazily only inside an explicit user interaction.",
      },
      {
        type: "list",
        items: [
          {
            title: "Perceived loudness tiers",
            text: "Frequent controls like hover and click stay quieter than meaningful confirmations like success and achievement.",
          },
          {
            title: "Voice caps and replacement",
            text: "Short cues replace overlapping triggers by default, and ultra-frequent cues such as hover enforce maxVoices: 1 with cooldowns.",
          },
          {
            title: "Redundant visual states",
            text: "Always pair sounds with clear text, focus rings, ARIA status announcements, or state changes for muted and assistive-technology users.",
          },
        ],
      },
      {
        type: "sounds",
        title: "Compare quiet controls against reward cues",
        description:
          "Listen to the gain balance between high-frequency micro-interactions and completion feedback.",
        soundIds: ["hover", "click", "success", "achievement"],
      },
      {
        type: "heading",
        id: "user-controls",
        text: "Always offer an immediate mute toggle",
      },
      {
        type: "paragraph",
        text: "Use usePipiuControls() in React or setMuted() in core so people can silence audio globally at any time without breaking UI interactions.",
      },
      {
        type: "code",
        title: "Global mute control with @pipiu/react",
        label: "React mute toggle example",
        code: `import { usePipiuControls } from "@pipiu/react"

export function SoundPreferenceButton() {
  const { muted, toggleMute } = usePipiuControls()

  return (
    <button type="button" aria-pressed={!muted} onClick={() => toggleMute()}>
      {muted ? "Sound off" : "Sound on"}
    </button>
  )
}`,
      },
    ],
  },
] as const

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug)
}

export function getBlogTopics(posts: readonly BlogPost[]): BlogTopic[] {
  const seen = new Set<BlogTopic>()
  for (const post of posts) {
    seen.add(post.topic)
  }
  return Array.from(seen)
}

export function getAdjacentBlogPosts(slug: string): {
  previous?: BlogPost
  next?: BlogPost
} {
  const index = blogPosts.findIndex((post) => post.slug === slug)
  if (index === -1) return {}
  return {
    previous: index > 0 ? blogPosts[index - 1] : undefined,
    next: index < blogPosts.length - 1 ? blogPosts[index + 1] : undefined,
  }
}

export function countPostLiveCues(post: BlogPost): number {
  const seen = new Set<SoundId>()
  for (const block of post.blocks) {
    if (block.type === "sounds") {
      for (const soundId of block.soundIds) {
        seen.add(soundId)
      }
    }
  }
  return seen.size
}
