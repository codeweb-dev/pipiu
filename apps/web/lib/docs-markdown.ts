import {
  getDocPage,
  type DocBlock,
  type DocInline,
  type DocLinkItem,
  type DocSectionBlock,
} from "./docs-content.ts"
import { flatDocItems, type DocPageId } from "./docs-navigation.ts"

export type DocSoundSummary = {
  id: string
  name: string
  category: string
  description: string
  defaults: {
    duration: number
  }
}

export function getDocMarkdownPath(pageId: DocPageId): string {
  return `/docs/${pageId}.md`
}

function resolveHref(
  href: string,
  external: boolean | undefined,
  docId: DocPageId | undefined,
  siteUrl: string | undefined,
): string {
  if (external) return href
  const path = docId ? `/docs/#${docId}` : href
  if (!siteUrl) return path
  try {
    return new URL(path, siteUrl).toString()
  } catch {
    return path
  }
}

function formatInlineCode(text: string): string {
  if (!text.includes("`")) return `\`${text}\``
  return `\`\` ${text} \`\``
}

function renderInline(node: DocInline, siteUrl: string | undefined): string {
  if (typeof node === "string") return node
  if (node.type === "code") return formatInlineCode(node.text)
  if (node.type === "term") return node.code ? formatInlineCode(node.text) : node.text
  if (node.type === "strong") {
    const inner =
      typeof node.content === "string" ? node.content : renderInlines(node.content, siteUrl)
    return `**${inner}**`
  }
  const resolved = resolveHref(node.href, node.external, node.docId, siteUrl)
  return `[${node.label}](${resolved})`
}

function renderInlines(nodes: readonly DocInline[], siteUrl: string | undefined): string {
  return nodes.map((node) => renderInline(node, siteUrl)).join("")
}

function escapeTableCell(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\r?\n/g, " ")
}

function renderLinks(items: readonly DocLinkItem[], siteUrl: string | undefined): string {
  if (items.length === 1) {
    const item = items[0]!
    return `[${item.label}](${resolveHref(item.href, item.external, item.docId, siteUrl)})`
  }
  return items
    .map(
      (item) => `- [${item.label}](${resolveHref(item.href, item.external, item.docId, siteUrl)})`,
    )
    .join("\n")
}

function renderCodeBlock(language: string, code: string): string {
  const fence = code.includes("```") ? "````" : "```"
  const lang = language === "text" ? "" : language
  return `${fence}${lang}\n${code.trimEnd()}\n${fence}`
}

function renderSectionBlock(block: DocSectionBlock, siteUrl: string | undefined): string {
  switch (block.type) {
    case "paragraph":
      return renderInlines(block.content, siteUrl)
    case "list":
      return block.items.map((item) => `- ${renderInlines(item, siteUrl)}`).join("\n")
    case "code":
      return renderCodeBlock(block.language, block.code)
    case "code-tabs":
      return block.tabs
        .map((tab) => `### ${tab.label}\n\n${renderCodeBlock(tab.language, tab.code)}`)
        .join("\n\n")
    case "table": {
      const header = `| ${escapeTableCell(block.columns[0])} | ${escapeTableCell(block.columns[1])} |`
      const divider = "| --- | --- |"
      const rows = block.rows.map(
        ([col1, col2]) =>
          `| ${formatInlineCode(escapeTableCell(col1))} | ${escapeTableCell(col2)} |`,
      )
      return [header, divider, ...rows].join("\n")
    }
    case "links":
      return renderLinks(block.items, siteUrl)
    case "ai-prompt-card": {
      const guideUrl = resolveHref("/agents.md", false, undefined, siteUrl)
      return renderCodeBlock(
        "text",
        `Read ${guideUrl} and follow its instructions to install Pipiu and integrate spatial interaction sounds throughout this project.`,
      )
    }
  }
}

function renderSoundCatalogTable(sounds: readonly DocSoundSummary[]): string {
  const header = "| ID | Name | Category | Default Duration | Description |"
  const divider = "| --- | --- | --- | --- | --- |"
  const rows = sounds.map(
    (sound) =>
      `| ${formatInlineCode(escapeTableCell(sound.id))} | ${escapeTableCell(sound.name)} | ${escapeTableCell(sound.category)} | ${sound.defaults.duration} ms | ${escapeTableCell(sound.description)} |`,
  )
  return `## All 24 sounds\n\n${[header, divider, ...rows].join("\n")}`
}

function renderBlock(
  block: DocBlock,
  siteUrl: string | undefined,
  sounds: readonly DocSoundSummary[] | undefined,
): string | null {
  switch (block.type) {
    case "demo":
      if (block.id === "sound-library" && sounds && sounds.length > 0) {
        return renderSoundCatalogTable(sounds)
      }
      return null
    case "section": {
      const parts = block.blocks
        .map((inner) => renderSectionBlock(inner, siteUrl))
        .filter((part) => part.length > 0)
      return [`## ${block.heading}`, ...parts].join("\n\n")
    }
    case "links":
      return renderLinks(block.items, siteUrl)
  }
}

export function renderDocPageMarkdown(
  pageId: DocPageId,
  options?: {
    siteUrl?: string
    sounds?: readonly DocSoundSummary[]
  },
): string {
  const page = getDocPage(pageId)
  const meta = flatDocItems.find((item) => item.id === page.id)
  const siteUrl = options?.siteUrl
  const sections: string[] = [`# ${page.title}`]

  if (meta) {
    sections.push(`> Section: ${meta.groupLabel}`)
  }

  const description = renderInlines(page.description, siteUrl)
  if (description) {
    sections.push(description)
  }

  for (const block of page.blocks) {
    const rendered = renderBlock(block, siteUrl, options?.sounds)
    if (rendered) sections.push(rendered)
  }

  return `${sections
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd()}\n`
}
