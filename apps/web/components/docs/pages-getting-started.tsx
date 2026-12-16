"use client"

import { ArrowRight } from "@pipiu/ui"
import type { Preset } from "pipiu"
import { SoundLink } from "../sound-link"
import { DocCodeCard, DocCodeTabs } from "./code-card"
import { IntroQuickDemo, QuickStartDemo } from "./demos"
import type { DocPageId } from "./navigation"

export function GettingStartedPage({
  pageId,
  sounds,
  onNavigate,
}: {
  pageId: Extract<DocPageId, "introduction" | "installation" | "quick-start">
  sounds: readonly Preset[]
  onNavigate: (id: DocPageId) => void
}) {
  if (pageId === "introduction") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Getting Started</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Introduction
          </h1>
          <p className="mt-2 text-secondary-text">
            Pipiu is a framework-independent UI sound library of 24 procedurally synthesized cues
            and a native Web Audio spatial engine. Every cue is rendered mathematically at runtime
            or offline to WAV without loading external audio files.
          </p>
        </header>

        <IntroQuickDemo sounds={sounds} />

        <section className="grid gap-3">
          <h2 className="text-foreground">Architecture</h2>
          <p className="text-secondary-text">
            The zero-dependency core package (<code>pipiu</code>) runs in plain JavaScript,
            TypeScript, and browser ESM scripts without initializing audio on import or during SSR.
            Thin adapters bring idiomatic ergonomics to React, Next.js, Vue, and Nuxt while sharing
            the exact same 24 sound recipes and spatializer.
          </p>
          <ul className="grid list-disc gap-2 pl-5 text-secondary-text">
            <li>
              <strong className="font-semibold text-foreground">Zero audio assets:</strong>{" "}
              procedural Web Audio oscillators, shaped noise, and filters keep bundle weight small.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Tree-shakeable sounds:</strong>{" "}
              import a single cue from <code>pipiu/sounds/bubble</code> without bundling unused
              definitions.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Native spatial audio:</strong> HRTF
              3D positioning with automatic <code>StereoPannerNode</code> and equal-power fallbacks.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Accessible by default:</strong>{" "}
              audio activates only inside user gestures, respects global mute, and pairs with visual
              feedback.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Sounds, not icons:</strong> Pipiu
              distributes UI sounds and audio adapters only. Pair Pipiu with any icon library (such
              as Lucide, Heroicons, or custom SVGs) or native controls; the animated icons shown on
              this website are internal assets used to visually demonstrate each sound.
            </li>
          </ul>
        </section>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate("installation")}
            className="group inline-flex w-fit cursor-pointer items-center gap-1.5 font-medium text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            Read Installation
            <ArrowRight
              className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
              aria-hidden="true"
            />
          </button>
          <SoundLink
            cue="tap"
            href="/sounds/"
            className="inline-flex w-fit items-center gap-1.5 text-muted-foreground underline decoration-black/15 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
          >
            Browse Sound Library
          </SoundLink>
        </div>
      </div>
    )
  }

  if (pageId === "installation") {
    return (
      <div className="grid min-w-0 gap-7">
        <header>
          <p className="text-muted-foreground">Getting Started</p>
          <h1 tabIndex={-1} className="mt-1 text-foreground">
            Installation
          </h1>
          <p className="mt-2 text-secondary-text">
            Pipiu packages are structured in this monorepo and prepared for npm distribution. Use
            the workspace packages locally today, or build the browser bundles for HTML projects
            without a bundler.
          </p>
        </header>

        <section className="grid gap-3">
          <h2 className="text-foreground">Workspace setup</h2>
          <p className="text-secondary-text">
            Install dependencies from the repository root and build the core and framework packages
            together:
          </p>
          <DocCodeCard
            title="terminal"
            text={`pnpm install --frozen-lockfile\npnpm build:packages`}
          />
        </section>

        <section className="grid gap-3">
          <h2 className="text-foreground">Packages</h2>
          <DocCodeTabs
            ariaLabel="Package setup"
            tabs={[
              {
                id: "core",
                label: "Core (JS / TS)",
                code: `# Core engine, 24 sounds, spatializer, DOM helpers, WAV export\npnpm --filter pipiu build\n\n# Workspace dependency in package.json\n"pipiu": "workspace:*"`,
              },
              {
                id: "react",
                label: "React",
                code: `# React hooks, PipiuProvider, SoundButton, SoundTrigger\npnpm --filter @pipiu/react build\n\n# Workspace dependencies\n"pipiu": "workspace:*"\n"@pipiu/react": "workspace:*"`,
              },
              {
                id: "next",
                label: "Next.js",
                code: `# SSR-safe App Router & Pages Router provider + hooks\npnpm --filter @pipiu/next build\n\n# Workspace dependencies\n"pipiu": "workspace:*"\n"@pipiu/next": "workspace:*"`,
              },
              {
                id: "vue",
                label: "Vue",
                code: `# Vue 3 plugin, composables, v-sound directive, SoundButton\npnpm --filter @pipiu/vue build\n\n# Workspace dependencies\n"pipiu": "workspace:*"\n"@pipiu/vue": "workspace:*"`,
              },
              {
                id: "nuxt",
                label: "Nuxt",
                code: `# SSR-safe Nuxt 3/4 plugin, composables, and directive\npnpm --filter @pipiu/nuxt build\n\n# Workspace dependencies\n"pipiu": "workspace:*"\n"@pipiu/nuxt": "workspace:*"`,
              },
            ]}
          />
        </section>

        <section className="grid gap-3">
          <h2 className="text-foreground">Browser bundles (no build step)</h2>
          <p className="text-secondary-text">
            Running <code>pnpm --filter pipiu build</code> generates minified browser-ready files in{" "}
            <code>packages/core/dist/browser/</code> for direct HTML script tags:
          </p>
          <DocCodeCard
            title="packages/core/dist/browser/"
            text={`packages/core/dist/browser/pipiu.mjs         # Native ES module\npackages/core/dist/browser/pipiu.global.js   # Global window.Pipiu IIFE`}
          />
        </section>
      </div>
    )
  }

  return (
    <div className="grid min-w-0 gap-7">
      <header>
        <p className="text-muted-foreground">Getting Started</p>
        <h1 tabIndex={-1} className="mt-1 text-foreground">
          Quick Start
        </h1>
        <p className="mt-2 text-secondary-text">
          Trigger any sound inside a user interaction handler. Pipiu unlocks Web Audio lazily on the
          first gesture and applies spatial positioning automatically when passed an event.
        </p>
      </header>

      <QuickStartDemo />

      <section className="grid gap-3">
        <h2 className="text-foreground">Minimal examples</h2>
        <DocCodeTabs
          ariaLabel="Quick start by framework"
          tabs={[
            {
              id: "js",
              label: "JavaScript",
              code: `import { pipiu, spatialFromInteraction } from "pipiu"

document.querySelector("#sound-button")?.addEventListener("click", (event) => {
  void pipiu.play("bubble", {
    spatial: spatialFromInteraction(event),
  })
})`,
            },
            {
              id: "tree",
              label: "Tree-shaken",
              code: `import { bubble } from "pipiu/sounds/bubble"

button.addEventListener("click", () => {
  void bubble.play({ pitch: 1.15 })
})`,
            },
            {
              id: "react",
              label: "React",
              code: `import { PipiuProvider, SoundButton } from "@pipiu/react"

export function App() {
  return (
    <PipiuProvider>
      <SoundButton sound="bubble">Pop bubble</SoundButton>
    </PipiuProvider>
  )
}`,
            },
            {
              id: "vue",
              label: "Vue",
              code: `<script setup lang="ts">
import { SoundButton } from "@pipiu/vue"
</script>

<template>
  <SoundButton sound="bubble">Pop bubble</SoundButton>
</template>`,
            },
          ]}
        />
      </section>
    </div>
  )
}
