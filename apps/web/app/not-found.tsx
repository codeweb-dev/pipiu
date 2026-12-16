import { ErrorView } from "../components/error-view"

export default function NotFound() {
  return (
    <ErrorView
      code="404"
      title="Page not found"
      description="This route doesn’t exist. Audition the error cue or head back into Pipiu."
    />
  )
}
