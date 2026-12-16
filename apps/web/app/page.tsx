import { catalog } from "pipiu"
import { Sampler } from "../components/sampler"

export default function Home() {
  return <Sampler sounds={catalog} />
}
