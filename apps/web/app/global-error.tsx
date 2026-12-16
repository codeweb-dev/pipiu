"use client"

import Link from "next/link"

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body className="m-0 bg-white font-sans text-[16px] leading-[1.5] font-medium text-[#0F0F0F] antialiased">
        <main className="mx-auto flex min-h-screen max-w-[640px] flex-col justify-center px-5 py-12 sm:px-6">
          <div className="rounded-2xl border border-black/[0.08] bg-white p-6 sm:p-8">
            <p className="font-mono text-[13px] text-[#666666]">500</p>
            <h1 className="mt-2 font-semibold text-[#0F0F0F]">Something went wrong</h1>
            <p className="mt-2 text-[#525252]">
              An unexpected error prevented the application from rendering. Try reloading or return
              to the Pipiu homepage.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-10 cursor-pointer items-center rounded-full bg-[#0F0F0F] px-5 text-white transition-opacity hover:opacity-90"
              >
                Try again
              </button>
              <Link
                href="/"
                className="inline-flex min-h-10 items-center rounded-full border border-black/[0.08] bg-[#F6F6F6] px-5 text-[#0F0F0F] no-underline transition-colors hover:bg-[#EAEAEA]"
              >
                Back home
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  )
}
