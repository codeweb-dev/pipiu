import type { Metadata } from "next"
import { ErrorView } from "../components/error-view"

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The requested page could not be found on Pipiu.",
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <ErrorView
      code="404"
      title="Page not found"
      description="This route doesn’t exist. Audition the error cue or head back into Pipiu."
    />
  )
}
