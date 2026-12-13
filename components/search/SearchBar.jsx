'use client'
import { useState, useRef, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { Search, MapPin, ChevronDown, Check } from 'lucide-react'
import { FEATURED_CATEGORIES, MORE_CATEGORIES, PAKISTANI_CITIES, DEFAULT_CITY } from '@/lib/utils/format'

// Two-dropdown search widget. "Service & City" picks a service + a
// city and jumps straight to that listing page. "Search By Name" is
// a plain text search over hall / vendor names.
//
// The city dropdown defaults to Islamabad (per the user's request)
// and is sticky across navigation — we read it back from the URL if
// present so e.g. /vendors/caterer?city=Islamabad keeps the bar
// showing Islamabad. Halls now support city filtering too, so
// picking Islamabad for Wedding Venues actually shows Islamabad
// halls instead of the old "Karachi only" toast.
// Secondary services — the non-featured vendor categories, shown
// under "More Services" in the dropdown. Pulled from format.js so
// the list stays in sync with the homepage showcase.
const MORE_SERVICES = MORE_CATEGORIES

const QUICK_CITIES = ['Islamabad', 'Karachi', 'Lahore', 'Rawalpindi']

export default function SearchBar({ initialCity, variant = 'hero' }) {
  const router = useRouter()
  const navigate = router.push
  // Next.js returns the params object directly (NOT a [value] tuple like
  // react-router). It can be null during SSR, so guard with optional chaining.
  const searchParams = useSearchParams()
  const wrapRef = useRef(null)

  const [tab, setTab] = useState('service')
  const [serviceOpen, setServiceOpen] = useState(false)
  const [cityOpen, setCityOpen] = useState(false)
  const [service, setService] = useState(null)
  const [city, setCity] = useState(initialCity || searchParams?.get('city') || DEFAULT_CITY)
  const [nameQuery, setNameQuery] = useState('')

  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setServiceOpen(false)
        setCityOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const pickService = (s) => { setService(s); setServiceOpen(false) }
  const pickCity = (c) => { setCity(c); setCityOpen(false) }

  const handleSearch = () => {
    if (tab === 'name') {
      if (!nameQuery.trim()) { toast.error('Type a hall or vendor name to search.'); return }
      const params = new URLSearchParams()
      if (city) params.set('city', city)
      params.set('q', nameQuery.trim())
      navigate(`/halls?${params.toString()}`)
      return
    }
    if (!service) { toast.error('Please select a service.'); return }
    const params = new URLSearchParams()
    if (city) params.set('city', city)
    const qs = params.toString()
    if (service.role === 'halls') navigate(`/halls${qs ? `?${qs}` : ''}`)
    else navigate(`/vendors/${service.role}${qs ? `?${qs}` : ''}`)
  }

  const onLight = variant === 'light'

  return (
    <div ref={wrapRef} className="relative w-full">
      {/* Tabs */}
      <div className="flex justify-center gap-6 mb-3">
        <TabButton active={tab === 'service'} onClick={() => setTab('service')} onLight={onLight}>Service &amp; City</TabButton>
        <TabButton active={tab === 'name'} onClick={() => setTab('name')} onLight={onLight}>Search By Name</TabButton>
      </div>

      {/* Bar */}
      <div className="bg-white rounded-2xl sm:rounded-full shadow-card-lg flex items-stretch overflow-visible ring-1 ring-gold/15">
        {tab === 'service' ? (
          <>
            <button
              onClick={() => { setServiceOpen(v => !v); setCityOpen(false) }}
              className="flex-1 flex items-center justify-between gap-2 px-4 sm:px-6 py-3.5 sm:py-4 text-left rounded-l-2xl sm:rounded-l-full hover:bg-cream/60 transition-colors min-w-0"
            >
              <span className={`text-sm truncate ${service ? 'text-burg-dark font-medium' : 'text-ink-muted'}`}>
                {service ? `${service.icon} ${service.label}` : 'Select Service'}
              </span>
              <ChevronDown size={16} className="text-ink-muted shrink-0" />
            </button>

            <div className="w-px bg-blush-2 my-3" />

            <button
              onClick={() => { setCityOpen(v => !v); setServiceOpen(false) }}
              className="flex-1 flex items-center justify-between gap-2 px-4 sm:px-6 py-3.5 sm:py-4 text-left hover:bg-cream/60 transition-colors min-w-0"
            >
              <span className="flex items-center gap-1.5 min-w-0">
                <MapPin size={15} className="text-gold-dark shrink-0" />
                <span className={`text-sm truncate ${city ? 'text-burg-dark font-medium' : 'text-ink-muted'}`}>
                  {city || 'Select City'}
                </span>
              </span>
              <ChevronDown size={16} className="text-ink-muted shrink-0" />
            </button>
          </>
        ) : (
          <input
            value={nameQuery}
            onChange={(e) => setNameQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSearch() }}
            placeholder="Search by hall or vendor name…"
            className="flex-1 px-4 sm:px-6 py-3.5 sm:py-4 text-sm text-burg-dark placeholder-ink-muted rounded-l-2xl sm:rounded-l-full outline-none min-w-0 bg-transparent"
          />
        )}

        <button
          onClick={handleSearch}
          className="m-1.5 px-5 sm:px-7 rounded-xl sm:rounded-full bg-gold text-burg-ink font-bold text-sm flex items-center gap-2 hover:bg-gold-light hover:shadow-gold transition-all shrink-0 active:scale-95"
        >
          <Search size={16} /> <span className="hidden xs:inline">Search</span>
        </button>
      </div>

      {/* Service dropdown panel */}
      {serviceOpen && (
        <div className="absolute left-0 top-full mt-2 bg-white rounded-2xl shadow-card-lg p-4 z-50 w-full sm:w-[480px] grid grid-cols-2 gap-x-6 gap-y-1 max-h-[70vh] overflow-y-auto">
          {FEATURED_CATEGORIES.filter((s) => !s.special).map((s) => (
            <ServiceRow key={s.role} item={s} selected={service?.role === s.role} onClick={() => pickService(s)} />
          ))}
          <div className="col-span-2 text-xs font-bold text-ink-muted uppercase tracking-wide mt-2 mb-1">More Services</div>
          {MORE_SERVICES.map((s) => (
            <ServiceRow key={s.role} item={s} selected={service?.role === s.role} onClick={() => pickService(s)} />
          ))}
        </div>
      )}

      {/* City dropdown panel */}
      {cityOpen && (
        <div className="absolute right-0 top-full mt-2 bg-white rounded-2xl shadow-card-lg p-3 z-50 w-60 max-h-[70vh] overflow-y-auto">
          {QUICK_CITIES.map((c) => (
            <button
              key={c}
              onClick={() => pickCity(c)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-burg-dark hover:bg-cream transition-colors text-left"
            >
              <span className="w-8 h-8 rounded-full bg-cream flex items-center justify-center shrink-0">
                <MapPin size={14} className="text-burg" />
              </span>
              <span className="flex-1">{c}</span>
              {city === c && <Check size={15} className="text-gold-dark" />}
            </button>
          ))}
          <div className="h-px bg-blush-2 my-1.5" />
          {PAKISTANI_CITIES.filter((c) => !QUICK_CITIES.includes(c)).map((c) => (
            <button
              key={c}
              onClick={() => pickCity(c)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-ink-soft hover:bg-cream transition-colors text-left"
            >
              <MapPin size={12} className="text-ink-muted shrink-0" />
              <span className="flex-1">{c}</span>
              {city === c && <Check size={13} className="text-gold-dark" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function TabButton({ active, onClick, children, onLight }) {
  return (
    <button
      onClick={onClick}
      className={`text-sm font-semibold pb-1.5 border-b-2 transition-colors ${
        active
          ? (onLight ? 'text-burg border-gold' : 'text-gold-light border-gold')
          : (onLight ? 'text-ink-muted border-transparent' : 'text-white/50 border-transparent')
      }`}
    >
      {children}
    </button>
  )
}

function ServiceRow({ item, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 px-2 py-2.5 rounded-xl hover:bg-cream transition-colors text-left"
    >
      <span className="w-9 h-9 rounded-full bg-cream flex items-center justify-center text-base shrink-0">{item.icon}</span>
      <span className="text-sm text-burg-dark font-medium flex-1">{item.label}</span>
      {selected && <Check size={15} className="text-gold-dark" />}
    </button>
  )
}
