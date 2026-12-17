import {
  getDocPage,
  normalizeTableRow,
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

const PACKAGE_MANAGER_PREFIXES = [
  { id: "npm", prefix: "npm install" },
  { id: "pnpm", prefix: "pnpm add" },
  { id: "yarn", prefix: "yarn add" },
  { id: "bun", prefix: "bun add" },
] as const

export function getDocMarkdownPath(pageId: DocPageId): string {
  return `/docs/${pageId}.md`
}

function resolveHref(
  href: string,
  external: boolean | undefined,
  docId: DocPageId | undefined,
  sectionId: string | undefined,
  siteUrl: string | undefined,
): string {
  if (external) return href
  const path = docId ? (sectionId ? `/docs/#${docId}/${sectionId}` : `/docs/#${docId}`) : href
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
  const resolved = resolveHref(node.href, node.external, node.docId, node.sectionId, siteUrl)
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
    return `[${item.label}](${resolveHref(item.href, item.external, item.docId, item.sectionId, siteUrl)})`
  }
  return items
    .map(
      (item) =>
        `- [${item.label}](${resolveHref(item.href, item.external, item.docId, item.sectionId, siteUrl)})`,
    )
    .join("\n")
}

function renderCodeBlock(language: string, code: string): string {
  const fence = code.includes("```") ? "````" : "```"
  const lang = language === "text" ? "" : language
  return `${fence}${lang}\n${code.trimEnd()}\n${fence}`
}

function renderInstallBlock(packages: readonly string[], label?: string): string {
  const joined = packages.join(" ")
  const commands = PACKAGE_MANAGER_PREFIXES.map(
    (manager) => `# ${manager.id}\n${manager.prefix} ${joined}`,
  ).join("\n\n")
  const block = renderCodeBlock("sh", commands)
  return label ? `${label}:\n\n${block}` : block
}

function shouldShowCodeTitle(title: string): boolean {
  const lower = title.trim().toLowerCase()
  return lower.length > 0 && lower !== "terminal" && lower !== "workspace" && lower !== "code"
}

function renderSectionBlock(block: DocSectionBlock, siteUrl: string | undefined): string {
  switch (block.type) {
    case "paragraph":
      return renderInlines(block.content, siteUrl)
    case "list":
      return block.items.map((item) => `- ${renderInlines(item, siteUrl)}`).join("\n")
    case "install":
      return renderInstallBlock(block.packages, block.label)
    case "callout":
      return `> **${block.title}:** ${renderInlines(block.content, siteUrl)}`
    case "code": {
      const codeBlock = renderCodeBlock(block.language, block.code)
      return shouldShowCodeTitle(block.title)
        ? `**${formatInlineCode(block.title)}**\n\n${codeBlock}`
        : codeBlock
    }
    case "code-tabs":
      return block.tabs
        .map((tab) => {
          const heading = tab.filename
            ? `### ${tab.label} (${formatInlineCode(tab.filename)})`
            : `### ${tab.label}`
          return `${heading}\n\n${renderCodeBlock(tab.language, tab.code)}`
        })
        .join("\n\n")
    case "table": {
      const codeCols = new Set(block.codeColumns ?? [0])
      const header = `| ${block.columns.map((col) => escapeTableCell(col)).join(" | ")} |`
      const divider = `| ${block.columns.map(() => "---").join(" | ")} |`
      const rows = block.rows.map((rawRow) => {
        const { cells } = normalizeTableRow(rawRow, block.columns.length)
        const formatted = block.columns.map((_, index) => {
          const cell = escapeTableCell(cells[index] ?? "")
          return codeCols.has(index) && cell.length > 0 ? formatInlineCode(cell) : cell
        })
        return `| ${formatted.join(" | ")} |`
      })
      return [header, divider, ...rows].join("\n")
    }
    case "links":
      return renderLinks(block.items, siteUrl)
    case "ai-prompt-card": {
      const guideUrl = resolveHref("/agents.md", false, undefined, undefined, siteUrl)
      return renderCodeBlock(
        "text",
        `Read ${guideUrl} and follow its instructions to install Pipiu and integrate spatial interaction sounds throughout this project.`,
      )
    }
  }
}

function renderBlock(block: DocBlock, siteUrl: string | undefined): string | null {
  switch (block.type) {
    case "demo":
      return null
    case "section": {
      const parts = block.blocks
        .map((inner) => renderSectionBlock(inner, siteUrl))
        .filter((part) => part.length > 0)
      if (parts.length === 0) return null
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
    const rendered = renderBlock(block, siteUrl)
    if (rendered) sections.push(rendered)
  }

  return `${sections
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd()}\n`
}
