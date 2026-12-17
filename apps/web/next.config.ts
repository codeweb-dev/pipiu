import type { NextConfig } from "next"

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: { unoptimized: true },
  devIndicators: false,
  transpilePackages: ["@pipiu/ui", "@pipiu/react", "@pipiu/core"],
  // Keep the root AGENTS.md as the only contributor guide.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    optimizePackageImports: ["@pipiu/ui", "radix-ui"],
  },
}
export default config
