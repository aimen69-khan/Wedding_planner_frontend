// Dynamic sitemap — generated at request time from the live backend.
// This is the major SEO upgrade over the Vite version (which only
// had a static sitemap of listing pages): every real hall and every
// real vendor now gets its own <url> entry, so Google can discover
// and index every venue/vendor detail page directly.

import { serverHalls, serverAuth } from '@/lib/api/server'
import { PAKISTANI_CITIES, VENDOR_CATS } from '@/lib/utils/format'

const SITE = 'https://mehfilbithao.pk'

export const dynamic = 'force-dynamic'

export default async function sitemap() {
  const urls = []

  // Static + listing pages
  urls.push({ url: `${SITE}/`, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 })
  urls.push({ url: `${SITE}/halls`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 })
  PAKISTANI_CITIES.forEach((c) => {
    urls.push({ url: `${SITE}/halls?city=${encodeURIComponent(c)}`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 })
  })

  // Every vendor category (+ per-city)
  VENDOR_CATS.forEach((cat) => {
    urls.push({ url: `${SITE}/vendors/${cat.role}`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 })
    PAKISTANI_CITIES.forEach((c) => {
      urls.push({ url: `${SITE}/vendors/${cat.role}?city=${encodeURIComponent(c)}`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.6 })
    })
  })

  // Every real hall detail page — fetched from the backend.
  try {
    const data = await serverHalls.getAll({ limit: 1000 })
    const halls = data?.data?.halls || []
    halls.forEach((h) => {
      urls.push({ url: `${SITE}/halls/${h._id}`, lastModified: h.updatedAt ? new Date(h.updatedAt) : new Date(), changeFrequency: 'weekly', priority: 0.7 })
    })
  } catch (e) {
    // backend down — listing pages still ship
  }

  // Every real vendor detail page — fetched per category.
  try {
    const results = await Promise.all(
      VENDOR_CATS.map((cat) => serverAuth.getVendors(cat.role).catch(() => null))
    )
    results.forEach((data) => {
      const vendors = data?.data?.vendors || []
      vendors.forEach((v) => {
        urls.push({ url: `${SITE}/vendor/${v._id}`, lastModified: v.updatedAt ? new Date(v.updatedAt) : new Date(), changeFrequency: 'weekly', priority: 0.6 })
      })
    })
  } catch (e) {
    // backend down — skip vendor detail URLs
  }

  return urls
}
