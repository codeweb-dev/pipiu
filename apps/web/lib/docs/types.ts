import { slugifyDocHeading, type DocPageId } from "../docs-navigation.ts"

export type DocInline =
  | string
  | { type: "code"; text: string }
  | { type: "term"; text: string; tooltip: string; code?: boolean }
  | { type: "strong"; content: string | readonly DocInline[] }
  | {
      type: "link"
      label: string
      href: string
      external?: boolean
      docId?: DocPageId
      sectionId?: string
    }

export type DocLinkItem = {
  label: string
  href: string
  external?: boolean
  rawFile?: boolean
  docId?: DocPageId
  sectionId?: string
  emphasized?: boolean
  arrow?: "right" | "up-right"
  useSoundLink?: boolean
}

export type DocDemoId =
  | "intro-quick"
  | "quick-start"
  | "react"
  | "nextjs"
  | "vue"
  | "nuxt"
  | "javascript"
  | "no-build-step"
  | "sound-library"
  | "playback"
  | "spatial-audio"
  | "customization"
  | "real-world-examples"

export type DocCodeTabItem = {
  id: string
  label: string
  language: string
  code: string
  filename?: string
  highlightLines?: readonly number[]
}

export type DocTableRow =
  | readonly [string, string]
  | readonly [string, string, string]
  | {
      cells: readonly string[]
      tooltip?: string
    }

export type DocSectionBlock =
  | { type: "paragraph"; content: readonly DocInline[] }
  | { type: "list"; items: readonly (readonly DocInline[])[]; gap?: "normal" | "relaxed" }
  | { type: "install"; packages: readonly string[]; label?: string }
  | {
      type: "code"
      title: string
      language: string
      code: string
      label?: string
      highlightLines?: readonly number[]
    }
  | {
      type: "code-tabs"
      ariaLabel: string
      tabs: readonly DocCodeTabItem[]
    }
  | {
      type: "callout"
      tone?: "note" | "tip" | "warning"
      title: string
      content: readonly DocInline[]
    }
  | {
      type: "table"
      caption: string
      columns: readonly string[]
      rows: readonly DocTableRow[]
      /** Column indices rendered in Geist Mono. Defaults to `[0]`. */
      codeColumns?: readonly number[]
    }
  | { type: "links"; items: readonly DocLinkItem[]; topPadding?: boolean }
  | { type: "ai-prompt-card" }

export type DocBlock =
  | { type: "demo"; id: DocDemoId }
  | {
      type: "section"
      id?: string
      heading: string
      headingTooltip?: string
      blocks: readonly DocSectionBlock[]
    }
  | { type: "links"; items: readonly DocLinkItem[] }

export type DocPageDefinition = {
  id: DocPageId
  title: string
  description: readonly DocInline[]
  keywords?: readonly string[]
  blocks: readonly DocBlock[]
}

export type DocTocItem = {
  id: string
  heading: string
}

export const code = (text: string): DocInline => ({ type: "code", text })

export const term = (text: string, tooltip: string, isCode = false): DocInline => ({
  type: "term",
  text,
  tooltip,
  ...(isCode ? { code: true } : {}),
})

export const strong = (content: string | readonly DocInline[]): DocInline => ({
  type: "strong",
  content,
})

export const docLink = (label: string, docId: DocPageId, sectionId?: string): DocInline => ({
  type: "link",
  label,
  href: sectionId ? `/docs/#${docId}/${sectionId}` : `/docs/#${docId}`,
  docId,
  ...(sectionId ? { sectionId } : {}),
})

export const extLink = (label: string, href: string): DocInline => ({
  type: "link",
  label,
  href,
  external: true,
})

export function normalizeTableRow(
  row: DocTableRow,
  columnCount: number,
): { cells: readonly string[]; tooltip?: string } {
  if (Array.isArray(row)) {
    if (columnCount === 2 && row.length === 3) {
      return { cells: [row[0]!, row[1]!], tooltip: row[2] }
    }
    return { cells: row as readonly string[] }
  }
  return row as { cells: readonly string[]; tooltip?: string }
}

export function getSectionSlug(section: Extract<DocBlock, { type: "section" }>): string {
  return section.id ?? slugifyDocHeading(section.heading)
}

export function getPageToc(page: DocPageDefinition): readonly DocTocItem[] {
  const seen = new Map<string, number>()
  const items: DocTocItem[] = []

  for (const block of page.blocks) {
    if (block.type !== "section") continue
    const base = getSectionSlug(block)
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    const id = count === 0 ? base : `${base}-${count + 1}`
    items.push({ id, heading: block.heading })
  }

  return items
}

export function extractInlineText(nodes: readonly DocInline[]): string {
  return nodes
    .map((node) => {
      if (typeof node === "string") return node
      if (node.type === "code" || node.type === "term") return node.text
      if (node.type === "strong") {
        return typeof node.content === "string" ? node.content : extractInlineText(node.content)
      }
      return node.label
    })
    .join("")
}
