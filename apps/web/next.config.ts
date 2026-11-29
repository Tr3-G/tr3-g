import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui"],
  experimental: {
    agentUpgrade: "security",
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  async rewrites() {
    return [
      {
        source: "/robot.txt",
        destination: "/robots.txt",
      },
      {
        source: "/robots",
        destination: "/robots.txt",
      },
      {
        source: "/sitemap.txt",
        destination: "/sitemap.xml",
      },
    ]
  },
}

export default nextConfig
