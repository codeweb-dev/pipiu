import { PageContainer } from "@pipiu/ui"
import { catalog } from "@pipiu/core"
import { HomeAiIntegration } from "../components/home-ai-integration"
import { HomeDeveloper } from "../components/home-developer"
import { HomeExperience } from "../components/home-experience"
import { HomeFaq } from "../components/home-faq"
import { HomeFeatures } from "../components/home-features"
import { HomeFeedback } from "../components/home-feedback"
import { HomeOpenSource } from "../components/home-open-source"
import { HomeSponsors } from "../components/home-sponsors"
import { JsonLd } from "../components/json-ld"
import { Sampler } from "../components/sampler"
import { homeFaqItems } from "../lib/faq"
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
      <PageContainer className="home-page">
        <Sampler sounds={catalog} />
        <HomeFeatures />
        <HomeExperience />
        <HomeDeveloper />
        <HomeAiIntegration />
        <HomeOpenSource />
        <HomeSponsors sponsors={sponsors} />
        <HomeFaq items={homeFaqItems} />
        <HomeFeedback />
      </PageContainer>
    </>
  )
}
