import { PageContainer } from "@pipiu/ui"
import { catalog } from "@pipiu/core"
import { HomeAiIntegration } from "../components/home-ai-integration"
import { HomeCommunityRow } from "../components/home-community-row"
import { HomeDeveloper } from "../components/home-developer"
import { HomeExperience } from "../components/home-experience"
import { HomeFaq } from "../components/home-faq"
import { HomeFeatures } from "../components/home-features"
import { HomeFeedback } from "../components/home-feedback"
import { HomeLaunchVideo } from "../components/home-launch-video"
import { HomeOpenSource } from "../components/home-open-source"
import { HomeSponsors } from "../components/home-sponsors"
import { JsonLd } from "../components/json-ld"
import { Sampler } from "../components/sampler"
import { homeFaqItems } from "../lib/faq"
import { getGitHubStarCount } from "../lib/github"
import { SITE_DESCRIPTION, createPageMetadata, getSponsorUrl } from "../lib/site"
import { sponsors } from "../lib/sponsors"
import { buildFaqJsonLd } from "../lib/structured-data"

export const metadata = createPageMetadata({
  description: SITE_DESCRIPTION,
  path: "/",
  ogImage: "/og-image.png",
  twitterImage: "/twitter-image.png",
  ogAlt: "Pipiu: Little sounds. Big feelings. Open-source UI sound library.",
})

export default async function Home() {
  const sponsorUrl = getSponsorUrl()
  const initialStarCount = await getGitHubStarCount()

  return (
    <>
      <JsonLd data={buildFaqJsonLd(homeFaqItems)} />
      <div className="home-page">
        <PageContainer>
          <Sampler
            sounds={catalog}
            communityBar={
              <HomeCommunityRow initialStarCount={initialStarCount} sponsors={sponsors} />
            }
          />
          <HomeLaunchVideo />
          <HomeFeatures />
          <HomeExperience />
          <HomeDeveloper />
          <HomeAiIntegration />
          <HomeOpenSource />
        </PageContainer>
        <HomeSponsors sponsors={sponsors} sponsorUrl={sponsorUrl} />
        <PageContainer>
          <HomeFaq items={homeFaqItems} />
          <HomeFeedback />
        </PageContainer>
      </div>
    </>
  )
}
