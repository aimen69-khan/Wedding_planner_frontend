// Server-side fetch helper for Next.js server components.
//
// Server components can't use the axios client in lib/api/client.js
// (it reads localStorage, which doesn't exist on the server, and it
// rewrites /api to the backend via next.config which only applies to
// the client origin). Instead server components call these helpers
// which hit the Express backend directly using BACKEND_URL.
//
// All of the public read endpoints (halls list/detail, vendor
// list/profile, cities, areas) are fetched server-side so the HTML
// Google crawls contains the real content — that's the whole point
// of the Next.js migration for SEO.

const BACKEND = process.env.BACKEND_URL || process.env.API_URL || 'https://wedding-planner-backend-nine.vercel.app'

async function srvFetch(path, params) {
  const url = new URL(`${BACKEND}/api/v1${path}`)
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v)
    })
  }
  let res
  try {
    res = await fetch(url, { next: { revalidate: 60 } })
  } catch (e) {
    // Backend down / unreachable — return null so server components
    // can render a graceful empty state instead of crashing the page.
    return null
  }
  if (!res.ok) return null
  return res.json()
}

// ── Halls (public read) ──────────────────────────────────────────
export const serverHalls = {
  getAll:   (params) => srvFetch('/halls', params),
  getById:  (id)     => srvFetch(`/halls/${id}`),
  getAreas: (params) => srvFetch('/halls/areas', params),
  getCities:()       => srvFetch('/halls/cities'),
  getStats: ()       => srvFetch('/halls/stats'),
}

// ── Vendors (public read) ────────────────────────────────────────
export const serverAuth = {
  getVendors:        (role, params) => srvFetch(`/auth/vendors/${role}`, params),
  getVendorProfile:  (id)           => srvFetch(`/auth/vendors/profile/${id}`),
}

// Resolve a backend image URL (which may be a relative /uploads/...
// path) to an absolute URL safe for next/image remotePatterns.
export const absoluteUrl = (u) => {
  if (!u) return u
  if (u.startsWith('http')) return u
  return `${BACKEND}${u}`
}
