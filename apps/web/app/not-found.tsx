import { ArrowRight, buttonVariants, cn } from "@pipiu/ui"
import { Mascot } from "../components/mascot"
import { SoundLink } from "../components/sound-link"

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[648px] flex-col items-start gap-5 py-12">
      <Mascot size="compact" />
      <div className="page-title mb-0">
        <h1 tabIndex={-1}>Page not found</h1>
        <p>Check the address or try the sound library.</p>
      </div>
      <SoundLink
        cue="click"
        className={cn(
          buttonVariants({ variant: "outline" }),
          "group rounded-full border-black/[0.09]",
        )}
        href="/sounds/"
      >
        Browse sounds{" "}
        <ArrowRight
          className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-none"
          aria-hidden="true"
        />
      </SoundLink>
    </div>
  )
}
