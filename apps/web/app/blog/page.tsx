import { BlogIndexView } from "../../components/blog-index-view"
import { JsonLd } from "../../components/json-ld"
import { blogPosts } from "../../lib/blog"
import { createPageMetadata } from "../../lib/site"
import { buildBreadcrumbJsonLd } from "../../lib/structured-data"

export const metadata = createPageMetadata({
  title: "Blog",
  description:
    "Articles on procedural UI sound design, native spatial audio, Web Audio engineering, and accessible interface feedback from Pipiu.",
  path: "/blog/",
})

export default function BlogPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog/" },
        ])}
      />
      <BlogIndexView posts={blogPosts} />
    </>
  )
}
