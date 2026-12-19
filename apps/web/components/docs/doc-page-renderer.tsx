"use client"

import type { ReactNode } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import {
  Info,
  InfoTooltip,
  LinkArrow,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TriangleAlert,
  Zap,
  cn,
  textLinkVariants,
} from "@pipiu/ui"
import type { Preset } from "@pipiu/core"
import { useUiSound } from "../../hooks/use-ui-sound"
import {
  getPageToc,
  normalizeTableRow,
  type DocDemoId,
  type DocInline,
  type DocLinkItem,
  type DocPageDefinition,
  type DocSectionBlock,
} from "../../lib/docs/types"
import { formatDocHash, type DocPageId } from "../../lib/docs-navigation"
import { AGENTS_GUIDE_PATH } from "../../lib/site"
import { ExternalLink, SoundLink } from "../sound-link"

const AiPromptCard = dynamic(() => import("../ai-prompt-card").then((mod) => mod.AiPromptCard))
const PackageManagerTabs = dynamic(() =>
  import("../package-manager-tabs").then((mod) => mod.PackageManagerTabs),
)
const DocCodeCard = dynamic(() => import("./code-card").then((mod) => mod.DocCodeCard))
const DocCodeTabs = dynamic(() => import("./code-card").then((mod) => mod.DocCodeTabs))
import { IntroQuickDemo } from "./intro-quick-demo"

function DemoPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="min-h-[148px] rounded-2xl border border-black/[0.06] bg-[#FAFAFA] p-4"
    />
  )
}

const QuickStartDemo = dynamic(() => import("./demos").then((mod) => mod.QuickStartDemo), {
  loading: DemoPlaceholder,
})
const ReactInteractiveDemo = dynamic(
  () => import("./demos").then((mod) => mod.ReactInteractiveDemo),
  { loading: DemoPlaceholder },
)
const NextjsInteractiveDemo = dynamic(
  () => import("./demos").then((mod) => mod.NextjsInteractiveDemo),
  { loading: DemoPlaceholder },
)
const VueInteractiveDemo = dynamic(() => import("./demos").then((mod) => mod.VueInteractiveDemo), {
  loading: DemoPlaceholder,
})
const NuxtInteractiveDemo = dynamic(
  () => import("./demos").then((mod) => mod.NuxtInteractiveDemo),
  { loading: DemoPlaceholder },
)
const JavaScriptInteractiveDemo = dynamic(
  () => import("./demos").then((mod) => mod.JavaScriptInteractiveDemo),
  { loading: DemoPlaceholder },
)
const NoBuildInteractiveDemo = dynamic(
  () => import("./demos").then((mod) => mod.NoBuildInteractiveDemo),
  { loading: DemoPlaceholder },
)
const SoundLibraryDemo = dynamic(() => import("./demos").then((mod) => mod.SoundLibraryDemo), {
  loading: DemoPlaceholder,
})
const PlaybackControlsDemo = dynamic(
  () => import("./demos").then((mod) => mod.PlaybackControlsDemo),
  { loading: DemoPlaceholder },
)
const SpatialAudioDemo = dynamic(() => import("./demos").then((mod) => mod.SpatialAudioDemo), {
  loading: DemoPlaceholder,
})
const CustomizationDemo = dynamic(() => import("./demos").then((mod) => mod.CustomizationDemo), {
  loading: DemoPlaceholder,
})
const RealWorldPatternsDemo = dynamic(
  () => import("./demos").then((mod) => mod.RealWorldPatternsDemo),
  { loading: DemoPlaceholder },
)

type NavigateFn = (
  id: DocPageId,
  event?: React.MouseEvent<HTMLElement>,
  cue?: "tap" | "back" | "swipe",
  sectionId?: string,
) => void

type PlayUiFn = ReturnType<typeof useUiSound>["playUi"]

function renderInline(
  node: DocInline,
  key: string,
  onNavigate: NavigateFn,
  playUi: PlayUiFn,
): ReactNode {
  if (typeof node === "string") return node
  if (node.type === "code") {
    return <code key={key}>{node.text}</code>
  }
  if (node.type === "term") {
    return (
      <span key={key} className="inline-flex items-baseline gap-1">
        {node.code ? <code>{node.text}</code> : <span>{node.text}</span>}
        <InfoTooltip label={`About ${node.text}`} content={node.tooltip} className="align-[-2px]" />
      </span>
    )
  }
  if (node.type === "strong") {
    const inner =
      typeof node.content === "string"
        ? node.content
        : renderInlines(node.content, onNavigate, playUi)
    return (
      <strong key={key} className="font-semibold text-foreground">
        {inner}
      </strong>
    )
  }
  if (node.docId) {
    const docId = node.docId
    const sectionId = node.sectionId
    return (
      <button
        key={key}
        type="button"
        onClick={(event) => onNavigate(docId, event, "tap", sectionId)}
        className={cn(textLinkVariants({ variant: "default" }), "inline cursor-pointer")}
      >
        {node.label}
      </button>
    )
  }
  if (node.external) {
    return (
      <ExternalLink key={key} href={node.href} arrow={false} className="inline">
        {node.label}
      </ExternalLink>
    )
  }
  return (
    <Link
      key={key}
      href={node.href}
      onClick={(event) => playUi("tap", event)}
      className={cn(textLinkVariants({ variant: "default" }), "inline")}
    >
      {node.label}
    </Link>
  )
}

function renderInlines(
  nodes: readonly DocInline[],
  onNavigate: NavigateFn,
  playUi: PlayUiFn,
): ReactNode[] {
  return nodes.map((node, index) => renderInline(node, `inline-${index}`, onNavigate, playUi))
}

function renderLinkItems(
  items: readonly DocLinkItem[],
  onNavigate: NavigateFn,
  playUi: PlayUiFn,
  topPadding?: boolean,
) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-5 gap-y-2.5", topPadding && "pt-1")}>
      {items.map((item) => {
        const arrow =
          item.arrow === "right" ? (
            <LinkArrow direction="right" />
          ) : item.arrow === "up-right" ? (
            <LinkArrow direction="up-right" />
          ) : null

        const variant = item.emphasized || item.useSoundLink || item.arrow ? "default" : "muted"
        const baseClass = textLinkVariants({ variant })

        if (item.docId) {
          const docId = item.docId
          const sectionId = item.sectionId
          return (
            <button
              key={`${item.href}-${item.label}`}
              type="button"
              onClick={(event) => onNavigate(docId, event, "tap", sectionId)}
              className={cn(baseClass, "cursor-pointer")}
            >
              {item.label}
              {arrow}
            </button>
          )
        }

        if (item.external) {
          return (
            <ExternalLink
              key={`${item.href}-${item.label}`}
              href={item.href}
              variant={variant}
              arrow={item.arrow === "up-right"}
            >
              {item.label}
              {item.arrow === "right" && <LinkArrow direction="right" />}
            </ExternalLink>
          )
        }

        if (item.rawFile) {
          return (
            <a
              key={`${item.href}-${item.label}`}
              href={item.href === "/agents.md" ? AGENTS_GUIDE_PATH : item.href}
              onClick={(event) => playUi("tap", event)}
              className={baseClass}
            >
              {item.label}
              {arrow}
            </a>
          )
        }

        if (item.useSoundLink) {
          return (
            <SoundLink
              key={`${item.href}-${item.label}`}
              cue="tap"
              href={item.href}
              variant={variant}
              arrow={item.arrow === "right" ? "right" : "none"}
            >
              {item.label}
            </SoundLink>
          )
        }

        return (
          <Link
            key={`${item.href}-${item.label}`}
            href={item.href}
            onClick={(event) => playUi("tap", event)}
            className={baseClass}
          >
            {item.label}
            {arrow}
          </Link>
        )
      })}
    </div>
  )
}

function renderDemo(id: DocDemoId, sounds: readonly Preset[]) {
  switch (id) {
    case "intro-quick":
      return <IntroQuickDemo sounds={sounds} />
    case "quick-start":
      return <QuickStartDemo />
    case "react":
      return <ReactInteractiveDemo />
    case "nextjs":
      return <NextjsInteractiveDemo />
    case "vue":
      return <VueInteractiveDemo />
    case "nuxt":
      return <NuxtInteractiveDemo />
    case "javascript":
      return <JavaScriptInteractiveDemo />
    case "no-build-step":
      return <NoBuildInteractiveDemo />
    case "sound-library":
      return <SoundLibraryDemo sounds={sounds} />
    case "playback":
      return <PlaybackControlsDemo />
    case "spatial-audio":
      return <SpatialAudioDemo />
    case "customization":
      return <CustomizationDemo />
    case "real-world-examples":
      return <RealWorldPatternsDemo />
  }
}

function renderSectionBlock(
  block: DocSectionBlock,
  key: string,
  onNavigate: NavigateFn,
  playUi: PlayUiFn,
) {
  switch (block.type) {
    case "paragraph":
      return (
        <p key={key} className="text-secondary-text">
          {renderInlines(block.content, onNavigate, playUi)}
        </p>
      )
    case "list":
      return (
        <ul
          key={key}
          className={cn(
            "grid min-w-0 grid-cols-1 list-disc pl-5 text-secondary-text",
            block.gap === "relaxed" ? "gap-3" : "gap-2.5",
          )}
        >
          {block.items.map((item, index) => (
            <li key={`${key}-item-${index}`}>{renderInlines(item, onNavigate, playUi)}</li>
          ))}
        </ul>
      )
    case "install":
      return <PackageManagerTabs key={key} packages={block.packages} ariaLabel={block.label} />
    case "code":
      return (
        <DocCodeCard
          key={key}
          title={block.title}
          language={block.language}
          text={block.code}
          highlightLines={block.highlightLines}
          {...(block.label ? { label: block.label } : {})}
        />
      )
    case "code-tabs":
      return <DocCodeTabs key={key} ariaLabel={block.ariaLabel} tabs={block.tabs} />
    case "callout": {
      const Icon = block.tone === "warning" ? TriangleAlert : block.tone === "tip" ? Zap : Info
      return (
        <aside
          key={key}
          aria-label={block.title}
          className={cn(
            "flex items-start gap-3 rounded-xl border bg-[#FAFAFA] px-4 py-4",
            block.tone === "warning" ? "border-black/[0.16]" : "border-black/[0.08]",
          )}
        >
          <Icon className="mt-1 size-4 shrink-0 text-foreground" aria-hidden="true" />
          <div className="grid min-w-0 grid-cols-1 gap-1">
            <span className="font-semibold text-foreground">{block.title}</span>
            <p className="text-secondary-text">
              {renderInlines(block.content, onNavigate, playUi)}
            </p>
          </div>
        </aside>
      )
    }
    case "table": {
      const codeCols = new Set(block.codeColumns ?? [0])
      const columnCount = block.columns.length
      return (
        <div key={key} className="min-w-0">
          <Table>
            <TableCaption className="sr-only">{block.caption}</TableCaption>
            <TableHeader className="bg-transparent [&_tr]:border-black/[0.06]">
              <TableRow className="border-black/[0.06] hover:bg-transparent">
                {block.columns.map((col, colIndex) => (
                  <TableHead
                    key={col}
                    scope="col"
                    className={cn(
                      "whitespace-nowrap text-muted-foreground",
                      colIndex === 0 && "pl-0",
                      colIndex === columnCount - 1 && "pr-0",
                    )}
                  >
                    {col}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {block.rows.map((rawRow, rowIndex) => {
                const { cells, tooltip } = normalizeTableRow(rawRow, columnCount)
                const firstCell = cells[0] ?? ""
                return (
                  <TableRow
                    key={`${firstCell}-${rowIndex}`}
                    className="border-black/[0.06] hover:bg-transparent"
                  >
                    <th
                      scope="row"
                      className={cn(
                        "py-3 pr-4 pl-0 text-left align-top text-foreground",
                        codeCols.has(0) ? "font-code text-code whitespace-nowrap" : "font-semibold",
                      )}
                    >
                      {tooltip ? (
                        <div className="inline-flex items-center gap-1.5">
                          <span>{firstCell}</span>
                          <InfoTooltip
                            label={`About ${firstCell}`}
                            content={tooltip}
                            align="start"
                          />
                        </div>
                      ) : (
                        firstCell
                      )}
                    </th>
                    {cells.slice(1).map((cell, offset) => {
                      const colIndex = offset + 1
                      return (
                        <TableCell
                          key={colIndex}
                          className={cn(
                            "py-3 align-top",
                            colIndex === columnCount - 1 && "pr-0",
                            colIndex === columnCount - 1 && columnCount >= 4 && "min-w-[13rem]",
                            codeCols.has(colIndex) && "font-code text-code text-foreground",
                          )}
                        >
                          {cell}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )
    }
    case "links":
      return (
        <div key={key} className="min-w-0">
          {renderLinkItems(block.items, onNavigate, playUi, block.topPadding)}
        </div>
      )
    case "ai-prompt-card":
      return <AiPromptCard key={key} />
  }
}

export function DocPageRenderer({
  page,
  groupLabel,
  sounds,
  actions,
  onNavigate,
  onSelectSection,
}: {
  page: DocPageDefinition
  groupLabel: string
  sounds: readonly Preset[]
  actions: ReactNode
  onNavigate: NavigateFn
  onSelectSection: (sectionId: string, event?: React.MouseEvent<HTMLElement>) => void
}) {
  const { playUi } = useUiSound()
  const toc = getPageToc(page)

  let sectionIndex = 0

  return (
    <div key={page.id} className="grid min-w-0 grid-cols-1 gap-10">
      <header className="grid min-w-0 grid-cols-1 gap-2.5 pb-1">
        <p className="text-muted-foreground">{groupLabel}</p>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
          <h1 tabIndex={-1} className="min-w-0 text-foreground">
            {page.title}
          </h1>
          {actions}
        </div>
        <p className="text-secondary-text">{renderInlines(page.description, onNavigate, playUi)}</p>
      </header>

      {page.blocks.map((block, index) => {
        const key = `${page.id}-block-${index}`
        if (block.type === "demo") {
          return (
            <div key={key} className="min-w-0">
              {renderDemo(block.id, sounds)}
            </div>
          )
        }
        if (block.type === "links") {
          return (
            <div key={key} className="min-w-0">
              {renderLinkItems(block.items, onNavigate, playUi)}
            </div>
          )
        }

        const tocItem = toc[sectionIndex++]
        const slug = tocItem?.id ?? `section-${index}`
        const sectionHref = formatDocHash(page.id, slug)

        return (
          <section
            key={key}
            id={`section-${slug}`}
            data-doc-section={slug}
            className="grid min-w-0 grid-cols-1 scroll-mt-8 gap-4"
          >
            <div className="group/heading flex flex-wrap items-center gap-1.5">
              <h2 className="text-foreground">{block.heading}</h2>
              {block.headingTooltip && (
                <InfoTooltip
                  label={`About ${block.heading}`}
                  content={block.headingTooltip}
                  align="start"
                />
              )}
              <a
                href={sectionHref}
                aria-label={`Direct link to ${block.heading}`}
                onClick={(event) => {
                  event.preventDefault()
                  onSelectSection(slug, event)
                }}
                className="rounded px-1 font-code text-code text-muted-foreground/0 no-underline transition-colors group-hover/heading:text-muted-foreground hover:text-foreground focus-visible:text-foreground"
              >
                #
              </a>
            </div>
            {block.blocks.map((inner, innerIndex) =>
              renderSectionBlock(inner, `${key}-${innerIndex}`, onNavigate, playUi),
            )}
          </section>
        )
      })}
    </div>
  )
}
