import type { NextConfig } from "next"

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: { unoptimized: true },
  devIndicators: false,
  // Keep the root AGENTS.md as the only contributor guide.
  agentRules: false,
  experimental: { agentUpgrade: false },
}
export default config
