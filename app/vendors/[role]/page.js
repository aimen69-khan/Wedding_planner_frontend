import { Suspense } from 'react'
import VendorCategoryClient from '@/components/vendors/VendorCategoryClient'
import { serverAuth } from '@/lib/api/server'
import { VENDOR_CATS, ROLE_LABELS, ROLE_ICONS, DEFAULT_CITY } from '@/lib/utils/format'
import { notFound } from 'next/navigation'

// Validate the role is a real vendor category before rendering.
const validRoles = new Set(VENDOR_CATS.map((c) => c.role).concat(Object.keys(ROLE_LABELS)))

// ── generateMetadata (server-side, per-role + per-city) ──
export async function generateMetadata({ params, searchParams }) {
  const { role } = params
  if (!validRoles.has(role)) return { title: 'Vendors' }
  const city = searchParams?.city || ''
  const cat = VENDOR_CATS.find((c) => c.role === role)
  const label = cat?.label || ROLE_LABELS[role] || 'Vendors'
  const activeCity = city || DEFAULT_CITY
  const title = `${label} in ${activeCity}`
  const description = `Browse verified ${label.toLowerCase()} in ${activeCity}, Pakistan. Real prices, portfolios and reviews — book ${label.toLowerCase()} for your wedding directly on Mehfil Bithao.`
  const path = `/vendors/${role}${city ? `?city=${encodeURIComponent(city)}` : ''}`
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} | Mehfil Bithao`, description, url: `https://mehfilbithao.pk${path}` },
  }
}

// Server component — fetch vendors for this role/city on the server
// so the listing grid renders with real vendor data in the initial
// HTML (SEO win). Client component owns the city switcher.
export default async function VendorCategoryPage({ params, searchParams }) {
  const { role } = params
  if (!validRoles.has(role)) notFound()
  const city = searchParams?.city || ''
  const data = await serverAuth.getVendors(role, city ? { city } : {})
  const vendors = data?.data?.vendors || []
  const cat = VENDOR_CATS.find((c) => c.role === role)
  const label = cat?.label || ROLE_LABELS[role] || 'Vendors'
  const icon = cat?.icon || ROLE_ICONS[role] || '🔍'

  return (
    // <Suspense> is required by Next.js because VendorCategoryClient
    // calls useSearchParams() — a client-only hook.
    <Suspense fallback={<div className="p-10 text-center text-ink-muted">Loading vendors…</div>}>
      <VendorCategoryClient role={role} label={label} icon={icon} initialVendors={vendors} initialCity={city} />
    </Suspense>
  )
}
