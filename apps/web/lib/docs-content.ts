import type { DocPageId } from "./docs-navigation.ts"
import { audioPages } from "./docs/audio.ts"
import { reactFrameworkPages } from "./docs/frameworks-react.ts"
import { vueFrameworkPages } from "./docs/frameworks-vue.ts"
import { webFrameworkPages } from "./docs/frameworks-web.ts"
import { gettingStartedPages } from "./docs/getting-started.ts"
import { guidePages } from "./docs/guides.ts"
import { projectPages } from "./docs/project.ts"
import { referencePages } from "./docs/reference.ts"
import type { DocPageDefinition } from "./docs/types.ts"

export {
  code,
  docLink,
  extLink,
  extractInlineText,
  getPageToc,
  getSectionSlug,
  normalizeTableRow,
  strong,
  term,
} from "./docs/types.ts"
export type {
  DocBlock,
  DocCodeTabItem,
  DocDemoId,
  DocInline,
  DocLinkItem,
  DocPageDefinition,
  DocSectionBlock,
  DocTableRow,
  DocTocItem,
} from "./docs/types.ts"

export const docPages: Record<DocPageId, DocPageDefinition> = {
  ...gettingStartedPages,
  ...reactFrameworkPages,
  ...vueFrameworkPages,
  ...webFrameworkPages,
  ...audioPages,
  ...guidePages,
  ...referencePages,
  ...projectPages,
}

export function getDocPage(id: DocPageId): DocPageDefinition {
  return docPages[id] ?? docPages.introduction
}
