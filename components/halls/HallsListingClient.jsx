'use client'

// Client half of the halls listing. Owns the filters, sort, city
// switcher and mobile filter sheet. Fetches halls + areas from the
// backend via TanStack Query (client-side, because the filters
// re-fetch as the user changes city).
import { useState, useMemo, useEffect } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { SlidersHorizontal, X, MapPin } from 'lucide-react'
import { hallsApi } from '@/lib/api/halls'
import HallCard from '@/components/halls/HallCard'
import HallFilters from '@/components/halls/HallFilters'
import Spinner from '@/components/ui/Spinner'
import { fmtPKR, PAKISTANI_CITIES, DEFAULT_CITY } from '@/lib/utils/format'

const DEFAULT_FILTERS = { area: 'all', type: 'all', cap: 'all', maxPrice: 4000000, minRating: 0 }

export default function HallsListingClient({ initialSearchParams = {} }) {
  // Next.js returns the params object directly (NOT a [value, setter]
  // tuple like react-router). It can be null during SSR, so guard with ?.
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const budgetParam = searchParams?.get('budget')
  const nameQuery = searchParams?.get('q') || ''
  const city = searchParams?.get('city') || ''

  const [filters, setFilters] = useState(() => {
    // Seed filters from URL (budget matcher passes cap + area).
    const f = { ...DEFAULT_FILTERS }
    if (initialSearchParams.cap) f.cap = initialSearchParams.cap
    if (initialSearchParams.area) f.area = initialSearchParams.area
    return f
  })
  const [sort, setSort] = useState('rating')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const budget = budgetParam ? parseInt(budgetParam, 10) : null

  const { data: hallsData, isLoading, isError } = useQuery({
    queryKey: ['halls', city],
    // limit 500 so all 142 halls load in one request even for
    // "All Cities" (Karachi alone is 75). The backend caps at 500.
    queryFn: () => hallsApi.getAll({ limit: 500, ...(city ? { city } : {}) }),
  })

  // ── BULLETPROOF FALLBACK ───────────────────────────────────────
  // If the city-filtered query returns ZERO halls (which happens when
  // the MongoDB `city` field is missing/empty on the halls — an old
  // database the backend backfill hasn't repaired, or a backend that
  // crashed on boot before the backfill ran), fall back to fetching
  // ALL halls (no city filter) and filter client-side by matching the
  // selected city against the hall's `city`, `fullLocation` and `area`
  // fields. This guarantees Karachi (and every other city) ALWAYS
  // shows its venues, no matter the DB state. The backend remains the
  // source of truth; this is purely a defensive client-side safety net.
  const cityEmpty = !!city && (hallsData?.data?.halls?.length || 0) === 0 && !isLoading
  const { data: fallbackData } = useQuery({
    queryKey: ['halls', 'fallback-all'],
    queryFn: () => hallsApi.getAll({ limit: 500 }),
    enabled: cityEmpty,
  })

  const { data: areasData } = useQuery({
    queryKey: ['areas', city],
    queryFn: () => hallsApi.getAreas(city ? { city } : {}),
  })

  let halls = hallsData?.data?.halls || []
  // Apply the client-side fallback: filter the full list down to the
  // selected city by matching any of city/fullLocation/area. We match
  // the city name anywhere in the location text (case-insensitive) so
  // a hall in "Gulshan-e-Iqbal, Karachi" is recognised as Karachi
  // even if its `city` field is empty/missing.
  if (cityEmpty && fallbackData?.data?.halls?.length) {
    const c = city.trim().toLowerCase()
    halls = fallbackData.data.halls.filter((h) => {
      const hc = (h.city || '').toLowerCase()
      const hl = (h.fullLocation || '').toLowerCase()
      const ha = (h.area || '').toLowerCase()
      return hc === c || hl.includes(c) || ha.includes(c)
    })
  }

  const areas = areasData?.data?.areas || []
  const activeCity = city || DEFAULT_CITY

  // The budget matcher navigates to /halls?budget=..&city=..&cap=..&area=..
  // carrying a `budget` price ceiling. If that budget is lower than every
  // venue in the selected city (Karachi tops out at ~4.2M; many halls cost
  // 15-35L), the client-side `price <= budget` filter would wipe the grid
  // to "0 venues" — even though the same venues show under "All Cities"
  // (which the user visits with no budget param). Defend against a budget
  // no hall in this city can satisfy by treating it as "no budget" so the
  // city always shows its real venues; the sidebar maxPrice slider still
  // lets the user narrow the range deliberately.
  const effectiveBudget = (budget && halls.length && halls.every(x => x.price > budget)) ? null : budget

  // If an area was seeded from the URL (budget matcher) but it isn't a
  // real area in the currently selected city, drop it to 'all' instead
  // of silently zeroing the grid. (E.g. matcher sent area=Clifton with
  // a city whose halls don't use "Clifton".)
  useEffect(() => {
    if (filters.area !== 'all' && areas.length && !areas.includes(filters.area)) {
      setFilters(f => ({ ...f, area: 'all' }))
    }
  }, [areas, filters.area])

  const filtered = useMemo(() => {
    let h = halls.filter(x => x.active !== false)
    if (nameQuery) h = h.filter(x => x.name.toLowerCase().includes(nameQuery.toLowerCase()))
    if (filters.area !== 'all') h = h.filter(x => x.area === filters.area)
    if (filters.type !== 'all') h = h.filter(x => x.type === filters.type)
    if (filters.cap !== 'all') {
      const c = +filters.cap
      if (c === 200)  h = h.filter(x => x.capacity < 200)
      if (c === 500)  h = h.filter(x => x.capacity >= 200 && x.capacity < 500)
      if (c === 1000) h = h.filter(x => x.capacity >= 500 && x.capacity < 1000)
      if (c === 1500) h = h.filter(x => x.capacity >= 1000)
    }
    h = h.filter(x => x.price <= filters.maxPrice)
    if (filters.minRating > 0) h = h.filter(x => x.rating >= filters.minRating)
    if (effectiveBudget) h = h.filter(x => x.price <= effectiveBudget)
    if (sort === 'rating')     h = [...h].sort((a, b) => b.rating - a.rating)
    if (sort === 'price_asc')  h = [...h].sort((a, b) => a.price - b.price)
    if (sort === 'price_desc') h = [...h].sort((a, b) => b.price - a.price)
    if (sort === 'capacity')   h = [...h].sort((a, b) => b.capacity - a.capacity)
    if (sort === 'reviews')    h = [...h].sort((a, b) => b.reviews - a.reviews)
    return h
  }, [halls, filters, sort, effectiveBudget, nameQuery])

  // Strip the budget-matcher URL params (budget/cap/area) so they don't
  // follow the user across cities and silently empty the grid. Keeps
  // `q` (name search) and `city` only.
  const stripMatcherParams = (params) => {
    params.delete('budget')
    params.delete('cap')
    params.delete('area')
    return params
  }

  const changeCity = (c) => {
    const next = stripMatcherParams(new URLSearchParams(searchParams?.toString() || ''))
    if (c) next.set('city', c); else next.delete('city')
    // Reset the location/type/price/capacity filters whenever the city
    // changes. Otherwise a filter picked on another city (e.g. area
    // "F-6" from Islamabad, which doesn't exist in Karachi) survives
    // the switch and makes the new city show "No venues found".
    setFilters({ ...DEFAULT_FILTERS })
    router.push(`${pathname}${next.toString() ? `?${next.toString()}` : ''}`)
  }

  // "Clear all filters" must also clear the URL params (budget/cap/area/q)
  // — not just the sidebar state — otherwise a leftover `budget=300000`
  // keeps the grid empty even after the user clicks Clear.
  const clearAll = () => {
    setFilters({ ...DEFAULT_FILTERS })
    const next = new URLSearchParams(searchParams?.toString() || '')
    next.delete('budget'); next.delete('cap'); next.delete('area'); next.delete('q')
    router.push(`${pathname}${next.toString() ? `?${next.toString()}` : ''}`, { scroll: false })
  }

  return (
    <div className="pb-safe">
      {/* Header strip with city switcher */}
      <div className="bg-burg-dark text-white">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6">
          <h1 className="font-playfair text-2xl sm:text-3xl font-bold mb-1">
            Wedding Venues in <span className="text-gold">{activeCity}</span>
          </h1>
          <p className="text-white/60 text-sm mb-4">
            {filtered.length} venue{filtered.length !== 1 ? 's' : ''}
            {filters.area !== 'all' ? ` in ${filters.area}` : ''}
            {effectiveBudget ? ` within PKR ${fmtPKR(effectiveBudget)}` : ''}
            {nameQuery ? ` matching "${nameQuery}"` : ''}
          </p>

          {/* City pills */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1 pb-1">
            <CityPill label="All Cities" active={!city} onClick={() => changeCity('')} />
            {PAKISTANI_CITIES.slice(0, 6).map((c) => (
              <CityPill key={c} label={c} active={city === c} onClick={() => changeCity(c)} />
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto flex">
        {/* Desktop sidebar */}
        <div className="hidden md:block">
          <HallFilters areas={areas} filters={filters} onChange={setFilters} />
        </div>

        <main className="flex-1 p-4 sm:p-7 min-w-0">
          <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="md:hidden flex items-center gap-1.5 border border-blush-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-burg hover:bg-blush transition-colors bg-white"
            >
              <SlidersHorizontal size={14} /> Filters
            </button>

            <select value={sort} onChange={e => setSort(e.target.value)}
              className="px-3 py-2 border-2 border-blush-2 rounded-xl bg-white text-sm outline-none focus:border-gold cursor-pointer ml-auto">
              <option value="rating">⭐ Top Rated</option>
              <option value="price_asc">💰 Price: Low → High</option>
              <option value="price_desc">💎 Price: High → Low</option>
              <option value="capacity">👥 Most Capacity</option>
              <option value="reviews">💬 Most Reviewed</option>
            </select>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center py-20 gap-4">
              <Spinner size="lg" />
              <p className="text-ink-muted">Loading venues from MongoDB…</p>
            </div>
          ) : isError ? (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-700">
              <p className="font-bold mb-1">⚠️ Could not connect to backend</p>
              <p className="text-sm">Make sure the Express server is running: <code className="bg-red-100 px-1 rounded">npm run dev</code> in the backend folder</p>
            </div>
          ) : !filtered.length ? (
            <div className="text-center py-20 text-ink-muted">
              <div className="text-5xl mb-4 animate-float inline-block">🏛️</div>
              <h3 className="font-playfair text-xl text-ink mb-2">No venues found</h3>
              <p className="mb-5">Try a different city or adjust your filters.</p>
              <button
                onClick={clearAll}
                className="btn-primary px-6 py-2.5 text-sm"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
              {filtered.map((hall, i) => (
                <HallCard key={hall._id} hall={hall} index={i} budget={budget} />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Mobile filter bottom sheet */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-burg-ink/70 backdrop-blur-sm z-50 md:hidden"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
            />
            <motion.div
              className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-white rounded-t-3xl shadow-2xl max-h-[85vh] overflow-y-auto animate-scale-in"
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            >
              <div className="sticky top-0 bg-white flex items-center justify-between px-4 py-3 border-b border-blush-2">
                <span className="font-bold text-burg">Filters</span>
                <button onClick={() => setMobileFiltersOpen(false)} className="w-9 h-9 rounded-full flex items-center justify-center text-ink-muted hover:bg-cream">
                  <X size={18} />
                </button>
              </div>
              <div className="block">
                <HallFilters areas={areas} filters={filters} onChange={setFilters} />
              </div>
              <div className="sticky bottom-0 bg-white border-t border-blush-2 p-3">
                <button onClick={() => setMobileFiltersOpen(false)} className="btn-gold w-full py-3">
                  Show {filtered.length} venue{filtered.length !== 1 ? 's' : ''}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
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
