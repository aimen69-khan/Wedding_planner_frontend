'use client'

// Client half of the vendor category page. Receives the initial
// vendor list (fetched server-side) so the grid renders with real
// data immediately, then re-fetches when the user switches city
// via the pills.
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { MapPin } from 'lucide-react'
import { authApi } from '@/lib/api/auth'
import VendorCard from '@/components/vendors/VendorCard'
import Spinner from '@/components/ui/Spinner'
import { PAKISTANI_CITIES, DEFAULT_CITY } from '@/lib/utils/format'

export default function VendorCategoryClient({ role, label, icon, initialVendors, initialCity }) {
  const router = useRouter()
  const pathname = usePathname()
  // Next.js returns the params object directly (NOT a [value] tuple like
  // react-router). It can be null during SSR, so guard with optional chaining.
  const searchParams = useSearchParams()
  const city = searchParams?.get('city') || initialCity || ''

  // Re-fetch when the city changes (client-side); the initial render
  // uses initialVendors passed from the server so there's no flash.
  const { data, isLoading, isError } = useQuery({
    queryKey: ['vendors', role, city],
    queryFn: () => authApi.getVendors(role, city ? { city } : {}),
    enabled: !!role,
    initialData: initialVendors?.length ? { data: { vendors: initialVendors } } : undefined,
  })

  const vendors = (data?.data?.vendors) || initialVendors || []
  const activeCity = city || DEFAULT_CITY

  const changeCity = (c) => {
    const params = new URLSearchParams(searchParams?.toString() || '')
    if (c) params.set('city', c); else params.delete('city')
    const qs = params.toString()
    router.push(`/vendors/${role}${qs ? `?${qs}` : ''}`)
  }

  return (
    <div className="pb-safe">
      {/* Branded header */}
      <div className="bg-burg-dark text-white relative overflow-hidden">
        <div className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-10 w-64 h-64 rounded-full bg-rose/10 blur-3xl" />
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-7 relative z-10">
          <button onClick={() => router.push('/')} className="text-white/50 hover:text-gold text-xs font-semibold mb-3 inline-flex items-center gap-1.5 transition-colors">
            ← Back to Home
          </button>
          <div className="flex items-center gap-3 mb-1">
            <span className="w-12 h-12 rounded-2xl bg-gold/15 border border-gold/30 flex items-center justify-center text-2xl">{icon}</span>
            <div>
              <h1 className="font-playfair text-2xl sm:text-3xl font-bold">{label} in <span className="text-gold">{activeCity}</span></h1>
              <p className="text-white/55 text-sm mt-0.5">
                {vendors.length} vendor{vendors.length !== 1 ? 's' : ''}{city ? ` in ${city}` : ' across Pakistan'}
              </p>
            </div>
          </div>

          {/* City pills */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1 pb-1 mt-4">
            <CityPill label="All Cities" active={!city} onClick={() => changeCity('')} />
            {PAKISTANI_CITIES.slice(0, 6).map((c) => (
              <CityPill key={c} label={c} active={city === c} onClick={() => changeCity(c)} />
            ))}
          </div>
        </div>
      </div>

      <main className="max-w-screen-2xl mx-auto p-4 sm:p-7">
        {isLoading ? (
          <div className="flex flex-col items-center py-20 gap-4">
            <Spinner size="lg" />
            <p className="text-ink-muted">Loading vendors…</p>
          </div>
        ) : isError ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-700">
            <p className="font-bold mb-1">⚠️ Could not connect to backend</p>
            <p className="text-sm">Make sure the Express server is running.</p>
          </div>
        ) : !vendors.length ? (
          <div className="text-center py-20 text-ink-muted">
            <div className="text-5xl mb-4 animate-float inline-block">{icon}</div>
            <h3 className="font-playfair text-xl text-ink mb-2">No {label.toLowerCase()} here yet</h3>
            <p>Try another city, or be the first to register in {activeCity}!</p>
            <button onClick={() => changeCity('')} className="btn-outline mt-5 text-sm py-2 px-5">Show all cities</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {vendors.map((v, i) => <VendorCard key={v._id} vendor={v} index={i} />)}
          </div>
        )}
      </main>
    </div>
  )
}

function CityPill({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
        active ? 'bg-gold text-burg-ink' : 'bg-white/10 text-white/70 hover:bg-white/20'
      }`}
    >
      {active ? <MapPin size={13} /> : null} {label}
    </button>
  )
}
