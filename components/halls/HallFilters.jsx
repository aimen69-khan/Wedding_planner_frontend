'use client'
import { useState } from 'react'
import { fmtPKR } from '@/lib/utils/format'
import clsx from 'clsx'

const TYPES = ['Hotel', 'Marquee', 'Banquet Hall', 'Lawn', 'Rooftop', 'Beach']
const CAPS  = [{ label: 'All', val: 'all' }, { label: '<200', val: '200' }, { label: '200–500', val: '500' }, { label: '500–1000', val: '1000' }, { label: '1000+', val: '1500' }]
const RATINGS = [{ label: 'All', val: 0 }, { label: '4+', val: 4 }, { label: '4.5+', val: 4.5 }, { label: '4.8+', val: 4.8 }]

const VISIBLE_AREAS = 6

export default function HallFilters({ areas, filters, onChange }) {
  const { area, type, cap, maxPrice, minRating } = filters
  const [showAllAreas, setShowAllAreas] = useState(false)

  const setF = (key, val) => onChange({ ...filters, [key]: val })

  const visibleAreas = showAllAreas ? areas : (areas || []).slice(0, VISIBLE_AREAS)
  const hasMoreAreas = (areas || []).length > VISIBLE_AREAS

  const reset = () => onChange({ area: 'all', type: 'all', cap: 'all', maxPrice: 4000000, minRating: 0 })

  // NOTE: visibility is controlled by the PARENT, not here. The
  // desktop sidebar is wrapped in `hidden md:block` by HallsListingClient,
  // and the mobile bottom sheet renders this same component WITHOUT a
  // wrapper — so we must NOT bake `hidden md:block` into the <aside>
  // (that would also hide it inside the mobile sheet).
  return (
    <aside className="bg-white border-r border-blush-2 w-56 shrink-0 md:sticky md:top-16 md:h-[calc(100vh-4rem)] overflow-y-auto px-4 py-5 scrollbar-hide text-[13px]">
      <div className="flex items-center justify-between mb-4">
        <span className="font-bold text-burg-dark">Filters</span>
        <button onClick={reset} className="text-[11px] text-ink-muted hover:text-burg transition-colors">Clear</button>
      </div>

      <Section title="Location">
        {areas && areas.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            <Chip active={area === 'all'} onClick={() => setF('area', 'all')}>All</Chip>
            {visibleAreas.map(a => (
              <Chip key={a} active={area === a} onClick={() => setF('area', a)}>{a}</Chip>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-ink-muted">No areas — pick a city first.</p>
        )}
        {hasMoreAreas && (
          <button onClick={() => setShowAllAreas(v => !v)}
            className="mt-1.5 text-[11px] text-burg font-semibold hover:underline">
            {showAllAreas ? 'Show less' : `+${areas.length - VISIBLE_AREAS} more`}
          </button>
        )}
      </Section>

      <Section title="Venue Type">
        <div className="flex flex-wrap gap-1.5">
          <Chip active={type === 'all'} onClick={() => setF('type', 'all')}>All</Chip>
          {TYPES.map(t => <Chip key={t} active={type === t} onClick={() => setF('type', t)}>{t}</Chip>)}
        </div>
      </Section>

      <Section title="Capacity">
        <div className="flex flex-wrap gap-1.5">
          {CAPS.map(c => <Chip key={c.val} active={cap === c.val} onClick={() => setF('cap', c.val)}>{c.label}</Chip>)}
        </div>
      </Section>

      <Section title="Max Price">
        <input
          type="range" min={150000} max={4000000} step={50000}
          value={maxPrice} onChange={e => setF('maxPrice', +e.target.value)}
          className="w-full accent-burg cursor-pointer h-1"
        />
        <div className="flex justify-between text-[11px] text-ink-muted mt-0.5">
          <span>1.5L</span><span className="font-semibold text-burg">{fmtPKR(maxPrice)}</span>
        </div>
      </Section>

      <Section title="Rating" last>
        <div className="flex flex-wrap gap-1.5">
          {RATINGS.map(r => <Chip key={r.val} active={minRating === r.val} onClick={() => setF('minRating', r.val)}>{r.label}</Chip>)}
        </div>
      </Section>

      <button onClick={reset} className="w-full py-2 mt-3 border border-blush-2 rounded-xl text-ink-muted text-xs hover:border-burg hover:text-burg hover:bg-blush transition-all">
        Clear All Filters
      </button>
    </aside>
  )
}

function Section({ title, children, last }) {
  return (
    <div className={last ? 'mb-3' : 'mb-4'}>
      <div className="text-[10px] font-black text-burg uppercase tracking-wider mb-2 pb-1.5 border-b border-blush-2">
        {title}
      </div>
      {children}
    </div>
  )
}

function Chip({ active, onClick, children }) {
  return (
    <button onClick={onClick} className={clsx(
      'px-2.5 py-1 rounded-full text-[11px] border transition-all duration-150 font-medium',
      active ? 'bg-burg text-gold-light border-burg shadow-sm' : 'border-blush-2 text-ink-soft hover:border-burg hover:text-burg'
    )}>
      {children}
    </button>
  )
}
