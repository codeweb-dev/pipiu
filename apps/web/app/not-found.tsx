import Link from "next/link"
import { actionClass, ArrowRight } from "@pipiu/ui"

export default function NotFound() {
  return (
    <>
      <div className="page-title">
        <h1 tabIndex={-1}>Page not found</h1>
        <p>Check the address or try the sound library.</p>
      </div>
      <Link className={actionClass()} href="/sounds/">
        Browse sounds <ArrowRight aria-hidden="true" />
      </Link>
    </>
  )
}
