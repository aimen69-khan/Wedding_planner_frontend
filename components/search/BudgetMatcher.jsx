'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { Wallet, Users, MapPin, Sparkles, ArrowRight, Star, ShieldCheck } from 'lucide-react'
import { hallsApi } from '@/lib/api/halls'
import { fmtPKR, TYPE_LABELS, PAKISTANI_CITIES, DEFAULT_CITY } from '@/lib/utils/format'
import { VENUE_IMAGES, VENUE_FALLBACK } from '@/lib/utils/images'

// City-aware: areas are loaded per city from the backend, but we
// fall back to a curated list of Islamabad areas so the matcher is
// useful even before the areas API call resolves.
const CITY_AREAS = {
  Islamabad: ['Any Area', 'F-6', 'F-7', 'F-8', 'F-11', 'G-6', 'G-9', 'G-10', 'G-11', 'E-7', 'Blue Area', 'Bani Gala', 'Bhara Kahu'],
  Karachi:   ['Any Area', 'Clifton', 'DHA', 'PECHS', 'Gulshan-e-Iqbal', 'North Nazimabad', 'Saddar', 'Johar', 'Jauhar', 'Bahria Town'],
  Lahore:   ['Any Area', 'DHA', 'Gulberg', 'Model Town', 'Johar Town', 'Bahria Town', 'Garden Town'],
}
const DEFAULT_AREAS = ['Any Area', 'Clifton', 'DHA', 'PECHS', 'Gulshan-e-Iqbal', 'North Nazimabad', 'Saddar']

const GUEST_OPTIONS = [
  { label: 'Any size', val: 'all' },
  { label: 'Under 200', val: '200' },
  { label: '200 – 500', val: '500' },
  { label: '500 – 1000', val: '1000' },
  { label: '1000+', val: '1500' },
]

// Score a hall against the user's budget/city/guests/area. Higher is
// better. A hall that fits the guest count well and is priced below
// budget scores highest; a hall that's over budget or can't fit the
// guests is filtered out entirely (returns -1).
function scoreHall(hall, budget, guests, area) {
  if (hall.price > budget) return -1
  let score = 0
  // Reward saving money (the more budget left, the better) — but
  // don't over-reward very cheap halls, so we still surface nice ones.
  const budgetHeadroom = (budget - hall.price) / budget
  score += budgetHeadroom * 40
  // Guest fit: a hall that comfortably holds the guests (with a
  // little headroom) is ideal; one at exactly capacity is a tight fit.
  if (guests && guests !== 'all') {
    const g = +guests
    const c = hall.capacity
    if (c < g) return -1
    const ratio = g / c
    if (ratio >= 0.5 && ratio <= 0.9) score += 30          // sweet spot
    else if (ratio > 0.9) score += 15                     // tight fit
    else score += Math.max(0, 30 - (0.5 - ratio) * 60)    // too big
  }
  // Rating bonus.
  score += (hall.rating || 0) * 5
  // Verified venues get a small trust bump.
  if (hall.verified) score += 3
  // Area match is a strong signal when the user picked one.
  if (area && area !== 'Any Area' && hall.area === area) score += 15
  return score
}

export default function BudgetMatcher({ variant = 'section' }) {
  const router = useRouter()
  const navigate = router.push
  const [budget, setBudget] = useState('')
  const [guests, setGuests] = useState('all')
  const [city, setCity] = useState(DEFAULT_CITY)
  const [area, setArea] = useState('Any Area')
  const [match, setMatch] = useState(null)        // the perfect-match hall
  const [matchCount, setMatchCount] = useState(0)
  const [searched, setSearched] = useState(false)

  const areas = CITY_AREAS[city] || DEFAULT_AREAS

  // Load the city's halls up front so we can score them instantly on
  // submit without a second round-trip.
  const { data: hallsData } = useQuery({
    queryKey: ['budget-halls', city],
    queryFn: () => hallsApi.getAll({ limit: 200, ...(city ? { city } : {}) }),
  })
  const halls = hallsData?.data?.halls || []

  const findMatch = () => {
    const v = parseInt(budget, 10)
    if (!v || v < 100000) {
      toast.error('Enter a realistic budget (minimum PKR 100,000).')
      return
    }
    const candidates = halls
      .filter((h) => h.active !== false)
      .map((h) => ({ hall: h, score: scoreHall(h, v, guests, area) }))
      .filter((c) => c.score >= 0)
      .sort((a, b) => b.score - a.score)

    setSearched(true)
    setMatchCount(candidates.length)
    setMatch(candidates[0]?.hall || null)
    if (!candidates.length) {
      toast(`No venues in ${city} fit that budget — try raising it.`, { icon: '💡' })
    } else {
      toast.success('Perfect match found! 🎊')
    }
  }

  const seeAllMatches = () => {
    const params = new URLSearchParams()
    params.set('budget', parseInt(budget, 10))
    params.set('city', city)
    if (guests !== 'all') params.set('cap', guests)
    if (area !== 'Any Area') params.set('area', area)
    navigate(`/halls?${params.toString()}`)
  }

  // In modal variant we drop the outer section + padding (the modal
  // provides its own chrome) and trim the intro copy so it fits.
  const Wrapper = variant === 'modal' ? 'div' : 'section'
  const wrapperClass = variant === 'modal'
    ? ''
    : 'max-w-4xl mx-auto px-4 sm:px-6 pb-16'

  return (
    <Wrapper className={wrapperClass}>
      <div className="relative overflow-hidden rounded-3xl bg-burg-gradient p-6 sm:p-8 md:p-10">
        <div className="absolute -top-20 -right-16 w-56 h-56 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-10 w-64 h-64 rounded-full bg-rose/10 blur-3xl" />

        <div className="relative z-10 text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-gold/15 border border-gold/30 rounded-full px-4 py-1.5 text-gold text-xs font-semibold mb-3">
            <Sparkles size={13} /> Smart Matching
          </div>
          <h2 className="font-playfair text-white text-2xl md:text-3xl font-bold">
            Tell us your budget — we'll find the perfect hall
          </h2>
          <p className="text-white/55 text-sm mt-1.5">
            Enter your budget, city and guest count — we score every venue and show you the best fit.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          <Field icon={Wallet} label="Budget (PKR)">
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') findMatch() }}
              placeholder="e.g. 1,000,000"
              className="w-full bg-transparent text-white placeholder-white/35 text-sm outline-none"
            />
          </Field>
          <Field icon={MapPin} label="City">
            <select
              value={city}
              onChange={(e) => { setCity(e.target.value); setArea('Any Area'); setMatch(null); setSearched(false) }}
              className="w-full bg-transparent text-white text-sm outline-none [&>option]:text-burg-dark"
            >
              {PAKISTANI_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field icon={MapPin} label="Preferred Area">
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full bg-transparent text-white text-sm outline-none [&>option]:text-burg-dark"
            >
              {areas.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </Field>
          <Field icon={Users} label="Guest Count">
            <select
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="w-full bg-transparent text-white text-sm outline-none [&>option]:text-burg-dark"
            >
              {GUEST_OPTIONS.map((g) => <option key={g.val} value={g.val}>{g.label}</option>)}
            </select>
          </Field>
        </div>

        <div className="relative z-10 flex justify-center">
          <button
            onClick={findMatch}
            className="flex items-center gap-2 bg-gold text-burg-ink font-bold text-sm px-8 py-3.5 rounded-2xl hover:bg-gold-light hover:shadow-gold transition-all active:scale-95"
          >
            <Sparkles size={16} /> Find My Perfect Hall
          </button>
        </div>
      </div>

      {/* ── RESULT ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {searched && (
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mt-5"
          >
            {match ? (
              <>
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <span className="badge badge-gold"><Sparkles size={12} /> Perfect Match</span>
                  <span className="text-xs text-ink-muted">{matchCount} venue{matchCount !== 1 ? 's' : ''} fit your budget in {city}</span>
                </div>

                <button
                  onClick={() => navigate(`/halls/${match._id}`)}
                  className="group w-full text-left bg-white rounded-3xl border-2 border-gold/40 shadow-card overflow-hidden grid grid-cols-1 sm:grid-cols-[2fr_3fr] hover:shadow-card-lg transition-shadow"
                >
                  <div className="relative h-44 sm:h-auto sm:min-h-[200px] overflow-hidden">
                    <img src={match.img} alt={match.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => { e.target.src = VENUE_IMAGES[match.type] || VENUE_FALLBACK }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-burg-ink/60 to-transparent sm:bg-gradient-to-r" />
                    {match.verified && (
                      <span className="absolute top-3 left-3 badge badge-verified"><ShieldCheck size={11} /> Verified</span>
                    )}
                  </div>
                  <div className="p-5 flex flex-col justify-center">
                    <div className="text-[11px] font-bold text-gold-dark uppercase tracking-wide mb-1">{match.area} · {match.city} · {TYPE_LABELS[match.type] || match.type}</div>
                    <h3 className="font-playfair text-xl font-bold text-burg-dark mb-2 group-hover:text-gold-dark transition-colors">{match.name}</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-soft mb-3">
                      <span className="flex items-center gap-1"><Users size={12} /> Up to {match.capacity.toLocaleString()} guests</span>
                      <span className="flex items-center gap-1"><Star size={12} className="text-gold fill-gold" /> {match.rating} ({match.reviews || 0})</span>
                    </div>
                    <div className="flex items-end justify-between flex-wrap gap-2">
                      <div>
                        <div className="font-playfair text-2xl font-bold text-burg">PKR {fmtPKR(match.price)}</div>
                        <div className="text-[11px] text-ink-muted">
                          {parseInt(budget, 10) - match.price > 0
                            ? <span className="text-green-700 font-semibold">Saves you PKR {fmtPKR(parseInt(budget, 10) - match.price)}</span>
                            : <span>at your budget</span>}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-gold-dark group-hover:text-burg transition-colors">
                        View & book <ArrowRight size={15} />
                      </span>
                    </div>
                  </div>
                </button>

                <div className="flex flex-wrap gap-2 mt-3">
                  <button onClick={seeAllMatches} className="btn-outline text-sm py-2.5 px-5">
                    See all {matchCount} matching venues <ArrowRight size={14} />
                  </button>
                </div>
              </>
            ) : (
              <div className="bg-cream rounded-2xl border-2 border-dashed border-blush-2 p-6 text-center">
                <div className="text-3xl mb-2">🔍</div>
                <h3 className="font-playfair text-lg font-bold text-burg mb-1">No perfect match in {city}</h3>
                <p className="text-ink-soft text-sm">Try a higher budget, a different area, or another city — or browse all venues.</p>
                <button onClick={() => navigate(`/halls?city=${city}`)} className="btn-primary mt-4 text-sm py-2.5 px-5">
                  Browse all venues in {city}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Wrapper>
  )
}

function Field({ icon: Icon, label, children }) {
  return (
    <div className="bg-white/8 border border-white/15 rounded-2xl px-4 py-3 focus-within:border-gold transition-colors">
      <div className="flex items-center gap-1.5 text-gold text-[11px] font-semibold mb-1">
        <Icon size={12} /> {label}
      </div>
      {children}
    </div>
  )
}
