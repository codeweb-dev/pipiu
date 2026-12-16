import { catalog } from "pipiu"
import { HomeDeveloper } from "../components/home-developer"
import { HomeExperience } from "../components/home-experience"
import { HomeFeatures } from "../components/home-features"
import { HomeOpenSource } from "../components/home-open-source"
import { Sampler } from "../components/sampler"
import { SITE_DESCRIPTION, createPageMetadata } from "../lib/site"

export const metadata = createPageMetadata({
  description: SITE_DESCRIPTION,
  path: "/",
  ogImage: "/og-image.png",
  twitterImage: "/twitter-image.png",
  ogAlt: "Pipiu — Little sounds. Big feelings. Free and open-source UI sounds.",
})

export default function Home() {
  return (
    <div className="home-page mx-auto w-full max-w-[640px] px-5 sm:px-6">
      <Sampler sounds={catalog} />
      <HomeFeatures />
      <HomeExperience />
      <HomeDeveloper />
      <HomeOpenSource />
    </div>
  )
}
