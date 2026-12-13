import { Suspense } from 'react'
import HomePageClient from '@/components/home/HomePageClient'

export const dynamic = 'force-dynamic'
import { serverHalls } from '@/lib/api/server'

// ── Per-page metadata (replaces the old <Seo/> + react-helmet) ──
// In the Vite version this lived in HomePage.jsx via react-helmet-async.
// Here it's a server-rendered `metadata` export, so the title,
// description, canonical, Open Graph tags and WebSite JSON-LD are
// all present in the initial HTML Google crawls — no JS needed.
export const metadata = {
  title: 'Wedding Venues, Vendors & Planners in Pakistan',
  description:
    'Plan your Pakistani wedding on one platform. Browse verified wedding halls, caterers, decorators, makeup artists, henna artists, wedding cars and bridal wear across Islamabad, Karachi and Lahore — with transparent pricing and a smart budget matcher.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Mehfil Bithao — Wedding Venues, Vendors & Planners',
    description:
      'Browse verified wedding halls, caterers, decorators, makeup artists, henna artists, wedding cars and bridal wear across Pakistan. Transparent pricing and a smart budget matcher.',
    url: 'https://mehfilbithao.pk',
    images: ['/images/general/general-hero.jpg'],
  },
  other: {
    // WebSite + SearchAction JSON-LD — tells Google this is a site
    // with a search facility, which can earn a sitelinks search box.
    'ld:website': JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Mehfil Bithao',
      url: 'https://mehfilbithao.pk',
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://mehfilbithao.pk/halls?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    }),
  },
}

// Fetch halls + cities + per-city stats server-side so the featured
// venues strip AND the stat tiles render with real data in the
// initial HTML (SEO win). Stats come from /halls/stats so the
// homepage counts update automatically when halls are added — no
// more hardcoded "75+" numbers. Fetch ALL halls (no city filter)
// for the featured strip so Karachi/Lahore venues show too.
// Falls back gracefully to empty arrays if the backend is down.
export default async function HomePage() {
  const [hallsData, citiesData, statsData] = await Promise.all([
    serverHalls.getAll({ limit: 200 }),
    serverHalls.getCities(),
    serverHalls.getStats(),
  ])

  return (
    // <Suspense> is required by Next.js because HomePageClient renders
    // <SearchBar>, which calls useSearchParams() — a client-only hook.
    <Suspense fallback={<div className="p-10 text-center text-ink-muted">Loading…</div>}>
      <HomePageClient
        initialHalls={hallsData?.data?.halls || []}
        initialCities={citiesData?.data?.cities || []}
        initialStats={statsData?.data || null}
      />
    </Suspense>
  )
}
