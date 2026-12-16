import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BlogPostView } from "../../../components/blog-post-view"
import { JsonLd } from "../../../components/json-ld"
import { blogPosts, getAdjacentBlogPosts, getBlogPost } from "../../../lib/blog"
import { createPageMetadata } from "../../../lib/site"
import { buildBlogPostingJsonLd, buildBreadcrumbJsonLd } from "../../../lib/structured-data"

export const dynamicParams = false

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) notFound()

  return createPageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}/`,
    type: "article",
    publishedTime: `${post.date}T00:00:00.000Z`,
    authors: [post.author.name],
  })
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) notFound()

  const { previous, next } = getAdjacentBlogPosts(slug)

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog/" },
          { name: post.title, path: `/blog/${post.slug}/` },
        ])}
      />
      <JsonLd data={buildBlogPostingJsonLd(post)} />
      <BlogPostView post={post} previous={previous} next={next} />
    </>
  )
}
