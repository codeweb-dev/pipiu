import { catalog } from "pipiu"
import { HomeDeveloper } from "../components/home-developer"
import { HomeExperience } from "../components/home-experience"
import { HomeFeatures } from "../components/home-features"
import { HomeOpenSource } from "../components/home-open-source"
import { Sampler } from "../components/sampler"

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
