import type {NextConfig} from 'next'

/**
 * Files in /public aren't fingerprinted, so by default browsers re-check them on every visit.
 * These photos rarely change: let browsers keep them for a week and refresh quietly in the background.
 * (If you replace a photo but keep its file name, visitors may see the old one for up to a week; give it a new name instead.)
 */
const PHOTO_CACHE = 'public, max-age=604800, stale-while-revalidate=2592000'

const nextConfig: NextConfig = {
  images: {remotePatterns: [{protocol: 'https', hostname: 'cdn.sanity.io'}]},
  async headers() {
    return ['/intro/:path*', '/seed/:path*'].map((source) => ({source, headers: [{key: 'Cache-Control', value: PHOTO_CACHE}]}))
  },
}

export default nextConfig
