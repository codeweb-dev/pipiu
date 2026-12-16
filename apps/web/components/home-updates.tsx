"use client"

import { usePipiu } from "@pipiu/react"
import { ArrowRight } from "@pipiu/ui"
import type { BlogPost } from "../lib/blog"
import type { ReleaseEntry } from "../lib/releases"
import { SoundLink } from "./sound-link"

export function HomeUpdates({
  entries,
  posts,
}: {
  entries: readonly ReleaseEntry[]
  posts: readonly BlogPost[]
}) {
  const { stop } = usePipiu()
  const latestRelease = entries[0]
  const recentPosts = posts.slice(0, 3)

  return (
    <section id="updates" aria-labelledby="home-updates-heading" className="mt-20 sm:mt-24">
      <h2 id="home-updates-heading" className="text-foreground">
        Releases &amp; blog.
      </h2>
      <p className="mt-1.5 text-secondary-text">
        Follow synthesis updates, package milestones, and notes on UI sound design.
      </p>

      <div className="mt-7 grid grid-cols-1 gap-3 rounded-2xl border border-black/[0.06] bg-[#F7F7F7] p-4 sm:p-5">
        {latestRelease && (
          <article className="rounded-xl border border-black/[0.06] bg-background p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-foreground">Latest release</span>
                <span className="rounded-full border border-black/[0.07] bg-[#FAFAFA] px-2.5 py-0.5 font-code text-code text-muted-foreground">
                  {latestRelease.version}
                </span>
              </div>
              <time dateTime={latestRelease.date} className="text-muted-foreground">
                {latestRelease.dateLabel}
              </time>
            </div>

            <h3 className="mt-3 font-semibold text-foreground">
              <SoundLink
                cue="tap"
                href={`/releases/#${latestRelease.id}`}
                onNavigate={stop}
                className="text-foreground no-underline decoration-black/20 underline-offset-4 transition-colors hover:underline hover:decoration-foreground"
              >
                {latestRelease.title}
              </SoundLink>
            </h3>
            <p className="mt-1 text-secondary-text">{latestRelease.summary}</p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <SoundLink
                cue="tap"
                href="/releases/"
                onNavigate={stop}
                className="group inline-flex min-h-9 w-fit items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
              >
                All releases
                <ArrowRight
                  className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                  aria-hidden="true"
                />
              </SoundLink>
              <span className="font-code text-code text-muted-foreground tabular-nums">
                {entries.length} {entries.length === 1 ? "release" : "releases"}
              </span>
            </div>
          </article>
        )}

        {recentPosts.length > 0 && (
          <div className="rounded-xl border border-black/[0.06] bg-background p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-foreground">From the blog</h3>
              <SoundLink
                cue="tap"
                href="/blog/"
                onNavigate={stop}
                className="group inline-flex min-h-9 w-fit items-center gap-1.5 text-foreground underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-foreground"
              >
                All posts
                <ArrowRight
                  className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                  aria-hidden="true"
                />
              </SoundLink>
            </div>

            <ul className="mt-2 divide-y divide-black/[0.06]">
              {recentPosts.map((post) => (
                <li key={post.slug}>
                  <SoundLink
                    cue="tap"
                    href={`/blog/${post.slug}/`}
                    onNavigate={stop}
                    className="group flex items-start justify-between gap-3 py-3 no-underline first:pt-1 last:pb-0"
                  >
                    <div className="min-w-0">
                      <span className="block text-foreground decoration-black/20 underline-offset-4 transition-colors group-hover:underline group-hover:decoration-foreground">
                        {post.title}
                      </span>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-muted-foreground">
                        <span>{post.topic}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{post.readingTime}</span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={post.date}>{post.dateLabel}</time>
                      </div>
                    </div>
                    <ArrowRight
                      className="mt-1 size-4 shrink-0 text-muted-foreground transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none motion-reduce:group-hover:translate-none"
                      aria-hidden="true"
                    />
                  </SoundLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
