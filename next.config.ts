import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Type checking runs in CI and locally (npm run typecheck). Hand-uploaded
  // preview builds skip it because the generated types file is not uploaded.
  typescript: { ignoreBuildErrors: process.env.SKIP_TYPECHECK === '1' },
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
