'use client'

// Client half of the homepage. The server route (app/page.js) fetches
// the halls + cities and passes them as initial props so the featured
// strip and stats render with real data in the initial HTML. This
// component owns all the interactive bits: the search bar, budget
// matcher modal, count-up stats, framer-motion animations.
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, ShieldCheck, HeartHandshake, Clock } from 'lucide-react'
import SearchBar from '@/components/search/SearchBar'
import CategoryShowcase from '@/components/vendors/CategoryShowcase'
import BudgetMatcher from '@/components/search/BudgetMatcher'
import Modal, { ModalHeader } from '@/components/ui/Modal'
import PromoBanner from '@/components/ui/PromoBanner'
import { DEFAULT_CITY } from '@/lib/utils/format'
import { HERO_IMAGE, VENUE_FALLBACK, VENUE_IMAGES } from '@/lib/utils/images'
import { useCountUp } from '@/lib/hooks/useCountUp'
import { hallsApi } from '@/lib/api/halls'

export default function HomePageClient({ initialHalls, initialCities, initialStats }) {
  const router = useRouter()
  const navigate = router.push
  const [budgetOpen, setBudgetOpen] = useState(false)

  const halls = initialHalls || []
  const cities = initialCities || []

  // Refetch stats on the client so the tiles update automatically when
  // an admin/hall-owner adds a new hall — even without a full page
  // reload. `initialStats` (from the server render) seeds the query
  // so there's no flash of the old numbers.
  const { data: statsData } = useQuery({
    queryKey: ['hall-stats'],
    queryFn: () => hallsApi.getStats(),
    initialData: initialStats ? { data: initialStats } : undefined,
    staleTime: 5 * 60 * 1000,  // refresh at most every 5 min
  })
  const byCity = statsData?.data?.byCity || {}
  const totalVenues = statsData?.data?.totalVenues || halls.length || 0
  const citiesCovered = statsData?.data?.citiesCovered || cities.length || 0

  // Featured strip: take 3 highest-rated halls across ALL cities (the
  // server route now fetches without a city filter). Falls back to the
  // first 3 if rating isn't available.
  const featured = [...halls]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 3)

  // Dynamic stat tiles — every number comes from the backend so it
  // updates automatically when halls are added/removed.
  const stats = [
    { val: `${totalVenues || 0}+`, lbl: 'Total Venues' },
    { val: `${byCity.Islamabad || 0}+`, lbl: 'Islamabad Venues' },
    { val: `${citiesCovered}`, lbl: 'Cities Covered' },
    { val: '24hr', lbl: 'Booking Window' },
  ]

  return (
    <div>
      {/* ── HERO ─────────────────────────────────────────────────── */}
      {/* overflow-visible (NOT hidden) so the SearchBar service dropdown
          can extend over the stats section below. The decorative image
          + gradient layers are clipped by their own inset-0 wrapper. */}
      <section className="relative bg-hero overflow-visible">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={HERO_IMAGE}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-burg-ink/70 via-burg-ink/40 to-burg-ink/80" />
          <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23C9A24B'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/svg%3E")` }}
          />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-12 sm:pb-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-gold/15 border border-gold/30 rounded-full px-4 py-1.5 text-gold text-xs font-semibold mb-5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
            Pakistan&apos;s all-in-one wedding platform
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="font-playfair text-white text-3xl sm:text-5xl md:text-6xl font-bold leading-[1.1] mb-4"
          >
            Plan Your Perfect<br />
            <em className="text-gradient not-italic font-extrabold">Pakistani Wedding</em>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/65 text-sm sm:text-base max-w-xl mx-auto mb-8"
          >
            Venues, caterers, decorators, makeup artists and more — across Islamabad, Karachi and Lahore. Real pricing, verified reviews, one-tap booking.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <SearchBar />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-7 text-white/55 text-xs"
          >
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} className="text-gold" /> Verified vendors</span>
            <span className="inline-flex items-center gap-1.5"><HeartHandshake size={13} className="text-gold" /> Real reviews</span>
            <span className="inline-flex items-center gap-1.5"><Clock size={13} className="text-gold" /> 24-hour booking hold</span>
          </motion.div>
        </div>
      </section>

      {/* ── STATS ────────────────────────────────────────────────── */}
      <section className="bg-cream py-10 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 text-center">
          {stats.map((s, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 18, scale: 0.92 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 220, damping: 18 }}
              whileHover={{ y: -4 }}
              className="group"
            >
              <Stat value={s.val} label={s.lbl} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CATEGORY SHOWCASE ─────────────────────────────────────── */}
      <CategoryShowcase onBudgetClick={() => setBudgetOpen(true)} />

      {/* ── FEATURED VENUES STRIP ─────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="section-eyebrow mb-2">Top picks across Pakistan</p>
              <h2 className="font-playfair text-2xl sm:text-3xl font-bold text-burg-dark">Featured venues near you</h2>
            </div>
            <button onClick={() => navigate('/halls')} className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-burg hover:text-gold-dark transition-colors">
              View all <ArrowRight size={15} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {featured.map((h, i) => (
              <motion.button
                key={h._id}
                onClick={() => navigate(`/halls/${h._id}`)}
                initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="group relative overflow-hidden rounded-3xl aspect-[4/3] text-left shadow-card hover:shadow-card-lg transition-shadow"
              >
                <img src={h.img} alt={h.name} loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => { e.target.src = VENUE_IMAGES[h.type] || VENUE_FALLBACK }} />
                <div className="absolute inset-0 bg-gradient-to-t from-burg-ink/85 via-burg-dark/30 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-4">
                  <div className="text-gold-light text-[11px] font-semibold uppercase tracking-wide mb-1">{h.area} · {h.type}</div>
                  <h3 className="font-playfair text-white text-lg font-bold leading-tight text-shadow-sm line-clamp-2">{h.name}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-gold-light font-playfair font-bold text-sm">PKR {Number(h.price).toLocaleString()}</span>
                    <span className="text-white/50 text-[11px]">· Up to {h.capacity.toLocaleString()} guests</span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
          <button onClick={() => navigate('/halls')} className="sm:hidden mt-4 btn-outline w-full py-2.5 text-sm">
            View all venues <ArrowRight size={15} />
          </button>
        </section>
      )}

      {/* ── BUDGET MATCHER (modal, opened from the Budget tile) ── */}
      <Modal open={budgetOpen} onClose={() => setBudgetOpen(false)} maxWidth="max-w-3xl">
        <ModalHeader title="Find your perfect hall"
          subtitle="Enter your budget — we'll match the best venue for you."
          onClose={() => setBudgetOpen(false)} gold />
        <BudgetMatcher variant="modal" />
      </Modal>

      {/* ── PROMO BANNERS ─────────────────────────────────────────── */}
      <div className="pb-16 sm:pb-24">
        <PromoBanner
          title={`Wedding Venues in ${DEFAULT_CITY}`}
          tagline="Your dream wedding deserves a venue as unforgettable as the day itself — discover handpicked halls across the city."
          body="Compare transparent per-event pricing, guest capacity, real amenities and verified reviews for every venue, then book the one that feels right."
          img="/images/venues/venue-hotel.jpg"
          ctaLabel="Browse Halls"
          onCtaClick={() => navigate(`/halls?city=${DEFAULT_CITY}`)}
        />
      </div>
    </div>
  )
}

// One stats tile. The number counts up from 0 → value when the tile
// scrolls into view (see useCountUp); the label fades in just after.
// Non-numeric suffixes like "+" and "hr" are preserved on the count.
function Stat({ value, label }) {
  const [ref, display] = useCountUp(value)
  return (
    <div ref={ref} className="text-center">
      <motion.div
        initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
        viewport={{ once: true }} transition={{ delay: 0.15 }}
        className="font-playfair text-2xl sm:text-4xl font-bold text-burg group-hover:text-gold-dark transition-colors tabular-nums"
      >
        {display}
      </motion.div>
      <div className="text-ink-muted text-[11px] sm:text-sm mt-1 uppercase tracking-wide">{label}</div>
    </div>
  )
}
