const capabilities = [
  {
    title: "Procedural synthesis",
    description:
      "All 24 cues are generated in real time with the Web Audio API. Zero audio files to bundle, host, or decode.",
  },
  {
    title: "Native spatial audio",
    description:
      "HRTF panning and gentle depth cues position each sound where the user clicks, hovers, or taps on screen.",
  },
  {
    title: "Real-time customization",
    description:
      "Shape pitch, duration, ADSR envelope, waveform, and 2D placement interactively inside the Playground.",
  },
  {
    title: "Code & WAV output",
    description:
      "Call one typed function from JavaScript or React, or render 16-bit, 44.1 kHz WAV files right in the browser.",
  },
] as const

export function HomeFeatures() {
  return (
    <section
      aria-labelledby="home-features-heading"
      className="mt-16 border-t border-black/[0.06] pt-14 sm:mt-20 sm:pt-16"
    >
      <h2 id="home-features-heading" className="text-foreground">
        Designed for living interfaces.
      </h2>
      <p className="mt-1.5 text-secondary-text">
        Everything runs natively in the browser with no external audio files to manage.
      </p>

      <dl className="mt-7 divide-y divide-black/[0.06] border-t border-b border-black/[0.06]">
        {capabilities.map((item) => (
          <div
            key={item.title}
            className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[190px_minmax(0,1fr)] sm:gap-6"
          >
            <dt className="font-semibold text-foreground">{item.title}</dt>
            <dd className="text-muted-foreground">{item.description}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
