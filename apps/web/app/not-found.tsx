import Link from "next/link"
import { ArrowRight, buttonVariants, cn } from "@pipiu/ui"
import { Mascot } from "../components/mascot"

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[648px] flex-col items-start gap-5 py-12">
      <Mascot size="compact" />
      <div className="page-title mb-0">
        <h1 tabIndex={-1}>Page not found</h1>
        <p>Check the address or try the sound library.</p>
      </div>
      <Link className={cn(buttonVariants({ variant: "outline" }), "group")} href="/sounds/">
        Browse sounds <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  )
}
