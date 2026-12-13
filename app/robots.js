// Dynamic robots.txt — Next.js serves this at /robots.txt.
// Allows all crawlers on the public site, blocks the private
// dashboard paths, and points to the dynamic sitemap.
import { PAKISTANI_CITIES, VENDOR_CATS } from '@/lib/utils/format'

const SITE = 'https://mehfilbithao.pk'

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/my-halls', '/my-portfolio', '/bookings', '/profile'],
      },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  }
}
