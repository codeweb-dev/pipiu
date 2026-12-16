export type DocPageId =
  | "introduction"
  | "installation"
  | "quick-start"
  | "react"
  | "nextjs"
  | "vue"
  | "nuxt"
  | "javascript"
  | "no-build-step"
  | "sound-library"
  | "spatial-audio"
  | "customization"
  | "playback-controls"
  | "icons-usage"
  | "icons-animations"
  | "sound-synchronization"
  | "api-reference"
  | "license"
  | "github"

export type DocItem = {
  id: DocPageId
  label: string
}

export type DocGroup = {
  id: string
  label: string
  items: readonly DocItem[]
}

export const docGroups: readonly DocGroup[] = [
  {
    id: "getting-started",
    label: "Getting Started",
    items: [
      { id: "introduction", label: "Introduction" },
      { id: "installation", label: "Installation" },
      { id: "quick-start", label: "Quick Start" },
    ],
  },
  {
    id: "frameworks",
    label: "Frameworks",
    items: [
      { id: "react", label: "React" },
      { id: "nextjs", label: "Next.js" },
      { id: "vue", label: "Vue" },
      { id: "nuxt", label: "Nuxt" },
      { id: "javascript", label: "JavaScript" },
      { id: "no-build-step", label: "No Build Step" },
    ],
  },
  {
    id: "audio",
    label: "Audio",
    items: [
      { id: "sound-library", label: "Sound Library" },
      { id: "spatial-audio", label: "Spatial Audio" },
      { id: "customization", label: "Customization" },
      { id: "playback-controls", label: "Playback Controls" },
    ],
  },
  {
    id: "animated-icons",
    label: "Animated Icons",
    items: [
      { id: "icons-usage", label: "Usage" },
      { id: "icons-animations", label: "Animations" },
      { id: "sound-synchronization", label: "Sound Synchronization" },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    items: [
      { id: "api-reference", label: "API Reference" },
      { id: "license", label: "License" },
      { id: "github", label: "GitHub" },
    ],
  },
] as const

export const flatDocItems: readonly (DocItem & { groupLabel: string; groupId: string })[] =
  docGroups.flatMap((group) =>
    group.items.map((item) => ({
      ...item,
      groupLabel: group.label,
      groupId: group.id,
    })),
  )

const legacyHashAliases: Record<string, DocPageId> = {
  overview: "introduction",
  install: "installation",
  quick: "quick-start",
  catalogue: "sound-library",
  options: "playback-controls",
  variants: "customization",
  results: "api-reference",
  access: "introduction",
}

const validIds = new Set<string>(flatDocItems.map((item) => item.id))

export function resolveDocPageId(rawHash: string): DocPageId {
  const normalized = rawHash.replace(/^#/, "").trim().toLowerCase()
  if (validIds.has(normalized)) return normalized as DocPageId
  if (normalized in legacyHashAliases) return legacyHashAliases[normalized]!
  return "introduction"
}
