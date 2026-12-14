import type { Metadata } from "next"
import { catalog } from "pipiu"
import { Library } from "../../components/library"

export const metadata: Metadata = { title: "Sound library" }

export default function Page() {
  return <Library sounds={catalog} />
}
