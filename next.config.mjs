const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseHost = supabaseUrl && URL.canParse(supabaseUrl) ? new URL(supabaseUrl).hostname : null

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Phones get small WebP copies instead of full-size files (see components/site-image.tsx).
  // If the server can't resize an image, Next.js serves the original.
  images: {
    formats: ['image/webp'],
    minimumCacheTTL: 604800, // 7 days
    remotePatterns: supabaseHost
      ? [{ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/object/public/**' }]
      : [],
  },
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,

  // Admin forms can upload images (up to 5 MB) through server actions.
  experimental: {
    serverActions: { bodySizeLimit: '6mb' },
  },

  async redirects() {
    return [
      // www -> non-www (single canonical host for SEO)
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.fuad.care' }],
        destination: 'https://fuad.care/:path*',
        permanent: true,
      },
    ]
  },

  async headers() {
    // Hostinger's CDN may keep a page for one minute, then must fetch it again,
    // so a new deployment shows up quickly. Next.js would otherwise allow an old
    // copy to be served for up to a year.
    const freshPages = [
      '/',
      '/:page(about|contact|counsellors|events|faqs|privacy|quiz|services|support|testimonials)',
      '/:section(counsellors|quiz|services)/:slug',
      '/quiz/:quiz/:result',
    ].map((source) => ({
      source,
      headers: [{ key: 'Cache-Control', value: 'public, max-age=0, s-maxage=60, must-revalidate' }],
    }))

    return [
      ...freshPages,
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        // Admin must never be indexed or cached
        source: '/admin/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
      {
        // Static images in /public
        source: '/:file(.*\\.(?:png|jpg|jpeg|svg|webp|ico))',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' },
        ],
      },
    ]
  },
}

export default nextConfig
