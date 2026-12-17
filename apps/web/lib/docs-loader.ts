import type { DocPageId } from "./docs-navigation"
import { introductionPage } from "./docs/introduction"
import type { DocPageDefinition } from "./docs/types"

type GroupKey =
  | "getting-started"
  | "frameworks-react"
  | "frameworks-vue"
  | "frameworks-web"
  | "audio"
  | "guides"
  | "reference"
  | "project"

const pageGroupMap: Record<DocPageId, GroupKey> = {
  introduction: "getting-started",
  installation: "getting-started",
  "quick-start": "getting-started",
  "ai-integration": "getting-started",
  react: "frameworks-react",
  nextjs: "frameworks-react",
  vue: "frameworks-vue",
  nuxt: "frameworks-vue",
  javascript: "frameworks-web",
  typescript: "frameworks-web",
  "no-build-step": "frameworks-web",
  "sound-library": "audio",
  playback: "audio",
  "spatial-audio": "audio",
  customization: "audio",
  "global-preferences": "audio",
  "wav-export": "audio",
  examples: "guides",
  "api-reference": "reference",
  "typescript-types": "reference",
  "browser-compatibility": "reference",
  troubleshooting: "reference",
  license: "project",
  contributing: "project",
  changelog: "project",
  github: "project",
}

const loadedPages = new Map<DocPageId, DocPageDefinition>([["introduction", introductionPage]])
const pendingGroups = new Map<GroupKey, Promise<void>>()

async function fetchGroup(group: GroupKey): Promise<Record<string, DocPageDefinition>> {
  switch (group) {
    case "getting-started":
      return (await import("./docs/getting-started")).gettingStartedPages
    case "frameworks-react":
      return (await import("./docs/frameworks-react")).reactFrameworkPages
    case "frameworks-vue":
      return (await import("./docs/frameworks-vue")).vueFrameworkPages
    case "frameworks-web":
      return (await import("./docs/frameworks-web")).webFrameworkPages
    case "audio":
      return (await import("./docs/audio")).audioPages
    case "guides":
      return (await import("./docs/guides")).guidePages
    case "reference":
      return (await import("./docs/reference")).referencePages
    case "project":
      return (await import("./docs/project")).projectPages
  }
}

export function getLoadedDocPage(id: DocPageId): DocPageDefinition | undefined {
  return loadedPages.get(id)
}

export function loadDocPage(id: DocPageId): Promise<DocPageDefinition> {
  const cached = loadedPages.get(id)
  if (cached) return Promise.resolve(cached)

  const group = pageGroupMap[id]
  let task = pendingGroups.get(group)
  if (!task) {
    task = fetchGroup(group)
      .then((pages) => {
        for (const [pageId, definition] of Object.entries(pages)) {
          loadedPages.set(pageId as DocPageId, definition)
        }
      })
      .finally(() => {
        pendingGroups.delete(group)
      })
    pendingGroups.set(group, task)
  }

  return task.then(() => loadedPages.get(id) ?? introductionPage)
}

export function prefetchDocPage(id: DocPageId): void {
  if (loadedPages.has(id)) return
  void loadDocPage(id).catch(() => {})
}
