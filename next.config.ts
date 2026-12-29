import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }],
  },
  async redirects() {
    // Old live-site routes keep working (see docs/DECISIONS.md).
    return [
      { source: '/portfolio', destination: '/shop', permanent: true },
      { source: '/portfolio/:slug', destination: '/work/:slug', permanent: true },
    ]
  },
}

export default nextConfig
