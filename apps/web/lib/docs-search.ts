import { docPages } from "./docs-content"
import { flatDocItems, type DocPageId } from "./docs-navigation"
import { extractInlineText, getPageToc } from "./docs/types"

export interface DocSearchResult {
  key: string
  pageId: DocPageId
  pageTitle: string
  groupLabel: string
  sectionId?: string
  sectionHeading?: string
  snippet: string
  score: number
}

interface SearchEntry {
  key: string
  pageId: DocPageId
  pageTitle: string
  groupLabel: string
  sectionId?: string
  sectionHeading?: string
  snippet: string
  titleLower: string
  sectionLower: string
  bodyLower: string
  searchText: string
}

let cachedEntries: SearchEntry[] | undefined

function getSearchEntries(): readonly SearchEntry[] {
  if (cachedEntries) return cachedEntries

  const entries: SearchEntry[] = []

  for (const item of flatDocItems) {
    const page = docPages[item.id]
    if (!page) continue
    const descText = extractInlineText(page.description)
    const keywordText = (page.keywords ?? []).join(" ")

    entries.push({
      key: `page:${page.id}`,
      pageId: page.id,
      pageTitle: page.title,
      groupLabel: item.groupLabel,
      snippet: descText,
      titleLower: `${page.title} ${item.groupLabel} ${page.id}`.toLowerCase(),
      sectionLower: "",
      bodyLower: `${descText} ${keywordText}`.toLowerCase(),
      searchText:
        `${page.title} ${item.groupLabel} ${page.id} ${descText} ${keywordText}`.toLowerCase(),
    })

    const toc = getPageToc(page)
    let tocIndex = 0
    for (const block of page.blocks) {
      if (block.type !== "section") continue
      const tocItem = toc[tocIndex++]
      if (!tocItem) continue

      const sectionParts: string[] = [block.heading]
      for (const inner of block.blocks) {
        if (inner.type === "paragraph" || inner.type === "callout") {
          sectionParts.push(extractInlineText(inner.content))
        } else if (inner.type === "list") {
          for (const li of inner.items) sectionParts.push(extractInlineText(li))
        } else if (inner.type === "table") {
          sectionParts.push(inner.caption)
          for (const row of inner.rows) {
            if (Array.isArray(row)) sectionParts.push(row.join(" "))
            else if ("cells" in row) sectionParts.push(row.cells.join(" "))
          }
        } else if (inner.type === "install") {
          sectionParts.push(inner.packages.join(" "))
        }
      }

      const fullSectionText = sectionParts.join(" ")
      entries.push({
        key: `section:${page.id}/${tocItem.id}`,
        pageId: page.id,
        pageTitle: page.title,
        groupLabel: item.groupLabel,
        sectionId: tocItem.id,
        sectionHeading: tocItem.heading,
        snippet: descText,
        titleLower: `${page.title} ${item.groupLabel}`.toLowerCase(),
        sectionLower: `${tocItem.heading} ${tocItem.id}`.toLowerCase(),
        bodyLower: `${fullSectionText} ${keywordText}`.toLowerCase(),
        searchText:
          `${page.title} ${item.groupLabel} ${tocItem.heading} ${tocItem.id} ${fullSectionText} ${keywordText}`.toLowerCase(),
      })
    }
  }

  cachedEntries = entries
  return entries
}

export function searchDocs(rawQuery: string, limit = 10): readonly DocSearchResult[] {
  const query = rawQuery.trim().toLowerCase()
  if (!query) return []

  const terms = query.split(/\s+/).filter(Boolean)
  const results: DocSearchResult[] = []

  for (const entry of getSearchEntries()) {
    if (!terms.every((t) => entry.searchText.includes(t))) continue

    let score = 0
    if (!entry.sectionId) {
      if (entry.titleLower.startsWith(query)) score += 120
      else if (entry.titleLower.includes(query)) score += 85
      else score += 35
    } else {
      if (entry.sectionLower.startsWith(query)) score += 95
      else if (entry.sectionLower.includes(query)) score += 70
      else if (entry.titleLower.includes(query)) score += 45
      else score += 20
    }

    for (const t of terms) {
      if (entry.titleLower.includes(t)) score += 12
      if (entry.sectionLower.includes(t)) score += 10
    }

    results.push({
      key: entry.key,
      pageId: entry.pageId,
      pageTitle: entry.pageTitle,
      groupLabel: entry.groupLabel,
      sectionId: entry.sectionId,
      sectionHeading: entry.sectionHeading,
      snippet: entry.snippet,
      score,
    })
  }

  results.sort((a, b) => b.score - a.score)

  // Avoid duplicate clutter: allow at most 2 section hits per page alongside the page hit
  const perPageCount = new Map<DocPageId, number>()
  const filtered: DocSearchResult[] = []
  for (const res of results) {
    const count = perPageCount.get(res.pageId) ?? 0
    if (count >= 3) continue
    perPageCount.set(res.pageId, count + 1)
    filtered.push(res)
    if (filtered.length >= limit) break
  }

  return filtered
}
