import { catalog } from "pipiu"
import { HomeAiIntegration } from "../components/home-ai-integration"
import { HomeDeveloper } from "../components/home-developer"
import { HomeExperience } from "../components/home-experience"
import { HomeFaq } from "../components/home-faq"
import { HomeFeatures } from "../components/home-features"
import { HomeOpenSource } from "../components/home-open-source"
import { HomeSponsors } from "../components/home-sponsors"
import { HomeUpdates } from "../components/home-updates"
import { JsonLd } from "../components/json-ld"
import { Sampler } from "../components/sampler"
import { blogPosts } from "../lib/blog"
import { homeFaqItems } from "../lib/faq"
import { releases } from "../lib/releases"
import { SITE_DESCRIPTION, createPageMetadata } from "../lib/site"
import { sponsors } from "../lib/sponsors"
import { buildFaqJsonLd } from "../lib/structured-data"

export const metadata = createPageMetadata({
  description: SITE_DESCRIPTION,
  path: "/",
  ogImage: "/og-image.png",
  twitterImage: "/twitter-image.png",
  ogAlt: "Pipiu — Little sounds. Big feelings. Free and open-source UI sounds.",
})

export default function Home() {
  return (
    <>
      <JsonLd data={buildFaqJsonLd(homeFaqItems)} />
      <div className="home-page mx-auto w-full max-w-[640px] px-5 sm:px-6">
        <Sampler sounds={catalog} />
        <HomeFeatures />
        <HomeExperience />
        <HomeDeveloper />
        <HomeAiIntegration />
        <HomeOpenSource />
        <HomeSponsors sponsors={sponsors} />
        <HomeUpdates entries={releases} posts={blogPosts} />
        <HomeFaq items={homeFaqItems} />
      </div>
    </>
  )
}
