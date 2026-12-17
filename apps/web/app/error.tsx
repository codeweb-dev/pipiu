"use client"

import { Suspense, lazy } from "react"

const ErrorView = lazy(() =>
  import("../components/error-view").then((mod) => ({ default: mod.ErrorView })),
)

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <Suspense fallback={null}>
      <ErrorView
        code="500"
        title="Something went wrong"
        description="An unexpected error interrupted this page. Try reloading or return home."
        onReset={reset}
      />
    </Suspense>
  )
}
