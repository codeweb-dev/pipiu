"use client"

import { ErrorView } from "../components/error-view"

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <ErrorView
      code="500"
      title="Something went wrong"
      description="An unexpected error interrupted this page. Try reloading or return home."
      onReset={reset}
    />
  )
}
