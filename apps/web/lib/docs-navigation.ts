export type DocPageId =
  | "introduction"
  | "installation"
  | "quick-start"
  | "ai-integration"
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
  | "examples"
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
      { id: "ai-integration", label: "AI Integration" },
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
    id: "guides",
    label: "Guides",
    items: [{ id: "examples", label: "Real-World Examples" }],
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
  agents: "ai-integration",
  "real-world-examples": "examples",
  patterns: "examples",
  recipes: "examples",
  "use-cases": "examples",
}

const validIds = new Set<string>(flatDocItems.map((item) => item.id))

export function slugifyDocHeading(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function resolveDocPageId(rawHash: string): DocPageId {
  const withoutHash = rawHash.replace(/^#/, "").trim()
  const [pagePart = ""] = withoutHash.split("/")
  const normalized = pagePart.trim().toLowerCase()
  if (validIds.has(normalized)) return normalized as DocPageId
  if (normalized in legacyHashAliases) return legacyHashAliases[normalized]!
  return "introduction"
}

export function parseDocHash(rawHash: string): { pageId: DocPageId; sectionId?: string } {
  const withoutHash = rawHash.replace(/^#/, "").trim()
  const [pagePart = "", sectionPart] = withoutHash.split("/")
  const pageId = resolveDocPageId(pagePart)
  const cleanSection = sectionPart?.trim().toLowerCase()
  return cleanSection ? { pageId, sectionId: cleanSection } : { pageId }
}

export function formatDocHash(pageId: DocPageId, sectionId?: string): string {
  return sectionId ? `#${pageId}/${sectionId}` : `#${pageId}`
}

export const DOCS_NAVIGATE_EVENT = "pipiu:docs-navigate"

export type DocsNavigateDetail = {
  pageId: DocPageId
  sectionId?: string
  clearHash?: boolean
}

export function dispatchDocsNavigate(detail: DocsNavigateDetail): void {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent<DocsNavigateDetail>(DOCS_NAVIGATE_EVENT, { detail }))
}
