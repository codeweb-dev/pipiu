import Link from "next/link"
import { catalog, type SoundId } from "pipiu"
import { actionClass, ArrowRight } from "@pipiu/ui"
import { HeroBird, Sampler } from "../components/sampler"

const featured = ["bubble", "click", "success", "open", "toggle-on", "send"] satisfies SoundId[]

export default function Home() {
  return (
    <>
      <div className="intro">
        <div>
          <h1 tabIndex={-1}>
            Little sounds.
            <br />
            Big feelings.
          </h1>
          <p>24 customizable UI sounds for your app. Copy the code or export a WAV in Phase 9.</p>
          <div className="row">
            <Link className={actionClass("primary", "cta")} href="/sounds/">
              Browse sounds <ArrowRight aria-hidden="true" />
            </Link>
            <Link className={actionClass("secondary", "cta")} href="/playground/">
              Open playground
            </Link>
          </div>
        </div>
        <HeroBird />
      </div>
      <Sampler sounds={featured.map((id) => catalog.find((sound) => sound.id === id)!)} />
    </>
  )
}
