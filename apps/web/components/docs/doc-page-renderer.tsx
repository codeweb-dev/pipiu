"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import {
  InfoTooltip,
  LinkArrow,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  textLinkVariants,
  cn,
} from "@pipiu/ui"
import type { Preset } from "@pipiu/core"
import { useUiSound } from "../../hooks/use-ui-sound"
import type {
  DocBlock,
  DocDemoId,
  DocInline,
  DocLinkItem,
  DocPageDefinition,
  DocSectionBlock,
} from "../../lib/docs-content"
import type { DocPageId } from "../../lib/docs-navigation"
import { AGENTS_GUIDE_PATH } from "../../lib/site"
import { AiPromptCard } from "../ai-prompt-card"
import { ExternalLink, SoundLink } from "../sound-link"
import { DocCodeCard, DocCodeTabs } from "./code-card"
import {
  CustomizationDemo,
  IntroQuickDemo,
  JavaScriptInteractiveDemo,
  NextjsInteractiveDemo,
  NoBuildInteractiveDemo,
  NuxtInteractiveDemo,
  PlaybackControlsDemo,
  QuickStartDemo,
  ReactInteractiveDemo,
  SoundLibraryDemo,
  SpatialAudioDemo,
  VueInteractiveDemo,
} from "./demos"

type NavigateFn = (
  id: DocPageId,
  event?: React.MouseEvent<HTMLElement>,
  cue?: "tap" | "back",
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
    return (
      <button
        key={key}
        type="button"
        onClick={(event) => onNavigate(docId, event, "tap")}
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
    <div className={cn("flex flex-wrap items-center gap-4", topPadding && "pt-1")}>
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
          return (
            <button
              key={item.href}
              type="button"
              onClick={(event) => onNavigate(docId, event, "tap")}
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
              key={item.href}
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
              key={item.href}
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
              key={item.href}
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
            key={item.href}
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
            "grid list-disc pl-5 text-secondary-text",
            block.gap === "relaxed" ? "gap-3" : "gap-2",
          )}
        >
          {block.items.map((item, index) => (
            <li key={`${key}-item-${index}`}>{renderInlines(item, onNavigate, playUi)}</li>
          ))}
        </ul>
      )
    case "code":
      return (
        <DocCodeCard
          key={key}
          title={block.title}
          text={block.code}
          {...(block.label ? { label: block.label } : {})}
        />
      )
    case "code-tabs":
      return <DocCodeTabs key={key} ariaLabel={block.ariaLabel} tabs={block.tabs} />
    case "table":
      return (
        <Table key={key}>
          <TableCaption className="sr-only">{block.caption}</TableCaption>
          <TableHeader className="bg-transparent [&_tr]:border-black/[0.06]">
            <TableRow className="border-black/[0.06] hover:bg-transparent">
              <TableHead scope="col" className="pl-0 text-muted-foreground">
                {block.columns[0]}
              </TableHead>
              <TableHead scope="col" className="text-muted-foreground">
                {block.columns[1]}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {block.rows.map(([col1, col2, tip]) => (
              <TableRow key={col1} className="border-black/[0.06] hover:bg-transparent">
                <th
                  scope="row"
                  className="py-2.5 pr-3 pl-0 text-left align-middle font-code text-code text-foreground"
                >
                  {tip ? (
                    <div className="inline-flex items-center gap-1.5">
                      <span>{col1}</span>
                      <InfoTooltip label={`About ${col1}`} content={tip} align="start" />
                    </div>
                  ) : (
                    col1
                  )}
                </th>
                <TableCell>{col2}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )
    case "links":
      return (
        <div key={key}>{renderLinkItems(block.items, onNavigate, playUi, block.topPadding)}</div>
      )
    case "ai-prompt-card":
      return <AiPromptCard key={key} />
  }
}

function renderBlock(
  block: DocBlock,
  key: string,
  sounds: readonly Preset[],
  onNavigate: NavigateFn,
  playUi: PlayUiFn,
) {
  switch (block.type) {
    case "demo":
      return <div key={key}>{renderDemo(block.id, sounds)}</div>
    case "section":
      return (
        <section key={key} className="grid gap-3">
          {block.headingTooltip ? (
            <div className="inline-flex items-center gap-1.5">
              <h2 className="text-foreground">{block.heading}</h2>
              <InfoTooltip
                label={`About ${block.heading}`}
                content={block.headingTooltip}
                align="start"
              />
            </div>
          ) : (
            <h2 className="text-foreground">{block.heading}</h2>
          )}
          {block.blocks.map((inner, index) =>
            renderSectionBlock(inner, `${key}-${index}`, onNavigate, playUi),
          )}
        </section>
      )
    case "links":
      return <div key={key}>{renderLinkItems(block.items, onNavigate, playUi)}</div>
  }
}

export function DocPageRenderer({
  page,
  groupLabel,
  sounds,
  actions,
  onNavigate,
}: {
  page: DocPageDefinition
  groupLabel: string
  sounds: readonly Preset[]
  actions: ReactNode
  onNavigate: NavigateFn
}) {
  const { playUi } = useUiSound()

  return (
    <div key={page.id} className="grid min-w-0 gap-7">
      <header>
        <p className="text-muted-foreground">{groupLabel}</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
          <h1 tabIndex={-1} className="min-w-0 text-foreground">
            {page.title}
          </h1>
          {actions}
        </div>
        <p className="mt-2 text-secondary-text">
          {renderInlines(page.description, onNavigate, playUi)}
        </p>
      </header>

      {page.blocks.map((block, index) =>
        renderBlock(block, `${page.id}-block-${index}`, sounds, onNavigate, playUi),
      )}
    </div>
  )
}
