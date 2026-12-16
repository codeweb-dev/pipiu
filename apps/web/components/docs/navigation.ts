export type DocPageId =
  | "introduction"
  | "installation"
  | "quick-start"
  | "react"
  | "nextjs"
  | "vue"
  | "nuxt"
  | "javascript"
  | "typescript"
  | "no-build-step"
  | "sound-library"
  | "playback"
  | "spatial-audio"
  | "customization"
  | "global-preferences"
  | "wav-export"
  | "icons-installation"
  | "icons-usage"
  | "icons-animations"
  | "icons-customization"
  | "sound-synchronization"
  | "api-reference"
  | "typescript-types"
  | "browser-compatibility"
  | "troubleshooting"
  | "license"
  | "contributing"
  | "changelog"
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
      { id: "typescript", label: "TypeScript" },
      { id: "no-build-step", label: "No Build Step" },
    ],
  },
  {
    id: "audio",
    label: "Audio",
    items: [
      { id: "sound-library", label: "Sound Library" },
      { id: "playback", label: "Playback" },
      { id: "spatial-audio", label: "Spatial Audio" },
      { id: "customization", label: "Customization" },
      { id: "global-preferences", label: "Global Preferences" },
      { id: "wav-export", label: "WAV Export" },
    ],
  },
  {
    id: "animated-icons",
    label: "Animated Icons",
    items: [
      { id: "icons-installation", label: "Installation" },
      { id: "icons-usage", label: "Usage" },
      { id: "icons-animations", label: "Animation" },
      { id: "icons-customization", label: "Customization" },
      { id: "sound-synchronization", label: "Sound Synchronization" },
    ],
  },
  {
    id: "reference",
    label: "Reference",
    items: [
      { id: "api-reference", label: "API Reference" },
      { id: "typescript-types", label: "TypeScript Types" },
      { id: "browser-compatibility", label: "Browser Compatibility" },
      { id: "troubleshooting", label: "Troubleshooting" },
    ],
  },
  {
    id: "project",
    label: "Project",
    items: [
      { id: "license", label: "License" },
      { id: "contributing", label: "Contributing" },
      { id: "changelog", label: "Changelog" },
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
  options: "playback",
  "playback-controls": "playback",
  variants: "wav-export",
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
