import { Suspense } from 'react'
import HallsListingClient from '@/components/halls/HallsListingClient'

// ── generateMetadata (server-side, per-city) ──
// Replaces the old <Seo/> helmet tag. Reads the `city` search param
// from the URL so /halls?city=Karachi gets a unique title/description
// and canonical — rendered into the initial server HTML.
export async function generateMetadata({ searchParams }) {
  const city = searchParams?.city || ''
  const title = city ? `Wedding Halls in ${city}` : 'Wedding Halls in Pakistan'
  const description = city
    ? `Browse and book verified wedding halls, marquees and banquets in ${city}. Real capacity, transparent per-head pricing, amenities and reviews — plus a smart budget matcher.`
    : 'Browse and book verified wedding halls, marquees and banquets across Pakistan. Real capacity, transparent per-head pricing, amenities and reviews — plus a smart budget matcher.'
  const path = city ? `/halls?city=${encodeURIComponent(city)}` : '/halls'
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} | Mehfil Bithao`, description, url: `https://mehfilbithao.pk${path}` },
  }
}

export default function HallsListingPage({ searchParams }) {
  // Pass the search params in as initial values so the client
  // component hydrates with the right city/budget/name query already
  // applied (no flash of all-cities-then-filter).
  //
  // <Suspense> is required by Next.js because HallsListingClient calls
  // useSearchParams() — a client-only hook. Without it the build fails
  // with "useSearchParams() should be wrapped in a suspense boundary".
  return (
    <Suspense fallback={<div className="p-10 text-center text-ink-muted">Loading venues…</div>}>
      <HallsListingClient initialSearchParams={searchParams || {}} />
    </Suspense>
  )
}
